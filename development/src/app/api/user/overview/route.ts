"use server";

/**
 * WebServicers — GET /api/user/overview
 * Dashboard overview KPIs for the authenticated user.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#1 Overview).
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  // Real KPIs from MySQL
  const [
    activeServices,
    pendingOrders,
    completedOrders,
    unreadNotifications,
    recentOrders,
    walletBalance,
  ] = await Promise.all([
    prisma.clientService.count({
      where: { userId: user.id, status: "ACTIVE" },
    }),
    prisma.order.count({
      where: { userId: user.id, status: "PENDING" },
    }),
    prisma.order.count({
      where: { userId: user.id, status: "COMPLETED" },
    }),
    prisma.supportTicket.count({
      where: { userId: user.id, status: "OPEN" },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { items: { include: { product: true } } },
    }),
    prisma.balanceMovement.aggregate({
      where: { userId: user.id },
      _sum: { amount: true },
    }),
  ]);

  const netBalance = walletBalance._sum.amount ?? 0;

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      walletBalance: Number(netBalance),
      currencyCode: user.currencyCode,
      totpEnabled: user.totpEnabled,
      emailVerified: user.emailVerified,
    },
    kpis: {
      activeServices,
      pendingOrders,
      completedOrders,
      unreadNotifications,
      walletBalance: Number(netBalance),
    },
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      status: o.status,
      totalCents: Number(o.total),
      createdAt: o.createdAt,
      items: o.items.map((oi) => ({
        productName: oi.productName,
        quantity: oi.quantity,
      })),
    })),
  });
}
