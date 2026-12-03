/**
 * WebServicers — /admin/analytics
 * Live MRR/ARR/cohorts charts data for admin analytics page.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getAnalyticsData() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/analytics`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function AnalyticsSidebar() {
  return null;
}

export default async function AnalyticsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/analytics");
  }

  const data = await getAnalyticsData();

  return (
    <AdminShell
      sidebar={<AnalyticsSidebar />}
      topbar={<AdminTopbar pageTitle="Analytics" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Analytics</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Live MRR/ARR/cohorts charts and top products by revenue.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Monthly Revenue</h2>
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
                  {(data?.monthly ?? []).map((m: { month: string; mrr: number; newCustomers: number }) => (
                    <tr key={m.month} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label">{m.month}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">${m.mrr.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">{m.newCustomers}</td>
                    </tr>
                  ))}
                  {(data?.monthly ?? []).length === 0 && (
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
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Top Products by Revenue</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                    <th className="text-left py-3">Product</th>
                    <th className="text-right py-3">Revenue</th>
                    <th className="text-right py-3">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ws-border-container)]">
                  {(data?.topProducts ?? []).map((p: { name: string; revenue: number; count: number }) => (
                    <tr key={p.name} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label">{p.name}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">${p.revenue.toFixed(2)}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">{p.count}</td>
                    </tr>
                  ))}
                  {(data?.topProducts ?? []).length === 0 && (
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
      </div>
    </AdminShell>
  );
}
