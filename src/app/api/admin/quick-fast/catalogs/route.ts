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

  const catalogs = await prisma.quickFastCatalog.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(catalogs);
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim() : "";
  const pdfUrl = typeof body.pdfUrl === "string" ? body.pdfUrl.trim() : "";
  const badge = typeof body.badge === "string" ? body.badge.trim() : "🎄 PDF";

  if (!title || !pdfUrl) {
    return NextResponse.json(
      { error: "Título y archivo PDF son requeridos" },
      { status: 400 }
    );
  }

  const last = await prisma.quickFastCatalog.findFirst({
    orderBy: { order: "desc" },
    select: { order: true },
  });

  const created = await prisma.quickFastCatalog.create({
    data: {
      title,
      subtitle,
      pdfUrl,
      badge: badge || "🎄 PDF",
      order: last ? last.order + 1 : 0,
      isActive: true,
    },
  });

  revalidatePublicPages();
  return NextResponse.json(created, { status: 201 });
}
