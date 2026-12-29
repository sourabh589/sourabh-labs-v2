import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createVoterHash } from "@/lib/crypto";
import { enforceRateLimit, getClientIp } from "@/lib/rate-limit";
import { requireUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ip = getClientIp(req.headers);
  const ua = req.headers.get("user-agent") || "ua";

  if (!(await enforceRateLimit("vote", ip)).ok) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const session = await requireUser();
  const voterHash = session?.user?.id
    ? createVoterHash(`user:${session.user.id}`, "account")
    : createVoterHash(ip, ua);

  try {
    const [, updated] = await prisma.$transaction([
      prisma.roadmapVote.create({
        data: {
          roadmapItemId: id,
          userId: session?.user?.id ?? null,
          voterHash,
        },
      }),
      prisma.roadmapItem.update({
        where: { id },
        data: { upvoteCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({
      upvoteCount: updated.upvoteCount,
      alreadyVoted: false,
    });
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json({ alreadyVoted: true }, { status: 200 });
    }
    if (code === "P2025" || code === "P2003") {
      return NextResponse.json({ error: "Roadmap item not found" }, { status: 404 });
    }
    console.error("[roadmap-vote]", err);
    return NextResponse.json({ error: "Could not register vote" }, { status: 500 });
  }
}
