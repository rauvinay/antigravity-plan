/**
 * WebServicers — /dashboard/orders/[id]
 * Order detail with ProductRequirement intake and OrderConversation messages.
 * Real 404 for unknown or unowned orders.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#3 Orders & Order Detail).
 */

import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function OrderDetailPage({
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
    redirect("/login?redirect=/dashboard/orders");
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true } },
          package: { select: { id: true, name: true, billingCycle: true } },
        },
      },
      requirements: { orderBy: { createdAt: "asc" } },
      conversations: {
        orderBy: { createdAt: "asc" },
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
      },
      invoice: { select: { id: true, invoiceNumber: true, status: true, total: true, paidAt: true } },
      cancelRequest: { select: { id: true, status: true, reason: true, createdAt: true } },
    },
  });

  if (!order) {
    notFound();
  }

  // Ownership check: user can only view their own orders
  if (order.userId !== user.id) {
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
    <DashboardShell pageTitle={`Order ${order.orderNumber}`} user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/dashboard/orders"
              className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline mb-2 inline-block"
            >
              &larr; Back to All Orders
            </Link>
            <h1 className="text-3xl font-bold mb-1">Order {order.orderNumber}</h1>
            <p className="text-[var(--ws-text-secondary)]">
              {new Date(order.createdAt).toLocaleDateString()} &bull; {order.currencyCode}
            </p>
          </div>
          <div className="flex gap-2">
            <span className="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)] uppercase">
              {order.status}
            </span>
            <span className="text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)] uppercase">
              {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Order Summary */}
        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Subtotal</p>
            <p className="text-2xl font-bold mt-2">{order.currencyCode} {order.subtotal.toString()}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Tax</p>
            <p className="text-2xl font-bold mt-2">{order.currencyCode} {order.tax.toString()}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Discount</p>
            <p className="text-2xl font-bold mt-2">-{order.currencyCode} {order.discount.toString()}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Total</p>
            <p className="text-2xl font-bold mt-2 text-[var(--ws-brand-mint)]">{order.currencyCode} {order.total.toString()}</p>
          </div>
        </div>

        {/* Order Items */}
        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
          <div className="p-6 border-b border-[var(--ws-border-container)]">
            <h2 className="text-xl font-bold mb-2">Order Items</h2>
          </div>
          <div className="divide-y divide-[var(--ws-border-container)]">
            {order.items.map((item) => (
              <div key={item.id} className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-base">{item.productName}</h3>
                    <p className="text-sm text-[var(--ws-text-secondary)]">
                      {item.packageName} &bull; {item.billingCycle}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold">{order.currencyCode} {item.lineTotal.toString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  <span>Unit: {order.currencyCode} {item.unitPrice.toString()}</span>
                  <span>Qty: {item.quantity}</span>
                  {item.addonNames && Array.isArray(item.addonNames) && item.addonNames.length > 0 && (
                    <span>Addons: {String(item.addonNames.join(", "))}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Requirements */}
        {(order.requirements.length ?? 0) > 0 && (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <div className="p-6 border-b border-[var(--ws-border-container)]">
              <h2 className="text-xl font-bold mb-2">Project Requirements</h2>
            </div>
            <div className="p-6">
              {order.requirements.map((req) => (
                <div key={req.id} className="mb-4">
                  <p className="text-sm font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                    {req.label}
                  </p>
                  <p className="text-sm text-[var(--ws-foreground)]">{req.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invoice */}
        {order.invoice && (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
            <div className="p-6 border-b border-[var(--ws-border-container)]">
              <h2 className="text-xl font-bold mb-2">Invoice {order.invoice.invoiceNumber}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-[var(--ws-text-secondary)]">Status</span>
                <span className="text-sm font-mono-label">{order.invoice.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[var(--ws-text-secondary)]">Total</span>
                <span className="text-sm font-bold">{order.currencyCode} {order.invoice.total.toString()}</span>
              </div>
              {order.invoice.paidAt && (
                <div className="flex justify-between">
                  <span className="text-sm text-[var(--ws-text-secondary)]">Paid at</span>
                  <span className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    {new Date(order.invoice.paidAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Cancellation Request */}
        {order.cancelRequest && (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h3 className="font-bold text-base mb-3">Cancellation Request</h3>
            <p className="text-sm text-[var(--ws-text-secondary)] mb-2">{order.cancelRequest.reason}</p>
            <div className="flex gap-2 text-xs font-mono-label text-[var(--ws-text-secondary)]">
              <span>Status: {order.cancelRequest.status}</span>
              <span>Requested: {new Date(order.cancelRequest.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        )}

        {/* Order Conversation */}
        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
          <div className="p-6 border-b border-[var(--ws-border-container)]">
            <h2 className="text-xl font-bold mb-2">Order Conversation</h2>
          </div>
          <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
            {order.conversations.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.sender === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div className={`max-w-[80%] p-3 rounded-lg ${
                  msg.sender === "user"
                    ? "bg-[var(--ws-brand-lilac-deep)] text-white ml-auto"
                    : "bg-[var(--ws-background)] text-[var(--ws-foreground)] mr-auto"
                }`}>
                  <p className="text-sm">{msg.message}</p>
                  <p className="text-[10px] text-[var(--ws-text-secondary)] mt-1">
                    {msg.sender === "user" ? "You" : msg.user?.name || "Support"} &bull;
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
