import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidatePublicPages } from "@/lib/revalidate";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const items = await prisma.quickFastItem.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;

  if (!imageUrl) {
    return NextResponse.json({ error: "La imagen es requerida" }, { status: 400 });
  }

  const firstItem = await prisma.quickFastItem.findFirst({
    orderBy: { order: "asc" },
    select: { order: true },
  });
  const nextOrder = firstItem ? firstItem.order - 1 : 0;

  const item = await prisma.quickFastItem.create({
    data: {
      imageUrl,
      description,
      isActive,
      order: nextOrder,
    },
  });

  revalidatePublicPages();
  return NextResponse.json(item, { status: 201 });
}
