/**
 * WebServicers — /admin/smm/orders
 * Admin SMM Orders Queue with retry/sync/refund actions.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function AdminSmmOrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/smm/orders");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/smm/orders`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let orders: Array<{
    id: string;
    orderNumber: string;
    externalOrderId: string | null;
    userEmail: string;
    userName: string | null;
    serviceName: string;
    providerName: string;
    link: string;
    quantity: number;
    status: string;
    chargeUsd: string;
    balanceRefunded: string;
    createdAt: Date;
  }> = [];

  if (res.ok) {
    const data = await res.json();
    orders = data.orders || [];
  }

  return (
    <AdminShell topbar={<AdminTopbar pageTitle="SMM Orders Queue" />}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">SMM Orders Queue</h1>
            <p className="text-[var(--ws-text-secondary)] mt-1">
              Manage all SMM orders across providers. Retry dispatch, sync status, and issue refunds.
            </p>
          </div>
          <Link
            href="/admin/smm/import"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
          >
            Import Services &rarr;
          </Link>
        </div>

        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <th className="text-left px-6 py-3">Order #</th>
                  <th className="text-left px-6 py-3">Customer</th>
                  <th className="text-left px-6 py-3">Service</th>
                  <th className="text-left px-6 py-3">Provider</th>
                  <th className="text-right px-6 py-3">Qty</th>
                  <th className="text-right px-6 py-3">Charge</th>
                  <th className="text-right px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Refunded</th>
                  <th className="text-right px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="text-[var(--ws-foreground)]">
                    <td className="px-6 py-3 font-mono-label">{order.orderNumber}</td>
                    <td className="px-6 py-3 text-left">
                      <div>{order.userEmail}</div>
                      {order.userName && <span className="text-xs text-[var(--ws-text-muted)] font-mono-label">{order.userName}</span>}
                    </td>
                    <td className="px-6 py-3 text-left">{order.serviceName}</td>
                    <td className="px-6 py-3 text-left font-mono-label text-xs">{order.providerName}</td>
                    <td className="px-6 py-3 text-right">{order.quantity}</td>
                    <td className="px-6 py-3 text-right font-bold">{order.chargeUsd}</td>
                    <td className="px-6 py-3 text-right">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        order.status === "COMPLETED"
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : order.status === "CANCELLED" || order.status === "REFUNDED"
                            ? "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                            : order.status === "IN_PROGRESS"
                              ? "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                              : "bg-[var(--ws-brand-lilac-deep)]/10 text-[var(--ws-brand-lilac-deep)]"
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        Number(order.balanceRefunded) > 0
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                      }`}>
                        {order.balanceRefunded}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-[var(--ws-text-muted)]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orders.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-[var(--ws-text-muted)]">No SMM orders yet.</p>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
