import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authenticator } from "otplib";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  decryptSecret,
  hashRecoveryCode,
  normalizeCodeInput,
} from "@/lib/crypto";
import { normalizeEmail, verifyPassword } from "@/lib/passwords";

// Allow +/- 2 thirty-second steps (+/- 60s) to prevent false failures from clock drift.
authenticator.options = { window: 2 };

export class TwoFactorRequiredError extends CredentialsSignin {
  code = "2FA_REQUIRED";
}

export class InvalidTwoFactorError extends CredentialsSignin {
  code = "INVALID_2FA";
}

export class TooManyAttemptsError extends CredentialsSignin {
  code = "TOO_MANY_ATTEMPTS";
}

export class AdminOnlyError extends CredentialsSignin {
  code = "ADMIN_ONLY";
}

export class TwoFactorConfigError extends CredentialsSignin {
  code = "TWO_FACTOR_CONFIG_ERROR";
}

export class ServiceError extends CredentialsSignin {
  code = "SERVICE_ERROR";
}

const loginSchema = z.object({
  email: z.string().trim().email().transform(normalizeEmail),
  password: z.string().min(1).max(128),
  totpCode: z.string().optional().default(""),
  scope: z.enum(["user", "admin"]).optional().default("user"),
});

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
export const ADMIN_INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
export const USER_INACTIVITY_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * Determine whether cookies should use the Secure attribute.
 * Respects explicit http:// AUTH_URL for local production previews (`next start`).
 */
export function shouldUseSecureCookies(): boolean {
  if (process.env.AUTH_URL?.startsWith("http://")) return false;
  if (process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http://")) return false;
  return process.env.NODE_ENV === "production";
}

export async function recordFailedAttempt(userId: string): Promise<boolean> {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { failedLoginCount: { increment: 1 } },
    select: { failedLoginCount: true },
  });

  if (updated.failedLoginCount >= MAX_FAILED_ATTEMPTS) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginCount: 0,
        lockedUntil: new Date(Date.now() + LOCKOUT_MS),
      },
    });
    return true;
  }
  return false;
}

/**
 * Verifies either a 6-digit TOTP code (with clock-skew window) OR an unused one-time recovery code.
 */
export async function verifySecondFactor(params: {
  userId: string;
  encryptedSecret: string;
  rawCode: string;
}): Promise<{ ok: boolean; configError?: boolean; usedRecoveryCode?: boolean }> {
  const cleaned = normalizeCodeInput(params.rawCode);
  if (!cleaned) return { ok: false };

  // 1) Try 6-digit TOTP code
  if (/^\d{6}$/.test(cleaned)) {
    let secret: string;
    try {
      secret = decryptSecret(params.encryptedSecret);
    } catch (err) {
      console.error(
        "[auth] Failed to decrypt 2FA secret. Check ENCRYPTION_KEY consistency:",
        err
      );
      return { ok: false, configError: true };
    }
    const valid = authenticator.verify({ token: cleaned, secret });
    if (valid) return { ok: true };
  }

  // 2) Try unused one-time recovery code (stored as HMAC-SHA256 hash)
  if (cleaned.length === 8) {
    const codeHash = hashRecoveryCode(cleaned);
    const match = await prisma.twoFactorRecoveryCode.findFirst({
      where: { userId: params.userId, codeHash, usedAt: null },
    });
    if (match) {
      const updated = await prisma.twoFactorRecoveryCode.updateMany({
        where: { id: match.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (updated.count === 1) {
        return { ok: true, usedRecoveryCode: true };
      }
    }
  }

  return { ok: false };
}

const useSecure = shouldUseSecureCookies();

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days max (admin sessions expire on 30m inactivity)
    updateAge: 60 * 5,
  },
  pages: {
    signIn: "/login",
  },
  cookies: {
    sessionToken: {
      name: useSecure ? "__Secure-sourabhlabs.session" : "sourabhlabs.session",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: useSecure,
      },
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        totpCode: { label: "2FA or Recovery Code", type: "text" },
        scope: { label: "Scope", type: "text" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        let user;
        try {
          user = await prisma.user.findUnique({
            where: { email: parsed.data.email },
          });
        } catch (err) {
          console.error("[auth] Database lookup failed during sign-in:", err);
          throw new ServiceError();
        }

        if (!user) return null;

        if (parsed.data.scope === "admin" && user.role !== "ADMIN") {
          throw new AdminOnlyError();
        }

        if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
          throw new TooManyAttemptsError();
        }

        const validPassword = await verifyPassword(
          user.passwordHash,
          parsed.data.password
        );

        if (!validPassword) {
          const locked = await recordFailedAttempt(user.id);
          if (locked) throw new TooManyAttemptsError();
          return null;
        }

        if (user.twoFactorEnabled && user.twoFactorSecret) {
          const rawCode = (parsed.data.totpCode || "").trim();
          if (!rawCode || rawCode === "undefined") {
            throw new TwoFactorRequiredError();
          }
          const check = await verifySecondFactor({
            userId: user.id,
            encryptedSecret: user.twoFactorSecret,
            rawCode,
          });
          if (check.configError) {
            throw new TwoFactorConfigError();
          }
          if (!check.ok) {
            const locked = await recordFailedAttempt(user.id);
            if (locked) throw new TooManyAttemptsError();
            throw new InvalidTwoFactorError();
          }
        }

        if (user.failedLoginCount > 0 || user.lockedUntil) {
          await prisma.user.update({
            where: { id: user.id },
            data: { failedLoginCount: 0, lockedUntil: null },
          });
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          passwordChangedAt: user.passwordChangedAt?.getTime() ?? 0,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      const now = Date.now();
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = (user as { role: string }).role;
        token.issuedAt = now;
        token.lastActiveAt = now;
        token.expired = false;
        return token;
      }

      // Periodically verify user still exists & password wasn't changed since token issue
      if (typeof token.id === "string") {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.id },
            select: {
              email: true,
              name: true,
              role: true,
              passwordChangedAt: true,
            },
          });
          if (!dbUser) {
            token.expired = true;
            return token;
          }
          const issuedAt = typeof token.issuedAt === "number" ? token.issuedAt : now;
          if (
            dbUser.passwordChangedAt &&
            dbUser.passwordChangedAt.getTime() > issuedAt + 1000
          ) {
            token.expired = true;
            return token;
          }
          token.email = dbUser.email;
          token.name = dbUser.name;
          token.role = dbUser.role;
        } catch {
          // Keep session intact if a transient DB hiccup occurs during RSC render
        }
      }

      const timeoutMs =
        token.role === "ADMIN" ? ADMIN_INACTIVITY_TIMEOUT_MS : USER_INACTIVITY_TIMEOUT_MS;
      const lastActive =
        typeof token.lastActiveAt === "number" ? token.lastActiveAt : now;

      if (now - lastActive > timeoutMs) {
        token.expired = true;
      } else {
        token.lastActiveAt = now;
        token.expired = false;
      }
      return token;
    },
    session({ session, token }) {
      if (token.expired) {
        (session as { expired?: boolean }).expired = true;
      }
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.email = (token.email as string) || "";
        session.user.name = (token.name as string) || "";
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    },
  },
});

export async function requireUser() {
  const session = await auth();
  const isExpired = Boolean((session as { expired?: boolean } | null)?.expired);
  if (!session?.user?.id || isExpired) return null;
  return session;
}

export async function requireUserOrRedirect() {
  const session = await requireUser();
  if (!session) redirect("/login");
  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session || role !== "ADMIN") return null;
  return session;
}

export async function requireAdminOrRedirect() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");
  return session;
}
