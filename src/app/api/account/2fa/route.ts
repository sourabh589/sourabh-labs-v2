import { NextRequest, NextResponse } from "next/server";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser, verifySecondFactor } from "@/lib/auth";
import {
  decryptSecret,
  encryptSecret,
  generateRecoveryCodes,
  hashRecoveryCode,
  normalizeCodeInput,
} from "@/lib/crypto";
import { enforceRateLimit } from "@/lib/rate-limit";
import { safeParseJson } from "@/lib/api-utils";

authenticator.options = { window: 2 };

const verifySchema = z.object({
  code: z.string().trim().min(6).max(24),
});

/**
 * POST: Starts 2FA setup. Secret is stored encrypted on the server (twoFactorPendingSecret)
 * so the client can never supply an arbitrary secret on confirmation.
 */
export async function POST() {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = authenticator.generateSecret();
  const label = session.user.email || "user@sourabhlabs.dev";
  const otpauthUrl = authenticator.keyuri(label, "Sourabh Labs", secret);
  const encryptedPending = encryptSecret(secret);

  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorPendingSecret: encryptedPending },
  });

  const qrDataUrl = await QRCode.toDataURL(otpauthUrl, {
    width: 220,
    margin: 2,
    color: { dark: "#121A1B", light: "#FFFFFF" },
  });

  return NextResponse.json({ secret, otpauthUrl, qrDataUrl });
}

/**
 * PUT: Confirms setup using the server-stored pending secret and issues 8 hashed recovery codes.
 */
export async function PUT(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = await enforceRateLimit("twoFactor", `enable:${session.user.id}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const parsed = verifySchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid 6-digit code." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.twoFactorPendingSecret) {
    return NextResponse.json(
      { error: "Start 2FA setup first to generate a secret." },
      { status: 400 }
    );
  }

  const secret = decryptSecret(user.twoFactorPendingSecret);
  const cleaned = normalizeCodeInput(parsed.data.code);
  const valid = authenticator.verify({ token: cleaned, secret });

  if (!valid) {
    return NextResponse.json(
      { error: "Code did not match. Ensure your phone clock is synced and try again." },
      { status: 400 }
    );
  }

  const plainCodes = generateRecoveryCodes(8);
  const hashedCodes = plainCodes.map((code) => ({
    userId: user.id,
    codeHash: hashRecoveryCode(code),
  }));

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: user.twoFactorPendingSecret,
        twoFactorPendingSecret: null,
      },
    }),
    prisma.twoFactorRecoveryCode.deleteMany({ where: { userId: user.id } }),
    prisma.twoFactorRecoveryCode.createMany({ data: hashedCodes }),
  ]);

  return NextResponse.json({ enabled: true, recoveryCodes: plainCodes });
}

/**
 * PATCH: Regenerates 8 one-time recovery codes (requires current TOTP or existing recovery code).
 */
export async function PATCH(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = await enforceRateLimit("twoFactor", `regen:${session.user.id}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const parsed = verifySchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your 6-digit authenticator code or a recovery code." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: "2FA is not currently enabled." }, { status: 400 });
  }

  const check = await verifySecondFactor({
    userId: user.id,
    encryptedSecret: user.twoFactorSecret,
    rawCode: parsed.data.code,
  });
  if (!check.ok) {
    return NextResponse.json({ error: "Invalid code." }, { status: 400 });
  }

  const plainCodes = generateRecoveryCodes(8);
  await prisma.$transaction([
    prisma.twoFactorRecoveryCode.deleteMany({ where: { userId: user.id } }),
    prisma.twoFactorRecoveryCode.createMany({
      data: plainCodes.map((c) => ({ userId: user.id, codeHash: hashRecoveryCode(c) })),
    }),
  ]);

  return NextResponse.json({ recoveryCodes: plainCodes });
}

/**
 * DELETE: Disables 2FA and removes all stored recovery codes (requires TOTP or recovery code).
 */
export async function DELETE(req: NextRequest) {
  const session = await requireUser();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = await enforceRateLimit("twoFactor", `disable:${session.user.id}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  const parsed = verifySchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your 6-digit authenticator code or a recovery code." },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.twoFactorEnabled || !user.twoFactorSecret) {
    return NextResponse.json({ error: "2FA is not currently enabled." }, { status: 400 });
  }

  const check = await verifySecondFactor({
    userId: user.id,
    encryptedSecret: user.twoFactorSecret,
    rawCode: parsed.data.code,
  });
  if (!check.ok) {
    return NextResponse.json({ error: "Invalid authenticator or recovery code." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorPendingSecret: null,
      },
    }),
    prisma.twoFactorRecoveryCode.deleteMany({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({ enabled: false });
}
