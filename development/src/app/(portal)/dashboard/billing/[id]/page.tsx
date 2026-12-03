/**
 * WebServicers — /dashboard/billing/[id]
 * Invoice detail with payment status and gateway info.
 * Real 404 for unknown or unowned invoices.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#4 Invoices).
 */

import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function BillingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/billing");
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      order: { select: { id: true, orderNumber: true, status: true, createdAt: true } },
      payments: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!invoice) {
    notFound();
  }

  if (invoice.userId !== user.id) {
    notFound();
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
    <DashboardShell pageTitle={`Invoice ${invoice.invoiceNumber}`} user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard/invoices"
            className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline mb-2 inline-block"
          >
            &larr; Back to Invoices
          </Link>
          <div>
            <h1 className="text-3xl font-bold mb-1">Invoice {invoice.invoiceNumber}</h1>
            <p className="text-[var(--ws-text-secondary)]">
              {new Date(invoice.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Invoice summary cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Subtotal</p>
            <p className="text-2xl font-bold mt-2">{invoice.currencyCode} {invoice.subtotal.toString()}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Tax</p>
            <p className="text-2xl font-bold mt-2">{invoice.currencyCode} {invoice.tax.toString()}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-brand-mint)]">{invoice.currencyCode} {invoice.total.toString()}</p>
          </div>
        </div>

        {/* Invoice status & details */}
        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="text-xl font-bold mb-4">Invoice Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-[var(--ws-text-secondary)]">Status</span>
              <span className={`text-sm font-mono-label ${
                invoice.status === "PAID"
                  ? "text-[var(--ws-brand-mint)]"
                  : "text-[var(--ws-text-secondary)]"
              }`}>
                {invoice.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[var(--ws-text-secondary)]">Order</span>
              <span className="text-sm font-mono-label">
                {invoice.order?.orderNumber || "N/A"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[var(--ws-text-secondary)]">Currency</span>
              <span className="text-sm font-mono-label">{invoice.currencyCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-[var(--ws-text-secondary)]">Due date</span>
              <span className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                {invoice.dueAt ? new Date(invoice.dueAt).toLocaleDateString() : "—"}
              </span>
            </div>
            {invoice.paidAt && (
              <div className="flex justify-between">
                <span className="text-sm text-[var(--ws-text-secondary)]">Paid at</span>
                <span className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  {new Date(invoice.paidAt).toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Payments */}
        {(invoice.payments.length ?? 0) > 0 && (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <div className="p-6 border-b border-[var(--ws-border-container)]">
              <h2 className="text-xl font-bold mb-2">Payments</h2>
            </div>
            <div className="divide-y divide-[var(--ws-border-container)]">
              {invoice.payments.map((payment) => (
                <div key={payment.id} className="p-6 flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-base">{payment.status}</h3>
                    <p className="text-sm text-[var(--ws-text-secondary)]">
                      {payment.gatewayId} &bull; {new Date(payment.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold">
                      {payment.currencyCode} {payment.amount.toString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order link */}
        {invoice.order && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-xl font-bold mb-3">Related Order</h2>
            <Link
              href={`/dashboard/orders/${invoice.order.id}`}
              className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
            >
              View order {invoice.order.orderNumber} &rarr;
            </Link>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
