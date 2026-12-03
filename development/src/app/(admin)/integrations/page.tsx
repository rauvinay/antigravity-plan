import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import Link from "next/link";
import { IntegrationIcon } from "@/components/icons/IntegrationIcon";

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
] as const;

export default async function IntegrationsPage() {
  return (
    <AdminShell
      sidebar={<IntegrationsSidebar />}
      topbar={<AdminTopbar pageTitle="Integrations Hub" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">A. Integrations Hub</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Centralized encrypted credential vault. All third-party API keys and
          secrets live here exclusively.
        </p>

        <div className="grid gap-4">
          {INTEGRATION_CATEGORIES.map((cat) => (
            <div key={cat.slug} className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
              <h2 className="font-semibold mb-3">{cat.label}</h2>
              <div className="flex flex-wrap gap-2">
                {cat.providers.map((provider) => (
                  <Link
                    key={provider}
                    href={`/admin/integrations/${provider}`}
                    className="flex items-center gap-2 px-3 py-2 rounded-md border border-[var(--border)] bg-[var(--secondary)] text-xs font-mono-label text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-[var(--primary-text)] transition-colors"
                  >
                    <IntegrationIcon slug={provider} size={14} />
                    {provider.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}

function IntegrationsSidebar() {
  return null; // Sidebar rendered by AdminShell layout
}
