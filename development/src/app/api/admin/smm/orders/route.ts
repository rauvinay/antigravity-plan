"use server";

/**
 * WebServicers — GET /api/admin/smm/orders
 * List all SMM orders (admin view) with retry/sync/refund actions.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager).
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.smmOrder.findMany({
    include: {
      user: { select: { id: true, email: true, name: true } },
      service: { select: { name: true, externalId: true } },
      provider: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    externalOrderId: o.externalOrderId,
    userEmail: o.user.email,
    userName: o.user.name,
    serviceName: o.service.name,
    serviceExternalId: o.service.externalId,
    providerName: o.provider.name,
    link: o.link,
    quantity: o.quantity,
    status: o.status,
    chargeUsd: o.chargeUsd.toString(),
    balanceRefunded: o.balanceRefunded.toString(),
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  }));

  return NextResponse.json({ orders: result });
}
