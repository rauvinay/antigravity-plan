/**
 * WebServicers — /dashboard/invoices
 * List of the authenticated user's invoices with real data from MySQL.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#4 Invoices).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function InvoicesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/invoices");
  }

  const invoices = await prisma.invoice.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      order: { select: { orderNumber: true, status: true } },
      payments: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  return (
    <DashboardShell pageTitle="Invoices" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Invoices</h1>
            <p className="text-[var(--ws-text-secondary)]">
              View and manage your invoices.
            </p>
          </div>
        </div>

        {(invoices.length ?? 0) > 0 ? (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <th className="text-left px-6 py-3">Invoice #</th>
                  <th className="text-left px-6 py-3">Order</th>
                  <th className="text-right px-6 py-3">Total</th>
                  <th className="text-right px-6 py-3">Status</th>
                  <th className="text-right px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="text-[var(--ws-foreground)]">
                    <td className="px-6 py-3 font-mono-label">
                      <Link href={`/dashboard/billing/${inv.id}`} className="hover:underline">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-3 text-left">
                      {inv.order?.orderNumber || "—"}
                    </td>
                    <td className="px-6 py-3 text-right font-bold">
                      {inv.currencyCode} {inv.total.toString()}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        inv.status === "PAID"
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-right text-[var(--ws-text-muted)]">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-12 text-center">
            <p className="text-[var(--ws-text-muted)] mb-6">No invoices yet.</p>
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
