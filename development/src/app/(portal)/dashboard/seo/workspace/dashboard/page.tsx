/**
 * WebServicers — /dashboard/seo/workspace/dashboard
 * SEO Overview — aggregates KPIs from all SEO data.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface OverviewPageProps {
  searchParams: { projectId?: string };
}

export default async function OverviewPage({
  searchParams,
}: OverviewPageProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/dashboard");
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/overview`,
    { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
  );

  let data = null;
  if (res.ok) {
    data = await res.json();
  }

  return (
    <DashboardShell pageTitle="SEO Overview" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">SEO Overview</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Aggregated SEO KPIs across your projects.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Projects</p>
            <p className="text-2xl font-bold mt-2">{data?.projects ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Active</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-brand-mint)]">{data?.activeProjects ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Pages Audited</p>
            <p className="text-2xl font-bold mt-2">{data?.totalPages ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Keywords</p>
            <p className="text-2xl font-bold mt-2">{data?.totalKeywords ?? 0}</p>
          </div>
        </div>

        {!projectId ? (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Select a Project</p>
            <p className="text-[var(--ws-text-muted)] text-sm mt-2">Use the project switcher to view project-specific SEO data.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
              <p className="text-xs text-[var(--ws-text-muted)]">Project data loads here when a project is selected.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
