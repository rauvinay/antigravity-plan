"use server";

/**
 * WebServicers — GET /api/admin/overview
 * Admin dashboard overview — live MRR/ARR/cohorts KPIs and queue count.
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
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  // MRR: paid orders this month
  const paidThisMonth = await prisma.order.aggregate({
    where: {
      paymentStatus: "PAID",
      createdAt: { gte: startOfMonth },
    },
    _sum: { total: true },
    _count: { id: true },
  });

  // ARR: annualized MRR
  const mrr = paidThisMonth._sum.total?.toNumber() ?? 0;
  const arr = mrr * 12;

  // Total customers (USER role, ACTIVE)
  const totalCustomers = await prisma.user.count({
    where: { role: "USER", status: "ACTIVE" },
  });

  // Total orders
  const totalOrders = await prisma.order.count();

  // Queue depth
  const queueDepth = await prisma.queueJob.count({
    where: { status: "PENDING" },
  });

  // Active incidents
  const activeIncidents = await prisma.incident.count({
    where: { status: "OPEN" },
  });

  // Cohorts: new users this month (USER role)
  const cohortCount = await prisma.user.count({
    where: {
      createdAt: { gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
      role: "USER",
    },
  });

  return NextResponse.json({
    mrr,
    arr,
    totalCustomers,
    totalOrders,
    queueDepth,
    activeIncidents,
    monthlyRevenue: mrr,
    ordersThisMonth: paidThisMonth._count.id,
    cohorts: [{ month: now.toISOString().slice(0, 7), count: cohortCount }],
  });
}
