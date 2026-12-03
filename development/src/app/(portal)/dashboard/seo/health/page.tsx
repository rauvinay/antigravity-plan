/**
 * WebServicers — /dashboard/seo/health
 * Overall SEO health score and critical issues.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface HealthProps {
  searchParams: { projectId?: string };
}

export default async function HealthPage({
  searchParams,
}: HealthProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/health");
  }

  let health = { score: 0, issues: 0, critical: 0, status: "unknown" };

  if (projectId) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/overview`,
      { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
    );
    if (res.ok) {
      const d = await res.json();
      health = {
        score: d.healthScore ?? 0,
        issues: d.totalIssues ?? 0,
        critical: d.criticalIssues ?? 0,
        status: d.status ?? "unknown",
      };
    }
  }

  return (
    <DashboardShell pageTitle="SEO Health" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">SEO Health</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Overall SEO health score and critical issues.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Health Score</p>
            <p className={`text-3xl font-bold mt-2 ${health.score >= 80 ? "text-[var(--ws-brand-mint)]" : health.score >= 50 ? "text-[var(--ws-brand-lilac-deep)]" : "text-[var(--ws-destructive)]"}`}>
              {health.score}
            </p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Issues</p>
            <p className="text-2xl font-bold mt-2">{health.issues}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Critical</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-destructive)]">{health.critical}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Status</p>
            <p className="text-2xl font-bold mt-2">{health.status}</p>
          </div>
        </div>

        {!projectId && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Select a Project</p>
            <p className="text-[var(--ws-text-muted)] text-sm mt-2">Use the project switcher to view health data.</p>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
