/**
 * WebServicers — /dashboard/seo/workspace/reports
 * SEO reports per project.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface ReportsProps {
  searchParams: { projectId?: string };
}

export default async function ReportsPage({
  searchParams,
}: ReportsProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/reports");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  let reports: Array<{
    id: string;
    title: string;
    type: string;
    createdAt: string;
    data?: unknown;
  }> = [];

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/reports?projectId=${encodeURIComponent(projectId)}`,
    { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
  );

  if (res.ok) {
    const d = await res.json();
    reports = d.reports ?? [];
  }

  return (
    <DashboardShell pageTitle="Reports" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Reports</h1>
            <p className="text-[var(--ws-text-secondary)]">
              SEO reports for your projects.
            </p>
          </div>
          <button
            onClick={() => {
              fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/reports`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Cookie: `ws_session=${token}`,
                },
                body: JSON.stringify({ projectId, title: "SEO Report", type: "overview" }),
              }).then(() => window.location.reload());
            }}
            className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
          >
            New Report
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Title</th>
                <th className="text-left py-3">Type</th>
                <th className="text-right py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {reports.map((r) => (
                <tr key={r.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label">{r.title}</td>
                  <td className="py-3 font-mono-label text-[10px]">{r.type}</td>
                  <td className="py-3 text-right font-mono-label text-[10px] text-[var(--ws-text-muted)]">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No reports yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
