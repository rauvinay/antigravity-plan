"use server";

/**
 * WebServicers — GET /api/cart
 * Returns cart items for the current user (logged in) or guest session.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { randomBytes } from "crypto";

export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("ws_session")?.value ?? null;
  const guestToken = cookieStore.get("ws_cart_guest")?.value ?? null;

  let cartItems;
  let userId: string | null = null;

  if (sessionToken) {
    const { validateSession, hashSessionToken } = await import("@/server/auth/session");
    const user = await validateSession(hashSessionToken(sessionToken));
    if (user) {
      userId = user.id;
      cartItems = await prisma.cartItem.findMany({
        where: { userId, expiresAt: { gt: new Date() } },
        include: { product: true, package: true },
        orderBy: { createdAt: "asc" },
      });
    }
  }

  if (!cartItems && guestToken) {
    cartItems = await prisma.cartItem.findMany({
      where: { sessionToken: guestToken, expiresAt: { gt: new Date() } },
      include: { product: true, package: true },
      orderBy: { createdAt: "asc" },
    });
  }

  return NextResponse.json({ cartItems: cartItems ?? [], userId });
}

export async function POST(req: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("ws_session")?.value ?? null;
  let guestToken = cookieStore.get("ws_cart_guest")?.value ?? null;

  const body = await req.json();
  const { productId, packageId, billingCycle, addonIds, quantity, requirementsJson } = body;

  if (!productId || !packageId || !billingCycle) {
    return NextResponse.json({ error: "productId, packageId, and billingCycle are required" }, { status: 400 });
  }

  // Determine cart owner
  let userId: string | null = null;
  if (sessionToken) {
    const { validateSession, hashSessionToken } = await import("@/server/auth/session");
    const user = await validateSession(hashSessionToken(sessionToken));
    if (user) userId = userId = user.id;
  }

  if (!guestToken && !userId) {
    guestToken = randomBytes(16).toString("hex");
    cookieStore.set({
      name: "ws_cart_guest",
      value: guestToken!,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId, isActive: true },
    include: { packages: true, addons: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const pkg = product.packages.find((p) => p.id === packageId);
  if (!pkg) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 });
  }

  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

  const cartItem = await prisma.cartItem.create({
    data: {
      userId,
      sessionToken: userId ? null : guestToken,
      productId,
      packageId,
      billingCycle,
      addonIds: addonIds ? JSON.stringify(addonIds) : Prisma.JsonNull,
      quantity: quantity || 1,
      requirementsJson: requirementsJson ? JSON.stringify(requirementsJson) : Prisma.JsonNull,
      expiresAt,
    },
    include: { product: true, package: true },
  });

  return NextResponse.json({ cartItem }, { status: 201 });
}

export async function DELETE(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Cart item id is required" }, { status: 400 });
  }

  await prisma.cartItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
