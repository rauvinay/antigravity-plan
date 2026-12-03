"use server";

/**
 * WebServicers — GET /api/orders
 * List the authenticated user's orders with items.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#3 Orders).
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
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

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true } },
          package: { select: { id: true, name: true, billingCycle: true } },
        },
      },
      invoice: { select: { id: true, invoiceNumber: true, status: true, total: true } },
      cancelRequest: { select: { id: true, status: true, reason: true, createdAt: true } },
    },
  });

  return NextResponse.json({ orders });
}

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
  const { items, requirements } = body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Order items are required" }, { status: 400 });
  }

  // Calculate totals using Decimal-safe math (store as cents/Decimal)
  let subtotal = 0;
  for (const item of items) {
    subtotal += item.unitPrice * item.quantity;
  }

  const orderNumber = `WS-${Date.now()}`;

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId: user.id,
        status: "PENDING",
        paymentStatus: "PENDING",
        subtotal: new Prisma.Decimal(subtotal),
        total: new Prisma.Decimal(subtotal),
        currencyCode: user.currencyCode,
      },
    });

    // Create order items
    for (const item of items) {
      await tx.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: item.productId,
          packageId: item.packageId,
          productName: item.productName,
          packageName: item.packageName,
          billingCycle: item.billingCycle,
          unitPrice: new Prisma.Decimal(item.unitPrice),
          quantity: item.quantity,
          addonIds: item.addonIds || null,
          addonNames: item.addonNames || null,
          addonTotal: new Prisma.Decimal(item.addonTotal || 0),
          lineTotal: new Prisma.Decimal(item.lineTotal || item.unitPrice * item.quantity),
        },
      });
    }

    // Create order requirements
    if (requirements && Array.isArray(requirements)) {
      for (const req of requirements) {
        await tx.orderRequirement.create({
          data: {
            orderId: createdOrder.id,
            label: req.label,
            value: req.value,
          },
        });
      }
    }

    // Create invoice
    await tx.invoice.create({
      data: {
        invoiceNumber: `INV-${Date.now()}`,
        orderId: createdOrder.id,
        userId: user.id,
        status: "DRAFT",
        subtotal: new Prisma.Decimal(subtotal),
        total: new Prisma.Decimal(subtotal),
        currencyCode: user.currencyCode,
      },
    });

    return createdOrder;
  });

  return NextResponse.json({ order });
}

