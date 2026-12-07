import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePublicPages } from "@/lib/revalidate";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const data: {
    imageUrl?: string;
    description?: string;
    isActive?: boolean;
    order?: number;
  } = {};

  if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
    data.imageUrl = body.imageUrl.trim();
  }
  if (typeof body.description === "string") {
    data.description = body.description.trim();
  }
  if (typeof body.isActive === "boolean") {
    data.isActive = body.isActive;
  }
  if (typeof body.order === "number") {
    data.order = body.order;
  }

  const updated = await prisma.quickFastItem.update({
    where: { id },
    data,
  });

  revalidatePublicPages();
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;
  await prisma.quickFastItem.delete({ where: { id } });

  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
