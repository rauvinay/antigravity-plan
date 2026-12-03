"use server";

/**
 * WebServicers — GET /api/services
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2
 * Returns active Products with packages, addons, and requirements.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      visibility: { isHidden: false },
    },
    orderBy: { sortOrder: "asc" },
    include: {
      category: true,
      currency: true,
      visibility: true,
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

  return NextResponse.json({ products });
}
