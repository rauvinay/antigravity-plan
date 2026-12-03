"use server";

/**
 * WebServicers — GET /api/admin/payments
 * Payment management.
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
  const gateway = searchParams.get("gateway");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (gateway) where.gateway = gateway;

  const payments = await prisma.payment.findMany({
    where,
    include: { order: { select: { orderNumber: true, total: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ payments });
}
