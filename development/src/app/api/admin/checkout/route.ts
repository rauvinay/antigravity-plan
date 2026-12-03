"use server";

/**
 * WebServicers — POST /api/admin/checkout
 * Checkout session creation — no duplicate gateway keys.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";
import { prisma } from "@/server/prisma";

export async function POST(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, productId, packageId, currencyCode, paymentGatewayId } =
    await req.json();

  if (!userId || !productId) {
    return NextResponse.json(
      { error: "userId and productId are required" },
      { status: 400 },
    );
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { packages: true },
  });
  if (!product || product.packages.length === 0) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const defaultPackage = product.packages.find((p) => p.isDefault)
    ?? product.packages[0];

  // orderNumber is required - generate one
  const orderNumber = `ORD-${Date.now()}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId,
      status: "PENDING",
      paymentStatus: "PENDING",
      subtotal: defaultPackage.price,
      total: defaultPackage.price,
      currencyCode: currencyCode || "USD",
      paymentGatewayId: paymentGatewayId || undefined,
      user: { connect: { id: userId } },
    },
  });

  return NextResponse.json({ order }, { status: 201 });
}
