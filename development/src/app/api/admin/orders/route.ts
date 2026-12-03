"use server";

/**
 * WebServicers — GET /api/admin/orders
 * Order management for admin.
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
  const paymentStatus = searchParams.get("paymentStatus");
  const userId = searchParams.get("userId");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (userId) where.userId = userId;

  const orders = await prisma.order.findMany({
    where,
    include: { user: { select: { email: true, name: true } }, items: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ orders });
}
