import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalogs = await prisma.quickFastCatalog.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      subtitle: true,
      pdfUrl: true,
      badge: true,
      order: true,
    },
  });

  return NextResponse.json(catalogs, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
