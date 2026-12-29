import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordSchema } from "@/lib/validations/schemas";
import { generateResetToken } from "@/lib/crypto";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";
import { getSiteBaseUrl, safeParseJson } from "@/lib/api-utils";
import { z } from "zod";

const requestSchema = forgotPasswordSchema.extend({
  scope: z.enum(["USER", "ADMIN"]).optional().default("USER"),
});

const TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await enforceRateLimit("forgotPassword", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many reset requests. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const body = await safeParseJson(req);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a valid email address." },
      { status: 400 }
    );
  }

  const { email, scope } = parsed.data;
  const genericOk = {
    ok: true,
    message:
      "If a matching account exists, a password reset link valid for 15 minutes has been sent.",
  };

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) return NextResponse.json(genericOk);
    if (scope === "ADMIN" && user.role !== "ADMIN") {
      return NextResponse.json(genericOk);
    }

    const { raw, hash } = generateResetToken();
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({
        where: { userId: user.id, scope, usedAt: null },
      }),
      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hash,
          scope,
          expiresAt,
        },
      }),
    ]);

    const baseUrl = getSiteBaseUrl(req);
    const resetPath = scope === "ADMIN" ? "/admin/reset-password" : "/reset-password";
    const resetUrl = `${baseUrl}${resetPath}?token=${encodeURIComponent(raw)}`;

    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
      scope,
    });

    // Only include devPreviewUrl in local non-production environments when Resend is unconfigured.
    if (!emailResult.delivered && process.env.NODE_ENV !== "production") {
      return NextResponse.json({
        ...genericOk,
        devNote: "Email service not configured locally — copy the reset link below.",
        devResetUrl: resetUrl,
      });
    }

    return NextResponse.json(genericOk);
  } catch (err) {
    console.error("[forgot-password]", err);
    return NextResponse.json(genericOk);
  }
}
