import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { contactSchema } from "@/lib/validations/schemas";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { sendContactNotification } from "@/lib/email";
import { safeParseJson } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await enforceRateLimit("contact", ip);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Please wait a few minutes before sending another message." },
      { status: 429 }
    );
  }

  const parsed = contactSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please fill in all fields accurately." },
      { status: 400 }
    );
  }

  const captcha = await verifyTurnstile(parsed.data.turnstileToken || "", ip);
  if (!captcha.ok) {
    return NextResponse.json(
      { error: captcha.reason || "Spam verification failed." },
      { status: 400 }
    );
  }

  const saved = await prisma.message.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      body: parsed.data.body,
    },
  });

  await sendContactNotification(parsed.data).catch((err) => {
    console.error("Email notification failed:", err);
  });

  return NextResponse.json({ id: saved.id, ok: true }, { status: 201 });
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const messages = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ messages });
}
