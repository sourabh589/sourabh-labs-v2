/**
 * Emergency Admin Recovery CLI
 *
 * Usage:
 *   SEED_ADMIN_EMAIL="you@example.com" SEED_ADMIN_PASSWORD="NewStrongPassword123!" npm run admin:reset
 *
 * Or pass flags:
 *   npm run admin:reset -- --email you@example.com --password "NewStrongPassword123!" [--reset-2fa]
 *
 * Always hashes the password with Argon2id, unlocks the account, invalidates
 * older sessions via passwordChangedAt, and optionally disables/resets 2FA.
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword, normalizeEmail } from "../src/lib/passwords";

const prisma = new PrismaClient();

function readFlag(name: string): string | undefined {
  const idx = process.argv.indexOf(name);
  if (idx >= 0 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main() {
  const rawEmail =
    readFlag("--email") || process.env.SEED_ADMIN_EMAIL || "admin@sourabhlabs.dev";
  const rawPassword = readFlag("--password") || process.env.SEED_ADMIN_PASSWORD;
  const reset2fa =
    process.argv.includes("--reset-2fa") || process.env.RESET_2FA === "true";
  const name = (readFlag("--name") || process.env.SEED_ADMIN_NAME || "Admin").trim();

  if (!rawPassword || rawPassword.length < 8) {
    console.error(
      "Error: Provide a password of at least 8 characters via --password or SEED_ADMIN_PASSWORD."
    );
    process.exit(1);
  }

  const email = normalizeEmail(rawEmail);
  const passwordHash = await hashPassword(rawPassword);

  const existingAdmin =
    (await prisma.user.findUnique({ where: { email } })) ??
    (await prisma.user.findFirst({ where: { role: "ADMIN" } }));

  if (existingAdmin) {
    const updated = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email,
        passwordHash,
        role: "ADMIN",
        failedLoginCount: 0,
        lockedUntil: null,
        passwordChangedAt: new Date(),
        ...(reset2fa
          ? {
              twoFactorEnabled: false,
              twoFactorSecret: null,
              twoFactorPendingSecret: null,
            }
          : {}),
      },
      select: { id: true, email: true, twoFactorEnabled: true },
    });

    if (reset2fa) {
      await prisma.twoFactorRecoveryCode.deleteMany({
        where: { userId: updated.id },
      });
    }
    await prisma.passwordResetToken.deleteMany({
      where: { userId: updated.id },
    });

    console.log(
      `Admin account reset successfully for ${updated.email} (Argon2id hashed, unlocked, old sessions invalidated${
        reset2fa ? ", 2FA & recovery codes cleared" : ""
      }).`
    );
  } else {
    const created = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: "ADMIN",
        passwordChangedAt: new Date(),
      },
      select: { email: true },
    });
    console.log(`Created new admin account for ${created.email} (Argon2id hashed).`);
  }
}

main()
  .catch((err) => {
    console.error("Failed to reset admin account:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
