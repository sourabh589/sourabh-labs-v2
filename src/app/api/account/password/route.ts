import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, verifySecondFactor } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/schemas";
import { hashPassword, verifyPassword } from "@/lib/passwords";
import { sendPasswordChangedAlert } from "@/lib/email";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function PUT(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = changePasswordSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400 }
    );
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const validCurrent = await verifyPassword(
      user.passwordHash,
      parsed.data.currentPassword
    );
    if (!validCurrent) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!parsed.data.twoFactorCode) {
        return NextResponse.json(
          { error: "Enter your 6-digit authenticator code or a recovery code." },
          { status: 400 }
        );
      }
      const second = await verifySecondFactor({
        userId: user.id,
        encryptedSecret: user.twoFactorSecret,
        rawCode: parsed.data.twoFactorCode,
      });
      if (!second.ok) {
        return NextResponse.json(
          { error: "Invalid authenticator or recovery code." },
          { status: 400 }
        );
      }
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordChangedAt: new Date(),
        failedLoginCount: 0,
        lockedUntil: null,
      },
    });

    sendPasswordChangedAlert({
      to: user.email,
      name: user.name,
      scope: user.role === "ADMIN" ? "ADMIN" : "USER",
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      message: "Password updated. Please sign in again with your new password.",
    });
  } catch (err) {
    return handlePrismaError(err, "Could not update password.");
  }
}
