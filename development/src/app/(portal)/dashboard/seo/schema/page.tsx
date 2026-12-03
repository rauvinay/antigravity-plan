/**
 * WebServicers — /dashboard/seo/schema
 * Schema.org markup generator and validator.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface SchemaProps {
  searchParams: { type?: string };
}

export default async function SchemaPage({
  searchParams,
}: SchemaProps) {
  const { type } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/schema");
  }

  const schemaTypes = [
    { value: "Organization", label: "Organization" },
    { value: "LocalBusiness", label: "Local Business" },
    { value: "Product", label: "Product" },
    { value: "Article", label: "Article" },
    { value: "FAQPage", label: "FAQ Page" },
    { value: "WebPage", label: "Web Page" },
  ];

  return (
    <DashboardShell pageTitle="Schema" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Schema Markup</h1>
          <p className="text-[var(--ws-text-secondary)]">Generate Schema.org structured data.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <div className="space-y-4">
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Schema Type</label>
            <select
              defaultValue={type ?? "Organization"}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            >
              {schemaTypes.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-[var(--ws-text-muted)]">
              Copy the JSON-LD below into your page &lt;head&gt;.
            </p>
            <textarea
              defaultValue={`{
  "@context": "https://schema.org",
  "@type": "${type ?? "Organization"}",
  "name": "Your Business Name",
  "url": "https://example.com"
}`}
              rows={8}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-xs font-mono-label"
            />
            <button
              onClick={() => navigator.clipboard.writeText("Schema copied")}
              className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
            >
              Copy JSON-LD
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
