/**
 * WebServicers — /dashboard/seo/workspace/domain-overview
 * Domain-level SEO metrics via querySeoWaterfall.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface DomainOverviewProps {
  searchParams: { projectId?: string; domain?: string };
}

export default async function DomainOverviewPage({
  searchParams,
}: DomainOverviewProps) {
  const { projectId, domain } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/domain-overview");
  }

  let data = null;
  if (domain) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/domain?domain=${encodeURIComponent(domain)}`,
      { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="Domain Overview" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Domain Overview</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Domain-level SEO metrics from SEO data providers.
          </p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <div className="flex items-center justify-between mb-4">
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)]">Domain</label>
            <input
              type="text"
              defaultValue={domain ?? ""}
              placeholder="example.com"
              className="ml-2 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
          </div>
          {data ? (
            <>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)]/30 bg-[var(--ws-background)]">
                  <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Provider</p>
                  <p className="text-sm font-mono-label">{data.provider}</p>
                </div>
                <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)]/30 bg-[var(--ws-background)]">
                  <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Cached</p>
                  <p className="text-sm font-mono-label">{String(data.cached)}</p>
                </div>
              </div>
              <pre className="mt-4 p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
                {JSON.stringify(data.data, null, 2)}
              </pre>
            </>
          ) : (
            <p className="text-xs text-[var(--ws-text-muted)]">Enter a domain to fetch SEO metrics.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
