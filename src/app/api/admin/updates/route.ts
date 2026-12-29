import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { releaseSchema } from "@/lib/validations/schemas";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const releases = await prisma.appRelease.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ releases });
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = releaseSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid release payload" },
      { status: 400 }
    );
  }

  try {
    const release = await prisma.appRelease.create({ data: parsed.data });
    return NextResponse.json({ release }, { status: 201 });
  } catch (err) {
    return handlePrismaError(err, "Failed to publish release.");
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    await prisma.appRelease.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaError(err, "Failed to delete release.");
  }
}
