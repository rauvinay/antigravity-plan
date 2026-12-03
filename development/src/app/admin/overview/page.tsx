/**
 * WebServicers — /admin/overview
 * Admin dashboard overview — live MRR/ARR/cohorts KPIs and queue count.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getOverviewData() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/overview`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function OverviewSidebar() {
  return null;
}

export default async function OverviewPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/overview");
  }

  const data = await getOverviewData();

  return (
    <AdminShell
      sidebar={<OverviewSidebar />}
      topbar={<AdminTopbar pageTitle="Overview" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Admin Overview</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Live platform KPIs — MRR, ARR, customers, orders, queue depth, incidents.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">MRR</p>
            <p className={`text-3xl font-bold mt-2 ${data?.mrr ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-foreground)]"}`}>
              ${(data?.mrr ?? 0).toFixed(2)}
            </p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">ARR</p>
            <p className={`text-3xl font-bold mt-2 ${data?.arr ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-foreground)]"}`}>
              ${(data?.arr ?? 0).toFixed(2)}
            </p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Customers</p>
            <p className="text-3xl font-bold mt-2">{data?.totalCustomers ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Orders</p>
            <p className="text-3xl font-bold mt-2">{data?.totalOrders ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Queue Depth</p>
            <p className="text-3xl font-bold mt-2">{data?.queueDepth ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Active Incidents</p>
            <p className={`text-3xl font-bold mt-2 ${data?.activeIncidents ? "text-[var(--ws-destructive)]" : "text-[var(--ws-foreground)]"}`}>
              {data?.activeIncidents ?? 0}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="font-semibold mb-4">Monthly Trends</h2>
          <p className="text-[var(--ws-text-muted)] text-xs mb-4">
            MRR and new customers over the last 12 months.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                  <th className="text-left py-3">Month</th>
                  <th className="text-right py-3">MRR</th>
                  <th className="text-right py-3">New Customers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ws-border-container)]">
                {(data?.cohorts ?? []).map((c: { month: string; count: number }) => (
                  <tr key={c.month} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label">{c.month}</td>
                    <td className="py-3 text-right font-mono-label text-[10px]">${"0.00"}</td>
                    <td className="py-3 text-right font-mono-label text-[10px]">{c.count}</td>
                  </tr>
                ))}
                {(data?.cohorts ?? []).length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-[var(--ws-text-muted)]">
                      No data yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
