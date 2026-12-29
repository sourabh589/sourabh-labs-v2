import { NextResponse } from "next/server";

export async function safeParseJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export function handlePrismaError(err: unknown, fallbackMessage = "Server error") {
  const code = (err as { code?: string })?.code;
  if (code === "P2002") {
    return NextResponse.json(
      { error: "A record with that unique value already exists." },
      { status: 409 }
    );
  }
  if (code === "P2025") {
    return NextResponse.json({ error: "Record not found." }, { status: 404 });
  }
  console.error("[api]", err);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

export function getSiteBaseUrl(req?: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;
  if (req) {
    try {
      return new URL(req.url).origin;
    } catch {
      // ignore
    }
  }
  return "http://localhost:3000";
}
