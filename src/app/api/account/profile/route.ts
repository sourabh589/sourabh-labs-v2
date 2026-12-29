import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  deleteProfileSchema,
  updateProfileSchema,
} from "@/lib/validations/schemas";
import { verifyPassword } from "@/lib/passwords";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function GET() {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      twoFactorEnabled: true,
      passwordChangedAt: true,
      createdAt: true,
      _count: {
        select: {
          recoveryCodes: { where: { usedAt: null } },
          roadmapVotes: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      passwordChangedAt: user.passwordChangedAt,
      createdAt: user.createdAt,
      unusedRecoveryCodes: user._count.recoveryCodes,
      roadmapVotes: user._count.roadmapVotes,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateProfileSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid profile details." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: { name: parsed.data.name },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    return handlePrismaError(err, "Could not update profile.");
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = deleteProfileSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid confirmation." },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, role: true, passwordHash: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    // Prevent deleting the sole remaining ADMIN account from the UI.
    if (user.role === "ADMIN") {
      const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
      if (adminCount <= 1) {
        return NextResponse.json(
          { error: "The last admin account cannot be deleted." },
          { status: 400 }
        );
      }
    }

    const valid = await verifyPassword(user.passwordHash, parsed.data.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Incorrect password. Account was not deleted." },
        { status: 401 }
      );
    }

    // Decrement roadmap upvote counts for any votes cast by this user before cascade deleting them.
    const votes = await prisma.roadmapVote.findMany({
      where: { userId: user.id },
      select: { roadmapItemId: true },
    });

    await prisma.$transaction([
      ...votes.map((v) =>
        prisma.roadmapItem.updateMany({
          where: { id: v.roadmapItemId, upvoteCount: { gt: 0 } },
          data: { upvoteCount: { decrement: 1 } },
        })
      ),
      prisma.user.delete({ where: { id: user.id } }),
    ]);

    return NextResponse.json({ ok: true, deleted: true });
  } catch (err) {
    return handlePrismaError(err, "Could not delete profile.");
  }
}
