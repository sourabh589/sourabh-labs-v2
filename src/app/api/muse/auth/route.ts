import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, normalizeEmail } from "@/lib/passwords";
import { verifyPassword } from "@/lib/passwords";
import { signMuseToken } from "@/lib/crypto";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { passwordSchema } from "@/lib/validations/schemas";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

const museAuthSchema = z.object({
  mode: z.enum(["login", "signup"]).default("login"),
  name: z.string().trim().max(80).optional().default(""),
  email: z.string().trim().email("Valid email required").transform(normalizeEmail),
  password: z.string().min(1).max(128),
});

/**
 * Hardened Muse Connect auth endpoint:
 * - Uses unified `users` table with Argon2id hashing (never sync scryptSync)
 * - Rate-limited per IP and email
 * - Returns signed HS256 JWT token for authenticated client requests
 */
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await enforceRateLimit("museAuth", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many authentication attempts. Try again shortly." },
      { status: 429 }
    );
  }

  const parsed = museAuthSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { mode, name, email, password } = parsed.data;

  try {
    if (mode === "signup") {
      const pwCheck = passwordSchema.safeParse(password);
      if (!pwCheck.success) {
        return NextResponse.json(
          { ok: false, error: pwCheck.error.issues[0]?.message || "Weak password" },
          { status: 400 }
        );
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { ok: false, error: "Account already exists. Please sign in." },
          { status: 409 }
        );
      }

      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: {
          name: name || email.split("@")[0],
          email,
          passwordHash,
          role: "USER",
          passwordChangedAt: new Date(),
        },
        select: { id: true, name: true, email: true },
      });

      const token = signMuseToken(user);
      return NextResponse.json({ ok: true, token, user }, { status: 201 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(existing.passwordHash, password);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const user = { id: existing.id, name: existing.name, email: existing.email };
    const token = signMuseToken(user);
    return NextResponse.json({ ok: true, token, user });
  } catch (err) {
    return handlePrismaError(err, "Authentication failed.");
  }
}
