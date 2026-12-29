import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { messagePatchSchema } from "@/lib/validations/schemas";
import { handlePrismaError, safeParseJson } from "@/lib/api-utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const parsed = messagePatchSchema.safeParse(await safeParseJson(req));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    const message = await prisma.message.update({
      where: { id },
      data: { isRead: parsed.data.isRead },
    });
    return NextResponse.json({ message });
  } catch (err) {
    return handlePrismaError(err, "Could not update message.");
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
    await prisma.message.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handlePrismaError(err, "Could not delete message.");
  }
}
