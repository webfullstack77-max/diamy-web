import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const [lastProduct, lastCategory, lastCollection, lastDesign, lastQuickFast, quickFastCount] = await Promise.all([
    prisma.product.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.category.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.designCollection.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.designAsset.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.quickFastItem.findFirst({ orderBy: { updatedAt: "desc" }, select: { updatedAt: true } }),
    prisma.quickFastItem.count(),
  ]);

  const version =
    Math.max(
      lastProduct?.updatedAt?.getTime() ?? 0,
      lastCategory?.updatedAt?.getTime() ?? 0,
      lastCollection?.updatedAt?.getTime() ?? 0,
      lastDesign?.updatedAt?.getTime() ?? 0,
      lastQuickFast?.updatedAt?.getTime() ?? 0
    ) + quickFastCount;

  return NextResponse.json({ version });
}
