import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations/schemas";
import { hashPassword } from "@/lib/passwords";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await enforceRateLimit("signup", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = await safeParseJson(req);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid registration details." },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "USER",
        passwordChangedAt: new Date(),
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return NextResponse.json({ ok: true, user }, { status: 201 });
  } catch (err) {
    return handlePrismaError(err, "Could not create account.");
  }
}
