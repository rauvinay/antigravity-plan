"use server";

/**
 * WebServicers — POST /api/payments/webhook/[gateway]
 * Handles payment gateway webhooks with mandatory cryptographic signature
 * verification. Returns 401 if signature is missing or invalid.
 * Wired directly to src/server/payments/registry.ts.
 * Per 05-DATABASE-AND-API-ARCHITECTURE.md Section 3.2 and 06 Bug Report S4/S10/S12.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { getGateway } from "@/server/payments/registry";
import { Prisma } from "@prisma/client";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ gateway: string }> }
): Promise<NextResponse> {
  const { gateway } = await params;
  const gatewayHandler = getGateway(gateway);

  if (!gatewayHandler) {
    return NextResponse.json({ error: "Gateway not found" }, { status: 404 });
  }

  // Read raw body for signature verification
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature") ||
    req.headers.get("x-razorpay-signature") ||
    req.headers.get("x-webhook-signature") ||
    req.headers.get("authorization") ||
    null;

  // Fetch gateway config to get the webhook secret
  const paymentGateway = await prisma.paymentGateway.findUnique({
    where: { slug: gateway },
    select: { id: true, configEnc: true, configHash: true },
  });

  if (!paymentGateway) {
    return NextResponse.json({ error: "Gateway not configured" }, { status: 404 });
  }

  // Mandatory signature verification — 401 if missing or invalid
  const isValid = await gatewayHandler.verifyWebhookSignature({
    payload: rawBody,
    signature,
    secret: paymentGateway.configHash || "",
  });

  if (!isValid) {
    return NextResponse.json({ error: "Invalid or missing webhook signature" }, { status: 401 });
  }

  // Parse the verified payload
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const eventType = String((event as Record<string, unknown>).type || (event as Record<string, unknown>).event || "unknown");
  const data = (event as Record<string, unknown>).data as Record<string, unknown> | undefined;
  const object = data?.object as Record<string, unknown> | undefined;

  const externalId =
    (object?.id as string | undefined) ||
    (event.id as string | undefined) ||
    null;

  const amount = object?.amount
    ? new Prisma.Decimal(String(object.amount))
    : null;
  const currencyCode =
    (object?.currency as string | undefined) || null;

  try {
    await gatewayHandler.handleWebhook({
      gatewayId: paymentGateway.id,
      eventType,
      externalId,
      amount,
      currencyCode,
      providerRaw: event,
    });

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook handling failed" },
      { status: 500 }
    );
  }
}
