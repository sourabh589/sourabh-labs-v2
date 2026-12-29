import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";

export const { GET } = handlers;

export async function POST(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  if (pathname.endsWith("/callback/credentials")) {
    const ip = getClientIp(req.headers);
    const rl = await enforceRateLimit("login", ip);
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }
  }
  return handlers.POST(req);
}
