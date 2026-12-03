"use server";

/**
 * WebServicers — GET/PATCH /api/admin/integrations
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.1 & 05 Section 2.2
 *
 * Central Integration Hub - encrypted credential vault.
 * All secret fields stored ONLY in db.integration (configEnc, AES-256-GCM).
 * Always returned masked (••••1234) to the client.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/rbac-server";

import { prisma } from "@/server/prisma";
import { encryptConfig } from "@/server/integrations/vault";

const INTEGRATION_CATEGORIES = [
  { slug: "payment", label: "Payment Gateways", providers: ["stripe", "paypal", "razorpay", "payu", "cashfree", "coinpayments", "bank_manual"] },
  { slug: "seo", label: "SEO Data Providers", providers: ["dataforseo", "seranking", "semrush", "ahrefs", "serper", "mangools"] },
  { slug: "ai", label: "AI / LLM Providers", providers: ["openai", "anthropic", "gemini", "openrouter", "grok", "mistral"] },
  { slug: "smm", label: "SMM Panels", providers: ["perfectpanel"] },
  { slug: "oauth", label: "OAuth & SSO", providers: ["google", "microsoft", "github"] },
  { slug: "smtp", label: "Email / SMTP", providers: ["smtp", "sendgrid", "mailgun", "ses", "mailchimp"] },
  { slug: "sms", label: "SMS / OTP", providers: ["twilio", "vonage"] },
  { slug: "storage", label: "Cloud Storage", providers: ["local", "r2", "s3", "ftp"] },
  { slug: "captcha", label: "Captcha / Bot Shield", providers: ["turnstile", "recaptcha", "hcaptcha"] },
  { slug: "analytics", label: "Analytics & Search", providers: ["gsc", "ga4"] },
  { slug: "release", label: "Release & Updater", providers: ["github"] },
];

export async function GET(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const provider = searchParams.get("provider");

  const where: Record<string, unknown> = {};
  if (category) where.category = category;
  if (provider) where.slug = provider;

  const integrations = await prisma.integration.findMany({
    where,
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      isEnabled: true,
      isTestMode: true,
      configHash: true,
      lastTestedAt: true,
      lastTestResult: true,
      updatedAt: true,
    },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return NextResponse.json({ integrations, categories: INTEGRATION_CATEGORIES });
}

export async function PATCH(req: Request): Promise<NextResponse> {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { integrationId, config } = await req.json();

  if (!integrationId || !config || typeof config !== "object") {
    return NextResponse.json({ error: "integrationId and config are required" }, { status: 400 });
  }

  const { configHash } = await encryptConfig(integrationId, config as Record<string, string>);

  return NextResponse.json({ success: true, configHash });
}
