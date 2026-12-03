"use server";

/**
 * WebServicers — GET /api/admin/analytics
 * Live MRR/ARR/cohorts charts data for admin analytics page.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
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

  const now = new Date();
  const months: Array<{ month: string; mrr: number; newCustomers: number }> = [];

  // Last 12 months of MRR and new customers
  for (let i = 11; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    const revenue = await prisma.order.aggregate({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: monthStart, lte: monthEnd },
      },
      _sum: { total: true },
    });

    const newCustomers = await prisma.user.count({
      where: {
        role: "USER",
        status: "ACTIVE",
        createdAt: { gte: monthStart, lte: monthEnd },
      },
    });

    months.push({
      month: monthStart.toISOString().slice(0, 7),
      mrr: revenue._sum.total?.toNumber() ?? 0,
      newCustomers,
    });
  }

  // Top products by revenue (via order items lineTotal)
  const topOrderItems = await prisma.orderItem.findMany({
    select: {
      productId: true,
      product: { select: { name: true } },
      lineTotal: true,
    },
    orderBy: { lineTotal: "desc" },
    take: 10,
  });

  // Aggregate by product
  const productMap = new Map<string, { name: string; revenue: number; count: number }>();
  for (const item of topOrderItems) {
    const existing = productMap.get(item.productId);
    const revenue = item.lineTotal?.toNumber() ?? 0;
    if (existing) {
      existing.revenue += revenue;
      existing.count += 1;
    } else {
      productMap.set(item.productId, {
        name: item.product?.name ?? "Unknown",
        revenue,
        count: 1,
      });
    }
  }

  const topProducts = Array.from(productMap.entries()).map(
    ([productId, p]) => ({ productId, ...p }),
  );

  return NextResponse.json({
    monthly: months,
    topProducts,
  });
}
