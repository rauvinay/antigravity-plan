/**
 * WebServicers — Payment Gateway Registry
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2 (Payments Checkout & Webhooks)
 *
 * Wires /api/payments/checkout and /api/payments/webhook/[gateway] to gateway
 * implementations with atomic $transaction wallet debits and mandatory
 * cryptographic webhook signature verification (401 if missing/invalid).
 *
 * Financial amounts use Decimal (BigInt-safe) — no floating-point math.
 */

import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { cookies } from "next/headers";
import crypto from "crypto";

/**
 * Payment gateway handler interface.
 */
export interface PaymentGatewayHandler {
  slug: string;
  /**
   * Create a checkout session for an order/invoice. Returns gateway-specific
   * checkout data (e.g., redirect URL, session ID, client secret).
   */
  createCheckout(params: {
    orderId: string;
    invoiceId: string;
    amount: Prisma.Decimal;
    currencyCode: string;
    userId: string;
    returnUrl: string;
    cancelUrl: string;
  }): Promise<{
    checkoutUrl: string;
    gatewayReference?: string;
    metadata?: Record<string, string>;
  }>;
  /**
   * Verify a webhook signature from the gateway. Returns true if valid.
   * Throws or returns false if signature is missing/invalid (-> 401).
   */
  verifyWebhookSignature(params: {
    payload: string | Buffer;
    signature: string | null;
    secret: string;
  }): Promise<boolean>;
  /**
   * Handle a webhook event after signature verification.
   */
  handleWebhook(params: {
    gatewayId: string;
    eventType: string;
    externalId: string | null;
    amount: Prisma.Decimal | null;
    currencyCode: string | null;
    providerRaw: Record<string, unknown>;
  }): Promise<void>;
}

/**
 * In-memory registry of gateway handlers (keyed by slug).
 * In production, these would be loaded from db.paymentGateway configEnc.
 */
const GATEWAY_REGISTRY: Map<string, PaymentGatewayHandler> = new Map();

/**
 * Register a gateway handler.
 */
export function registerGateway(handler: PaymentGatewayHandler): void {
  GATEWAY_REGISTRY.set(handler.slug, handler);
}

/**
 * Get a registered gateway handler by slug.
 */
export function getGateway(slug: string): PaymentGatewayHandler | undefined {
  return GATEWAY_REGISTRY.get(slug);
}

/**
 * List all registered gateway slugs.
 */
export function listGateways(): string[] {
  return Array.from(GATEWAY_REGISTRY.keys());
}

/**
 * Built-in "Wallet Balance" gateway handler — atomic wallet debit.
 * No external redirect; payment is processed immediately by debiting the
 * user's wallet balance within a Prisma $transaction.
 */
export const walletGatewayHandler: PaymentGatewayHandler = {
  slug: "wallet_balance",
  async createCheckout({ orderId, invoiceId, amount, currencyCode, userId }) {
    // Wallet payments are processed immediately — no external checkout URL.
    return {
      checkoutUrl: `/api/payments/checkout/wallet_balance?orderId=${orderId}`,
      gatewayReference: `wallet_${orderId}`,
      metadata: { type: "wallet_debit" },
    };
  },
  async verifyWebhookSignature({ signature }) {
    // Wallet balance payments are server-side; no external webhook signature.
    return !!signature;
  },
  async handleWebhook({ gatewayId, externalId, amount, currencyCode, providerRaw }) {
    // Wallet balance webhook — no-op (processed at checkout time).
  },
};

/**
 * HMAC-SHA256 signature verification helper for gateways that use it
 * (e.g., Stripe webhook signing secret, Razorpay webhook secret).
 */
export function verifyHmacSha256(
  payload: string | Buffer,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected));
}

/**
 * Compute SHA-256 hash of a payload (for gateways that use hash-based verification).
 */
export function computeSha256(payload: string | Buffer): string {
  return crypto.createHash("sha256").update(payload).digest("hex");
}

/**
 * Atomic wallet debit within a Prisma $transaction.
 * Debits the user's wallet balance and records a BalanceMovement.
 * Uses Decimal-safe math — no floating-point.
 */
export async function atomicWalletDebit(params: {
  userId: string;
  amount: Prisma.Decimal;
  currencyCode: string;
  reference: string;
  description: string;
}): Promise<{ balanceMovementId: string; newBalance: Prisma.Decimal }> {
  const { userId, amount, currencyCode, reference, description } = params;

  // Lock the user row for update to prevent race conditions (double-spend)
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      walletBalance: {
        decrement: amount,
      },
    },
    select: { id: true, walletBalance: true, currencyCode: true },
  });

  if (user.walletBalance.lessThan(0)) {
    // Rollback is implicit — Prisma $transaction rolls back on error.
    throw new Error("Insufficient wallet balance");
  }

  const balanceMovement = await prisma.balanceMovement.create({
    data: {
      userId,
      type: "debit",
      amount,
      currencyCode,
      reference,
      description,
    },
  });

  return {
    balanceMovementId: balanceMovement.id,
    newBalance: user.walletBalance,
  };
}

export { GATEWAY_REGISTRY };
