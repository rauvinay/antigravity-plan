"use server";

/**
 * WebServicers — POST /api/smm/orders
 * Create an SMM order: validate quantity, atomically debit wallet inside
 * db.$transaction (fixes S10 double-spend), create SmmOrder + QueueJob for
 * smm_dispatch.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 New Order) and 05 Section 3.3.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";

interface OrderBody {
  serviceId: string;
  link: string;
  quantity: number;
  providerId: string;
}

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

  const orders = await prisma.smmOrder.findMany({
    where: { userId: user.id },
    include: {
      service: { select: { name: true, externalId: true } },
      provider: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const result = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    externalOrderId: o.externalOrderId,
    serviceName: o.service.name,
    link: o.link,
    quantity: o.quantity,
    status: o.status,
    chargeUsd: o.chargeUsd.toString(),
    currencyCode: user.currencyCode,
    createdAt: o.createdAt,
  }));

  return NextResponse.json({ orders: result });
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

  const body: OrderBody = await req.json();
  const { serviceId, link, quantity, providerId } = body;

  if (!serviceId || !link || !quantity || !providerId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ error: "Quantity must be a positive integer" }, { status: 400 });
  }

  // Fetch service with provider and user wallet in one query
  const service = await prisma.smmService.findUnique({
    where: { id: serviceId },
    include: {
      provider: { select: { id: true, name: true, marginPct: true } },
    },
  });

  if (!service || !service.isActive) {
    return NextResponse.json({ error: "Service not found or inactive" }, { status: 404 });
  }

  if (service.providerId !== providerId) {
    return NextResponse.json({ error: "Service does not belong to provider" }, { status: 400 });
  }

  if (quantity < service.min) {
    return NextResponse.json({ error: `Quantity below minimum ${service.min}` }, { status: 400 });
  }

  if (service.max && quantity > service.max) {
    return NextResponse.json({ error: `Quantity exceeds maximum ${service.max}` }, { status: 400 });
  }

  const chargeUsd = service.priceUsd.toNumber();
  const totalCents = chargeUsd * quantity;

  if (user.walletBalance < totalCents / 100) {
    return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
  }

  const orderNumber = `SM-${Date.now()}`;

  try {
    const smmOrder = await prisma.$transaction(async (tx) => {
      // Atomic wallet debit with conditional update (prevents double-spend, fixes S10)
      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          walletBalance: {
            decrement: new Prisma.Decimal(totalCents / 100),
          },
        },
        select: { id: true, walletBalance: true },
      });

      if (updatedUser.walletBalance.lessThan(0)) {
        throw new Error("Insufficient wallet balance");
      }

      // Record balance movement
      await tx.balanceMovement.create({
        data: {
          userId: user.id,
          type: "debit",
          amount: new Prisma.Decimal(totalCents / 100),
          currencyCode: user.currencyCode,
          reference: orderNumber,
          description: `SMM order debit: ${service.name} x${quantity}`,
        },
      });

      // Create the SmmOrder
      const order = await tx.smmOrder.create({
        data: {
          orderNumber,
          userId: user.id,
          providerId,
          serviceId,
          link,
          quantity,
          status: "PENDING",
          chargeUsd: new Prisma.Decimal(totalCents / 100),
        },
      });

      // Queue a dispatch job
      await tx.queueJob.create({
        data: {
          type: "smm_dispatch",
          payload: { smmOrderId: order.id },
          status: "PENDING",
          attempts: 0,
          maxAttempts: 3,
        },
      });

      return order;
    });

    return NextResponse.json({
      order: {
        id: smmOrder.id,
        orderNumber: smmOrder.orderNumber,
        status: smmOrder.status,
        chargeUsd: smmOrder.chargeUsd.toString(),
        createdAt: smmOrder.createdAt,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order creation failed" },
      { status: 400 }
    );
  }
}
