"use server";

/**
 * WebServicers — POST /api/smm/orders/sync
 * Sync SMM order status with PerfectPanel (action=status) and auto-refund
 * wallet on CANCELLED / REFUNDED / PARTIAL transitions.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 Orders sync) and 05 Section 3.3.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma, SmmOrderStatus } from "@prisma/client";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import { getStatus } from "@/server/smm/perfectpanel";

export async function POST(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await validateSession(hashSessionToken(token));
  if (!user) {
    return NextResponse.json({ error: "Session invalid or expired" }, { status: 401 });
  }

  const body = await req.json();
  const { orderId } = body;

  // Fetch orders to sync: specific order or all user's pending/in_progress orders
  let smmOrders;
  if (orderId) {
    smmOrders = await prisma.smmOrder.findMany({
      where: { id: orderId, userId: user.id },
      include: { provider: true, service: true },
    });
  } else {
    smmOrders = await prisma.smmOrder.findMany({
      where: {
        userId: user.id,
        status: { in: ["PENDING", "IN_PROGRESS"] },
      },
      include: { provider: true, service: true },
    });
  }

  if (smmOrders.length === 0) {
    return NextResponse.json({ synced: 0, orders: [] });
  }

  // Group by provider to batch status calls
  const byProvider = new Map<string, typeof smmOrders>();
  for (const o of smmOrders) {
    const arr = byProvider.get(o.providerId) ?? [];
    arr.push(o);
    byProvider.set(o.providerId, arr);
  }

  const synced: Array<{
    id: string;
    orderNumber: string;
    externalOrderId: string | null;
    status: string;
    chargeUsd: string;
    remains: number;
    refunded: boolean;
  }> = [];

  for (const [providerId, orders] of byProvider.entries()) {
    const externalIds = orders
      .map((o) => o.externalOrderId)
      .filter((id): id is string => id !== null);

    if (externalIds.length === 0) continue;

    try {
      const { results } = await getStatus(providerId, externalIds);

      for (const result of results) {
        const order = orders.find((o) => o.externalOrderId === result.order);
        if (!order) continue;

        const prevStatus = order.status;
        let refundAmount = 0;
        let refunded = false;

        // Determine new status and refund eligibility
        let newStatus = result.status.toUpperCase();
        if (!["PENDING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELLED", "REFUNDED", "ERROR"].includes(newStatus)) {
          newStatus = "ERROR";
        }

        // Auto-refund on CANCELLED / REFUNDED / PARTIAL transitions (fixes dead refund issue)
        if (
          (newStatus === "CANCELLED" || newStatus === "REFUNDED") &&
          prevStatus !== "CANCELLED" &&
          prevStatus !== "REFUNDED"
        ) {
          refundAmount = Number(order.chargeUsd);
          refunded = true;
        } else if (
          newStatus === "PARTIAL" &&
          prevStatus !== "PARTIAL" &&
          result.remains > 0
        ) {
          // Pro-rata refund for undelivered portion
          const undelivered = result.remains;
          const unitPrice = Number(order.chargeUsd) / order.quantity;
          refundAmount = undelivered * unitPrice;
          refunded = true;
        }

        await prisma.$transaction(async (tx) => {
          await tx.smmOrder.update({
            where: { id: order.id },
            data: {
              status: newStatus as SmmOrderStatus,
              balanceRefunded: new Prisma.Decimal(refundAmount),
            },
          });

          if (refunded && refundAmount > 0) {
            await tx.user.update({
              where: { id: user.id },
              data: {
                walletBalance: {
                  increment: new Prisma.Decimal(refundAmount),
                },
              },
            });

            await tx.balanceMovement.create({
              data: {
                userId: user.id,
                type: "refund",
                amount: new Prisma.Decimal(refundAmount),
                currencyCode: user.currencyCode,
                reference: order.orderNumber,
                description: `SMM refund: ${order.service.name} (${newStatus})`,
              },
            });
          }
        });

        synced.push({
          id: order.id,
          orderNumber: order.orderNumber,
          externalOrderId: order.externalOrderId,
          status: newStatus,
          chargeUsd: order.chargeUsd.toString(),
          remains: result.remains,
          refunded,
        });
      }
    } catch (err) {
      // Continue with other providers even if one fails
      continue;
    }
  }

  return NextResponse.json({ synced: synced.length, orders: synced });
}
