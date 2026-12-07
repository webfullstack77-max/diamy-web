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
    title?: string;
    subtitle?: string;
    pdfUrl?: string;
    badge?: string;
    isActive?: boolean;
    order?: number;
  } = {};

  if (typeof body.title === "string" && body.title.trim()) data.title = body.title.trim();
  if (typeof body.subtitle === "string") data.subtitle = body.subtitle.trim();
  if (typeof body.pdfUrl === "string" && body.pdfUrl.trim()) data.pdfUrl = body.pdfUrl.trim();
  if (typeof body.badge === "string") data.badge = body.badge.trim();
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  if (typeof body.order === "number") data.order = body.order;

  const updated = await prisma.quickFastCatalog.update({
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
  await prisma.quickFastCatalog.delete({ where: { id } });

  revalidatePublicPages();
  return NextResponse.json({ ok: true });
}
