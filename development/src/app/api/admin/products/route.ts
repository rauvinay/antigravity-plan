"use server";

/**
 * WebServicers — GET/POST /api/admin/products
 * Product management for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const isActive = searchParams.get("isActive");
  const isPopular = searchParams.get("isPopular");
  const categoryId = searchParams.get("categoryId");

  const where: Record<string, unknown> = {};
  if (isActive !== undefined) where.isActive = isActive === "true";
  if (isPopular !== undefined) where.isPopular = isPopular === "true";
  if (categoryId) where.categoryId = categoryId;

  const products = await prisma.product.findMany({
    where,
    include: { category: true, visibility: true, packages: true, addons: true },
    orderBy: { sortOrder: "asc", createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, slug, description, categoryId, currencyId, price, isPopular, isActive } = await req.json();

  if (!name || !slug) {
    return NextResponse.json({ error: "name and slug are required" }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      slug,
      description: description || null,
      categoryId: categoryId || undefined,
      currencyId: currencyId || "default",
      isPopular: isPopular === true,
      isActive: isActive !== false,
    },
  });

  return NextResponse.json({ product }, { status: 201 });
}
