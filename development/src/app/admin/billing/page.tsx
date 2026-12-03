/**
 * WebServicers — /admin/billing
 * Billing — invoices, payments, wallet balances.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getBilling() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/billing`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function BillingSidebar() {
  return null;
}

export default async function BillingPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/billing");
  }

  const data = await getBilling();

  return (
    <AdminShell
      sidebar={<BillingSidebar />}
      topbar={<AdminTopbar pageTitle="Billing" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Billing</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Invoices, payments, and wallet balances.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Outstanding</p>
            <p className="text-2xl font-bold mt-2">${(data?.totalOutstanding ?? 0).toFixed(2)}</p>
          </div>
          <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total Invoices</p>
            <p className="text-2xl font-bold mt-2">{data?.invoices?.length ?? 0}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Invoice ID</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-center py-3">Status</th>
                <th className="text-right py-3">Total</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.invoices ?? []).map((inv: { id: string; user: { email: string; name: string | null }; status: string; total: number; currencyCode: string; createdAt: string }) => (
                <tr key={inv.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{inv.id}</td>
                  <td className="py-3 font-mono-label">{inv.user.email}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${inv.status === "PAID" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : inv.status === "UNPAID" ? "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${inv.total?.toFixed(2) ?? "0.00"} {inv.currencyCode}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(inv.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.invoices ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No invoices yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
