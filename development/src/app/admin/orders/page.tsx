/**
 * WebServicers — /admin/orders
 * Order management — view all orders with status and payment.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getOrders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/orders`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function OrdersSidebar() {
  return null;
}

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/orders");
  }

  const data = await getOrders();

  return (
    <AdminShell
      sidebar={<OrdersSidebar />}
      topbar={<AdminTopbar pageTitle="Orders" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Orders</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Order management — status, payment, items, customers.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Order Number</th>
                <th className="text-left py-3">User</th>
                <th className="text-center py-3">Status</th>
                <th className="text-center py-3">Payment</th>
                <th className="text-right py-3">Total</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.orders ?? []).map((o: { id: string; orderNumber: string; user: { email: string; name: string | null }; status: string; paymentStatus: string; total: number; currencyCode: string; createdAt: string }) => (
                <tr key={o.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{o.orderNumber}</td>
                  <td className="py-3 font-mono-label">{o.user.email}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${o.status === "COMPLETED" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : o.status === "PENDING" ? "bg-[var(--ws-brand-lilac-deep)]/10 text-[var(--ws-brand-lilac-deep)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${o.paymentStatus === "PAID" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${o.total?.toFixed(2) ?? "0.00"} {o.currencyCode}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.orders ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No orders yet.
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
