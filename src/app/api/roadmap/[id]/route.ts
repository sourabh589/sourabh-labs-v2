import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { roadmapSchema } from "@/lib/validations/schemas";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = roadmapSchema.partial().safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  try {
    const data: Record<string, unknown> = { ...parsed.data };
    if ("targetQuarter" in parsed.data) {
      data.targetQuarter = parsed.data.targetQuarter || null;
    }
    if ("appId" in parsed.data) {
      data.appId = parsed.data.appId || null;
    }
    const item = await prisma.roadmapItem.update({ where: { id }, data });
    return NextResponse.json({ item });
  } catch (err) {
    return handlePrismaError(err, "Could not update roadmap item.");
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  try {
    await prisma.roadmapItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaError(err, "Could not delete roadmap item.");
  }
}
