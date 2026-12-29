import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validations/schemas";
import { hashToken } from "@/lib/crypto";
import { hashPassword } from "@/lib/passwords";
import { verifySecondFactor } from "@/lib/auth";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendPasswordChangedAlert } from "@/lib/email";
import { safeParseJson } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await enforceRateLimit("resetPassword", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many reset attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const body = await safeParseJson(req);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reset request." },
      { status: 400 }
    );
  }

  const { token, newPassword, twoFactorCode, resetTwoFactor } = parsed.data;
  const tokenHash = hashToken(token);

  try {
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const user = record.user;

    // For ADMIN accounts with 2FA enabled, require either a valid TOTP code or a hashed recovery code.
    if (record.scope === "ADMIN" && user.twoFactorEnabled && user.twoFactorSecret) {
      if (!twoFactorCode) {
        return NextResponse.json(
          {
            error: "Enter your 6-digit authenticator code or an 8-character recovery code.",
            needs2FA: true,
          },
          { status: 400 }
        );
      }

      const secondCheck = await verifySecondFactor({
        userId: user.id,
        encryptedSecret: user.twoFactorSecret,
        rawCode: twoFactorCode,
      });

      if (secondCheck.configError && !secondCheck.ok) {
        return NextResponse.json(
          {
            error:
              "2FA decryption failed (check ENCRYPTION_KEY). Use a recovery code or run `npm run admin:reset -- --reset-2fa`.",
            needs2FA: true,
          },
          { status: 500 }
        );
      }

      if (!secondCheck.ok) {
        return NextResponse.json(
          {
            error: "Invalid authenticator code or recovery code.",
            needs2FA: true,
          },
          { status: 400 }
        );
      }
    }

    const newHash = await hashPassword(newPassword);
    const shouldDisable2FA = Boolean(resetTwoFactor && record.scope === "ADMIN");

    await prisma.$transaction([
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, id: { not: record.id } },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          failedLoginCount: 0,
          lockedUntil: null,
          passwordChangedAt: new Date(),
          ...(shouldDisable2FA
            ? {
                twoFactorEnabled: false,
                twoFactorSecret: null,
                twoFactorPendingSecret: null,
              }
            : {}),
        },
      }),
      ...(shouldDisable2FA
        ? [prisma.twoFactorRecoveryCode.deleteMany({ where: { userId: user.id } })]
        : []),
    ]);

    sendPasswordChangedAlert({
      to: user.email,
      name: user.name,
      scope: record.scope,
    }).catch(() => {});

    return NextResponse.json({
      ok: true,
      scope: record.scope,
      twoFactorReset: shouldDisable2FA,
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (err) {
    console.error("[reset-password]", err);
    return NextResponse.json(
      { error: "Could not reset password. Please try again." },
      { status: 500 }
    );
  }
}
