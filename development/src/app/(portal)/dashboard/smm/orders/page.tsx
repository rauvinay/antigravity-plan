/**
 * WebServicers — /dashboard/smm/orders
 * User's SMM orders with live status sync via /api/smm/orders/sync.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 Orders).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function SmmOrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/smm/orders");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/smm/orders`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let orders: Array<{
    id: string;
    orderNumber: string;
    externalOrderId: string | null;
    serviceName: string;
    link: string;
    quantity: number;
    status: string;
    chargeUsd: string;
    currencyCode: string;
    createdAt: Date;
  }> = [];

  if (res.ok) {
    const data = await res.json();
    orders = data.orders || [];
  }

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  return (
    <DashboardShell pageTitle="SMM Orders" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">SMM Orders</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Track your social media marketing order status and history.
            </p>
          </div>
          <button
            onClick={async () => {
              await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/smm/orders/sync`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Cookie: `ws_session=${token}`,
                },
                body: JSON.stringify({}),
              });
              window.location.reload();
            }}
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
          >
            Refresh Status
          </button>
          <Link
            href="/dashboard/smm/new-order"
            className="ml-2 px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold font-mono-label text-sm hover:bg-[#66d9b8] transition-colors"
          >
            New Order
          </Link>
        </div>

        {(orders.length ?? 0) > 0 ? (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <th className="text-left px-6 py-3">Order #</th>
                  <th className="text-left px-6 py-3">Service</th>
                  <th className="text-left px-6 py-3">Target</th>
                  <th className="text-right px-6 py-3">Qty</th>
                  <th className="text-right px-6 py-3">Charge</th>
                  <th className="text-right px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="text-[var(--ws-foreground)]">
                    <td className="px-6 py-3 font-mono-label">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3 text-left">{order.serviceName}</td>
                    <td className="px-6 py-3 text-left">
                      <span className="text-sm font-mono-label text-[var(--ws-text-secondary)] truncate max-w-xs">
                        {order.link}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">{order.quantity}</td>
                    <td className="px-6 py-3 text-right font-bold">
                      {order.currencyCode} {order.chargeUsd}
                    </td>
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
                    <td className="px-6 py-3 text-right text-[var(--ws-text-muted)]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-12 text-center">
            <p className="text-[var(--ws-text-muted)] mb-6">No SMM orders yet.</p>
            <Link
              href="/dashboard/smm/new-order"
              className="px-6 py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
            >
              Place your first SMM order
            </Link>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
