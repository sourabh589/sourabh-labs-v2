import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySecondFactor } from "@/lib/auth";
import { changeAdminEmailSchema } from "@/lib/validations/schemas";
import { verifyPassword } from "@/lib/passwords";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function PUT(req: NextRequest) {
  const session = await requireAdmin();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = changeAdminEmailSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  try {
    const admin = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!admin) {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    const validPassword = await verifyPassword(
      admin.passwordHash,
      parsed.data.currentPassword
    );
    if (!validPassword) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    if (admin.twoFactorEnabled && admin.twoFactorSecret) {
      if (!parsed.data.twoFactorCode) {
        return NextResponse.json(
          { error: "Enter your 6-digit authenticator code or a recovery code." },
          { status: 400 }
        );
      }
      const second = await verifySecondFactor({
        userId: admin.id,
        encryptedSecret: admin.twoFactorSecret,
        rawCode: parsed.data.twoFactorCode,
      });
      if (!second.ok) {
        return NextResponse.json(
          { error: "Invalid authenticator or recovery code." },
          { status: 400 }
        );
      }
    }

    if (parsed.data.newEmail === admin.email) {
      return NextResponse.json({ ok: true, email: admin.email });
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.newEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "That email address is already in use." },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: admin.id },
      data: { email: parsed.data.newEmail },
      select: { email: true },
    });

    return NextResponse.json({
      ok: true,
      email: updated.email,
      message: "Admin login email updated.",
    });
  } catch (err) {
    return handlePrismaError(err, "Could not update admin email.");
  }
}
