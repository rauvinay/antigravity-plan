/**
 * WebServicers — /checkout
 * Checkout flow:
 * - Logged-in users skip account step, go straight to requirements + payment
 * - Guests see inline login/register
 * - Dynamic ProductRequirement intake form per cart item
 * - PaymentGateway selector from DB
 * Server component for data loading; client component for interactivity.
 */

import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import Link from "next/link";
import CheckoutClient from "@/components/checkout/CheckoutClient";

interface CartItem {
  id: string;
  product: { id: string; name: string; slug: string; shortDesc?: string | null; requirements?: ProductRequirement[] };
  package: { id: string; name: string; price: number; billingCycle: string };
  billingCycle: string;
  addonIds: string[] | null;
  quantity: number;
  requirementsJson: Record<string, unknown> | null;
}

interface ProductRequirement {
  id: string;
  label: string;
  type: string;
  required: boolean;
}

interface UserSession {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; bundle?: string }>;
}) {
  const { product } = await searchParams;
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("ws_session")?.value ?? null;
  const guestToken = cookieStore.get("ws_cart_guest")?.value ?? null;

  let cartItems: CartItem[] = [];
  let user: UserSession | null = null;

  // Direct link: single product checkout via ?product=slug
  if (product) {
    const productData = await prisma.product.findUnique({
      where: { slug: product, isActive: true, visibility: { isHidden: false } },
      include: {
        packages: { where: { isActive: true, isDefault: true }, orderBy: { sortOrder: "asc" } },
        requirements: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      },
    });
    if (productData) {
      const defaultPkg = productData.packages[0];
      if (defaultPkg) {
        cartItems = [{
          id: `direct-${productData.id}`,
          product: {
            id: productData.id,
            name: productData.name,
            slug: productData.slug,
            shortDesc: productData.shortDesc ?? null,
            requirements: productData.requirements.map((r) => ({
              id: r.id,
              label: r.label,
              type: r.type,
              required: r.required,
            })),
          },
          package: {
            id: defaultPkg.id,
            name: defaultPkg.name,
            price: Number(defaultPkg.price),
            billingCycle: defaultPkg.billingCycle,
          },
          billingCycle: defaultPkg.billingCycle,
          addonIds: null,
          quantity: 1,
          requirementsJson: null,
        }];
      }
    }
  }

  if (sessionToken && cartItems.length === 0) {
    const { validateSession, hashSessionToken } = await import("@/server/auth/session");
    const sessionUser = await validateSession(hashSessionToken(sessionToken));
    if (sessionUser) {
      user = {
        id: sessionUser.id,
        email: sessionUser.email,
        name: sessionUser.name,
        role: sessionUser.role,
      };
      const items = await prisma.cartItem.findMany({
        where: { userId: sessionUser.id, expiresAt: { gt: new Date() } },
        include: { product: { include: { requirements: true } }, package: true },
        orderBy: { createdAt: "asc" },
      });
      cartItems = items.map((i) => ({
        id: i.id,
        product: {
          id: i.product.id,
          name: i.product.name,
          slug: i.product.slug,
          shortDesc: i.product.shortDesc ?? null,
          requirements: i.product.requirements.map((r) => ({
            id: r.id,
            label: r.label,
            type: r.type,
            required: r.required,
          })),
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
      include: { product: { include: { requirements: true } }, package: true },
      orderBy: { createdAt: "asc" },
    });
    cartItems = items.map((i) => ({
      id: i.id,
      product: {
        id: i.product.id,
        name: i.product.name,
        slug: i.product.slug,
        shortDesc: i.product.shortDesc ?? null,
        requirements: i.product.requirements.map((r) => ({
          id: r.id,
          label: r.label,
          type: r.type,
          required: r.required,
        })),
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

  const gateways = await prisma.paymentGateway.findMany({
    where: { isEnabled: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      isEnabled: true,
      isTestMode: true,
    },
  });

  const subtotal = cartItems.reduce((sum, item) => sum + item.package.price * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh p-6">
        <div className="mx-auto max-w-md text-center py-20">
          <p className="text-[var(--ws-text-secondary)] mb-6">Your cart is empty.</p>
          <Link href="/services" className="px-6 py-3 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
            Browse Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4 mb-10">
            <Link href="/cart" className="text-[var(--ws-text-secondary)] hover:text-[var(--ws-brand-mint)] transition-colors">
              &larr; Back to cart
            </Link>
            <h1 className="text-3xl font-bold">Checkout</h1>
          </div>

          <CheckoutClient
            cartItems={cartItems}
            subtotal={subtotal}
            user={user}
            gateways={gateways}
          />
        </div>
      </section>
    </div>
  );
}
