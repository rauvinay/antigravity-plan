"use server";

/**
 * WebServicers — GET /api/admin/services
 * Client services — active services per user with trialEndsAt and usage/overage billing.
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
  const status = searchParams.get("status");
  const productId = searchParams.get("productId");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (productId) where.productId = productId;

  const services = await prisma.clientService.findMany({
    where,
    include: { user: { select: { email: true, name: true } }, product: true, order: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ services });
}
