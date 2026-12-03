/**
 * WebServicers — /dashboard/orders
 * List of the authenticated user's orders with real data from MySQL.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#3 Orders).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/orders");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/orders`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    total: number;
    currencyCode: string;
    createdAt: Date;
    items: Array<{ productName: string; packageName: string; quantity: number }>;
    invoice?: { id: string; invoiceNumber: string; status: string; total: number };
    cancelRequest?: { id: string; status: string; reason: string; createdAt: Date };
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
    <DashboardShell pageTitle="All Orders" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">All Orders</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Your order history and current status.
            </p>
          </div>
          <Link
            href="/dashboard/plans"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
          >
            Browse Plans
          </Link>
        </div>

        {(orders.length ?? 0) > 0 ? (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <th className="text-left px-6 py-3">Order #</th>
                  <th className="text-left px-6 py-3">Items</th>
                  <th className="text-right px-6 py-3">Total</th>
                  <th className="text-right px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Payment</th>
                  <th className="text-right px-6 py-3">Date</th>
                  <th className="text-right px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="text-[var(--ws-foreground)]">
                    <td className="px-6 py-3 font-mono-label">
                      <Link href={`/dashboard/orders/${order.id}`} className="hover:underline">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-3 text-left">
                      {order.items.map((item, i) => (
                        <div key={i} className="text-sm">
                          {item.productName} ({item.packageName}) × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td className="px-6 py-3 text-right font-bold">
                      {order.currencyCode} {order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]">
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-[var(--ws-text-muted)]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3 text-right">
                      {order.cancelRequest ? (
                        <span className="text-xs font-mono-label text-[var(--ws-text-secondary)]">
                          Cancel requested
                        </span>
                      ) : (
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
                        >
                          View details
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-12 text-center">
            <p className="text-[var(--ws-text-muted)] mb-6">No orders yet.</p>
            <Link
              href="/dashboard/plans"
              className="px-6 py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
            >
              Place your first order
            </Link>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
