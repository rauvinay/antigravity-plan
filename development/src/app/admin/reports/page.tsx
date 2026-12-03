/**
 * WebServicers — /admin/reports
 * CSV/PDF report generator for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getReports(type: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/reports?type=${encodeURIComponent(type)}&format=json`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function ReportsSidebar() {
  return null;
}

export default async function ReportsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/reports");
  }

  const reportTypes = [
    { value: "orders", label: "Orders Report" },
    { value: "customers", label: "Customers Report" },
    { value: "incidents", label: "Incidents Report" },
  ];

  const [ordersData] = await Promise.all([getReports("orders")]);

  return (
    <AdminShell
      sidebar={<ReportsSidebar />}
      topbar={<AdminTopbar pageTitle="Reports" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Reports</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Generate and export CSV/PDF reports for orders, customers, and incidents.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Generate Report</h2>
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget as HTMLFormElement;
              const formData = new FormData(form);
              const type = formData.get("type") as string;
              const format = formData.get("format") as string;
              const url = new URL(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/reports?type=${encodeURIComponent(type)}&format=${format}`);
              window.location.href = url.toString();
            }}>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Report Type</label>
                <select name="type" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label">
                  {reportTypes.map((rt) => (
                    <option key={rt.value} value={rt.value}>{rt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Format</label>
                <select name="format" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label">
                  <option value="csv">CSV</option>
                  <option value="json">JSON</option>
                </select>
              </div>
              <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
                Generate
              </button>
            </form>
          </div>
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="font-semibold mb-4">Orders Report Preview</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                    <th className="text-left py-3">Order Number</th>
                    <th className="text-left py-3">User</th>
                    <th className="text-left py-3">Status</th>
                    <th className="text-right py-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ws-border-container)]">
                  {(ordersData?.data ?? []).map((row: { "Order Number": string; User: string; Status: string; Total: number }, i: number) => (
                    <tr key={i} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label text-[10px]">{row["Order Number"]}</td>
                      <td className="py-3 font-mono-label text-[10px]">{row.User}</td>
                      <td className="py-3 font-mono-label text-[10px]">{row.Status}</td>
                      <td className="py-3 text-right font-mono-label text-[10px]">${row.Total?.toFixed(2) ?? "0.00"}</td>
                    </tr>
                  ))}
                  {(ordersData?.data ?? []).length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-[var(--ws-text-muted)]">
                        No data yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-[var(--ws-text-muted)] text-xs mt-3">
              Showing up to 500 records. Use &quot;Generate&quot; to export full CSV/JSON.
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
