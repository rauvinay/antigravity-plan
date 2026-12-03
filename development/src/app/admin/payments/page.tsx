/**
 * WebServicers — /admin/payments
 * Payment management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getPayments() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/payments`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function PaymentsSidebar() {
  return null;
}

export default async function PaymentsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/payments");
  }

  const data = await getPayments();

  return (
    <AdminShell
      sidebar={<PaymentsSidebar />}
      topbar={<AdminTopbar pageTitle="Payments" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Payments</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Payment management — gateway, status, orders.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Order</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Gateway</th>
                <th className="text-right py-3">Amount</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.payments ?? []).map((p: { id: string; order: { orderNumber: string; total: number }; status: string; gateway: string; createdAt: string }) => (
                <tr key={p.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{p.id}</td>
                  <td className="py-3 font-mono-label">{p.order.orderNumber}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${p.status === "PAID" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : p.status === "PENDING" ? "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px]">{p.gateway}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${p.order.total?.toFixed(2) ?? "0.00"}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.payments ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No payments yet.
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
