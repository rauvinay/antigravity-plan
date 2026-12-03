"use server";

/**
 * WebServicers — POST /api/payments/checkout
 * Creates a payment checkout session for an order/invoice.
 * Wired directly to src/server/payments/registry.ts with atomic wallet debits.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#4 Invoices, #5 Add Funds)
 * and 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2.
 */

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import {
  getGateway,
  atomicWalletDebit,
  registerGateway,
  walletGatewayHandler,
} from "@/server/payments/registry";

// Register the built-in wallet balance gateway
registerGateway(walletGatewayHandler);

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
  const { orderId, invoiceId, gatewaySlug } = body;

  if (!orderId) {
    return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  }

  // Fetch order + invoice with ownership check
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { invoice: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ error: "Order already paid" }, { status: 400 });
  }

  if (!order.invoice) {
    return NextResponse.json({ error: "Order has no invoice" }, { status: 400 });
  }

  const gatewaySlugResolved = gatewaySlug || "wallet_balance";
  const gateway = getGateway(gatewaySlugResolved);

  if (!gateway) {
    return NextResponse.json({ error: "Payment gateway not found" }, { status: 404 });
  }

  const amount = order.total;
  const currencyCode = order.currencyCode;
  const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/dashboard/orders/${orderId}?payment=success`;
  const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/dashboard/orders/${orderId}?payment=cancelled`;

  // Handle wallet balance payments with atomic debit
  if (gatewaySlugResolved === "wallet_balance") {
    if (user.walletBalance < amount.toNumber()) {
      return NextResponse.json(
        { error: "Insufficient wallet balance" },
        { status: 400 }
      );
    }

    try {
      const result = await atomicWalletDebit({
        userId: user.id,
        amount,
        currencyCode,
        reference: orderId,
        description: `Wallet debit for order ${order.orderNumber}`,
      });

      // Mark order and invoice as paid within the same transaction context
      await prisma.$transaction([
        prisma.order.update({
          where: { id: orderId },
          data: {
            status: "COMPLETED",
            paymentStatus: "PAID",
            paidAt: new Date(),
          },
        }),
        prisma.invoice.update({
          where: { id: order.invoice.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
        }),
        prisma.paymentEvent.create({
          data: {
            invoiceId: order.invoice.id,
            gatewayId: "wallet_balance",
            externalId: `wallet_${orderId}`,
            status: "PAID",
            amount,
            currencyCode,
            providerRaw: { type: "wallet_debit", balanceMovementId: result.balanceMovementId },
          },
        }),
      ]);

      return NextResponse.json({
        status: "PAID",
        orderId,
        invoiceId: order.invoice.id,
        redirectUrl: `/dashboard/orders/${orderId}?payment=success&wallet=1`,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Wallet debit failed" },
        { status: 400 }
      );
    }
  }

  // External gateway checkout (Stripe, PayPal, etc.)
  try {
    const checkout = await gateway.createCheckout({
      orderId,
      invoiceId: order.invoice.id,
      amount,
      currencyCode,
      userId: user.id,
      returnUrl,
      cancelUrl,
    });

    // Record pending payment event
    await prisma.paymentEvent.create({
      data: {
        invoiceId: order.invoice.id,
        gatewayId: gatewaySlugResolved,
        externalId: checkout.gatewayReference || null,
        status: "PENDING",
        amount,
        currencyCode,
        providerRaw: checkout.metadata || {},
      },
    });

    return NextResponse.json({
      status: "PENDING",
      checkoutUrl: checkout.checkoutUrl,
      gatewayReference: checkout.gatewayReference,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout creation failed" },
      { status: 500 }
    );
  }
}
