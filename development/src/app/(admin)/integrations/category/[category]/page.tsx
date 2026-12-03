import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import Link from "next/link";
import { IntegrationIcon, IntegrationSlug } from "@/components/icons/IntegrationIcon";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";

const CATEGORY_CONFIG: Record<string, { label: string; slugs: string[] }> = {
  payment: {
    label: "Payment Gateways",
    slugs: ["stripe", "paypal", "razorpay", "payu", "cashfree", "coinpayments", "bank_manual"],
  },
  seo: {
    label: "SEO Data Providers",
    slugs: ["dataforseo", "seranking", "semrush", "ahrefs", "serper", "mangools"],
  },
  ai: {
    label: "AI / LLM Providers",
    slugs: ["openai", "anthropic", "gemini", "openrouter", "grok", "mistral"],
  },
  oauth: {
    label: "OAuth & SSO",
    slugs: ["google", "microsoft", "github"],
  },
  smtp: {
    label: "Email / SMTP",
    slugs: ["smtp", "sendgrid", "mailgun", "ses", "mailchimp"],
  },
  sms: {
    label: "SMS / OTP",
    slugs: ["twilio", "vonage"],
  },
  storage: {
    label: "Cloud Storage",
    slugs: ["local", "r2", "s3", "ftp"],
  },
  captcha: {
    label: "Captcha / Bot Shield",
    slugs: ["turnstile", "recaptcha", "hcaptcha"],
  },
  analytics: {
    label: "Analytics & Search",
    slugs: ["gsc", "ga4"],
  },
  release: {
    label: "Release & Updater",
    slugs: ["github"],
  },
  translation: {
    label: "Translation",
    slugs: ["google_translate", "deepl", "azure_translator"],
  },
};

// SMM providers are exempted from Central Integration Hub per doc 00 Section 2 Mandate #3
const SMM_PROVIDER_SLUGS = new Set(["perfectpanel"]);

export default async function CategoryIntegrationsPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    // redirect handled by (admin)/layout, but guard here too
    return null;
  }

  const config = CATEGORY_CONFIG[category];
  if (!config) {
    return null;
  }

  // Fetch integrations from DB for this category's provider slugs
  const integrations = await prisma.integration.findMany({
    where: {
      slug: { in: config.slugs.filter((s) => !SMM_PROVIDER_SLUGS.has(s)) },
    },
    orderBy: { slug: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      isEnabled: true,
      configEnc: true,
    },
  });

  const integrationMap = new Map(integrations.map((i) => [i.slug, i]));

  return (
    <AdminShell
      sidebar={null}
      topbar={<AdminTopbar pageTitle={`${config.label} Integrations`} />}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">{config.label}</h1>
            <p className="font-mono-label text-[var(--ws-text-secondary)] mt-1">
              Encrypted credential vault — manage provider API keys and secrets.
            </p>
          </div>
          <Link
            href="/admin/integrations"
            className="px-4 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
          >
            ← Back to Hub
          </Link>
        </div>

        {/* Active / All Modules tabs */}
        <div className="flex gap-1 mb-8">
          <button className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-l-[var(--radius-control)]">
            Active
          </button>
          <button className="px-4 py-2 border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] rounded-r-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors">
            All Modules
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {config.slugs.map((slug) => {
            if (SMM_PROVIDER_SLUGS.has(slug)) return null;
            const integration = integrationMap.get(slug);
            const isActive = !!integration?.isEnabled;
            return (
              <div
                key={slug}
                className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-4 flex flex-col"
              >
                <div className="flex items-center gap-3 mb-3">
                  <IntegrationIcon slug={slug as IntegrationSlug} size={16} />
                  <span className="font-semibold text-[var(--ws-foreground)]">
                    {slug.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                  {isActive ? (
                    <span className="ml-auto px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]">
                      Active
                    </span>
                  ) : (
                    <span className="ml-auto px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]">
                      Inactive
                    </span>
                  )}
                </div>
                <div className="mb-4">
                  <p className="text-xs text-[var(--ws-text-secondary)] mb-2">
                    Category: {config.label}
                  </p>
                  {integration ? (
                    <>
                      <div className="text-[10px] font-mono-label text-[var(--ws-text-secondary)] mb-2">
                        Configured: {integration.isEnabled ? "Yes" : "No"}
                      </div>
                      <Link
                        href={`/admin/integrations/${integration.id}`}
                        className="w-full py-2 px-3 rounded-[var(--radius-control)] border border-[var(--ws-brand-lilac-deep)] text-xs font-mono-label text-[var(--ws-brand-lilac-deep)] text-center hover:bg-[var(--ws-brand-lilac-deep)]/10 transition-colors"
                      >
                        Configure
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        className="w-full py-2 px-3 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] text-center hover:bg-[var(--secondary)] transition-colors"
                        disabled
                      >
                        Not Configured
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
