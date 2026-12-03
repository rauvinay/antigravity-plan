/**
 * WebServicers — /cart
 * View cart items, apply coupons, proceed to checkout.
 * Server component for data loading; client component for interactivity.
 */

import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import Link from "next/link";
import CartClient from "@/components/cart/CartClient";

interface CartItem {
  id: string;
  product: { id: string; name: string; slug: string; shortDesc?: string | null };
  package: { id: string; name: string; price: number; billingCycle: string };
  billingCycle: string;
  addonIds: string[] | null;
  quantity: number;
  requirementsJson: Record<string, unknown> | null;
}

export default async function CartPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("ws_session")?.value ?? null;
  const guestToken = cookieStore.get("ws_cart_guest")?.value ?? null;

  let cartItems: CartItem[] = [];
  let userId: string | null = null;

  if (sessionToken) {
    const { validateSession, hashSessionToken } = await import("@/server/auth/session");
    const user = await validateSession(hashSessionToken(sessionToken));
    if (user) {
      userId = user.id;
      const items = await prisma.cartItem.findMany({
        where: { userId, expiresAt: { gt: new Date() } },
        include: { product: true, package: true },
        orderBy: { createdAt: "asc" },
      });
      cartItems = items.map((i) => ({
        id: i.id,
        product: {
          id: i.product.id,
          name: i.product.name,
          slug: i.product.slug,
          shortDesc: i.product.shortDesc ?? null,
        },
        package: {
          id: i.package.id,
          name: i.package.name,
          price: Number(i.package.price),
          billingCycle: i.package.billingCycle,
        },
        billingCycle: i.billingCycle,
        addonIds: i.addonIds as string[] | null,
        quantity: i.quantity,
        requirementsJson: i.requirementsJson as Record<string, unknown> | null,
      }));
    }
  }

  if (!cartItems.length && guestToken) {
    const items = await prisma.cartItem.findMany({
      where: { sessionToken: guestToken, expiresAt: { gt: new Date() } },
      include: { product: true, package: true },
      orderBy: { createdAt: "asc" },
    });
    cartItems = items.map((i) => ({
      id: i.id,
      product: {
        id: i.product.id,
        name: i.product.name,
        slug: i.product.slug,
        shortDesc: i.product.shortDesc ?? null,
      },
      package: {
        id: i.package.id,
        name: i.package.name,
        price: Number(i.package.price),
        billingCycle: i.package.billingCycle,
      },
      billingCycle: i.billingCycle,
      addonIds: i.addonIds as string[] | null,
      quantity: i.quantity,
      requirementsJson: i.requirementsJson as Record<string, unknown> | null,
    }));
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.package.price * item.quantity, 0);

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4 mb-10">
            <Link href="/" className="text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
              &larr; Back to services
            </Link>
            <h1 className="text-3xl font-bold">Your Cart</h1>
          </div>

          <CartClient
            cartItems={cartItems}
            subtotal={subtotal}
          />
        </div>
      </section>
    </div>
  );
}
