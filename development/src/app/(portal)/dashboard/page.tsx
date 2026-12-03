/**
 * WebServicers — /dashboard
 * Dashboard overview with real KPIs from MySQL.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#1 Overview).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface OverviewData {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    status: string;
    walletBalance: number;
    currencyCode: string;
    totpEnabled: boolean;
    emailVerified: Date | null;
  };
  kpis: {
    activeServices: number;
    pendingOrders: number;
    completedOrders: number;
    unreadNotifications: number;
    walletBalance: number;
  };
  recentOrders: Array<{
    id: string;
    status: string;
    totalCents: number;
    createdAt: Date;
    items: Array<{ productName: string; quantity: number }>;
  }>;
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/user/overview`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let data: OverviewData | null = null;
  if (res.ok) {
    data = await res.json();
  }

  const topbarUser = data ? {
    id: data.user.id,
    name: data.user.name,
    email: data.user.email,
    role: data.user.role,
    walletBalance: data.user.walletBalance,
    currencyCode: data.user.currencyCode,
  } : undefined;

  return (
    <DashboardShell pageTitle="Overview" user={topbarUser}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Welcome back, {data?.user?.name ?? "there"}. Here&apos;s what&apos;s happening with your account.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Active Services</p>
            <p className="text-2xl font-bold mt-2">{data?.kpis.activeServices ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Pending Orders</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-brand-mint)]">{data?.kpis.pendingOrders ?? 0}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Wallet Balance</p>
            <p className="text-2xl font-bold mt-2">
              {data?.user?.currencyCode ?? "USD"} {data?.kpis.walletBalance ?? 0}
            </p>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recent Orders</h2>
            <Link
              href="/dashboard/orders"
              className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
            >
              View all &rarr;
            </Link>
          </div>
          {(data?.recentOrders?.length ?? 0) > 0 && data ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-2">
                  <th className="text-left">Order</th>
                  <th className="text-right">Items</th>
                  <th className="text-right">Status</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ws-border-container)]">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label">{order.id}</td>
                    <td className="py-3 text-right">{order.items.length}</td>
                    <td className="py-3 text-right">
                      <span className="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">{data.user.currencyCode} {((order.totalCents ?? 0) / 100).toFixed(2)}</td>
                    <td className="py-3 text-right text-[var(--ws-text-muted)]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-[var(--ws-text-muted)] text-center py-8">No recent orders.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
