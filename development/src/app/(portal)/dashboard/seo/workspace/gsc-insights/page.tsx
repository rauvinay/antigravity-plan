/**
 * WebServicers — /dashboard/seo/workspace/gsc-insights
 * Google Search Console insights via connected GSC/GA4 integration.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface GscInsightsProps {
  searchParams: { projectId?: string };
}

export default async function GscInsightsPage({
  searchParams,
}: GscInsightsProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/gsc-insights");
  }

  let data = null;
  if (projectId) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/gsc?projectId=${encodeURIComponent(projectId)}`,
      { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="GSC Insights" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">GSC Insights</h1>
          <p className="text-[var(--ws-text-secondary)]">Google Search Console data via connected integration.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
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
            <p className="text-xs text-[var(--ws-text-muted)]">Connect GSC in Project Settings &gt; Integrations to view data.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
