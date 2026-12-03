"use server";

/**
 * WebServicers — GET /api/services/[slug]
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2
 * Returns a single active Product by slug with packages, addons, requirements.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      currency: true,
      packages: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      addons: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      requirements: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
