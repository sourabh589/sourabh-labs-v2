import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function compareSemver(a: string, b: string): number {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pb[i] ?? 0) - (pa[i] ?? 0);
  }
  return 0;
}

export async function GET(req: NextRequest) {
  const platform =
    req.nextUrl.searchParams.get("platform") === "android" ? "android" : "windows";
  const releases = await prisma.appRelease.findMany({
    where: { platform },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  if (releases.length === 0) {
    return NextResponse.json({
      platform,
      version: "1.2.0",
      notes: "You are on the latest version.",
      downloadUrl: "",
    });
  }

  releases.sort((a, b) => compareSemver(a.version, b.version));
  const latest = releases[0];

  return NextResponse.json({
    platform: latest.platform,
    version: latest.version,
    notes: latest.notes,
    downloadUrl: latest.downloadUrl,
    publishedAt: latest.createdAt,
  });
}
