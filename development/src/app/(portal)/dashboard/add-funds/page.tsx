"use client";

/**
 * WebServicers — /dashboard/add-funds
 * Add funds to wallet balance via payment gateway.
 * No pre-payment wallet credit — funds credited only after payment confirmed
 * via webhook signature verification.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#5 Add Funds).
 */

import * as React from "react";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function AddFundsPage({
  user,
}: {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    walletBalance: number;
    currencyCode: string;
  };
}) {
  const [amount, setAmount] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setError(null);
    setSuccess(null);

    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setError("Please enter a valid amount.");
      setProcessing(false);
      return;
    }

    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amt,
          currencyCode: user.currencyCode,
          gatewaySlug: "wallet_balance",
        }),
      });

      const dataRes = await res.json();

      if (!res.ok) {
        setError(dataRes.error || "Failed to create checkout session");
        setProcessing(false);
        return;
      }

      if (dataRes.status === "PAID") {
        setSuccess(`$${amt.toFixed(2)} added to your wallet successfully.`);
      } else {
        setSuccess(
          dataRes.redirectUrl
            ? `Redirecting to payment...`
            : "Payment session created. Please complete payment."
        );
        if (dataRes.redirectUrl) {
          window.location.href = dataRes.redirectUrl;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardShell pageTitle="Add Funds" user={user}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Add Funds</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Add funds to your wallet balance. Current balance:
            <span className="font-bold ml-1">
              {user.currencyCode} {user.walletBalance.toFixed(2)}
            </span>
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-text-muted)]/30 bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)] text-sm font-mono-label">
            {error}
          </div>
        )}

        {success && (
          <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-brand-mint)]/30 bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)] text-sm font-mono-label">
            {success}
          </div>
        )}

        <div className="max-w-lg">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                Amount to add
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  {user.currencyCode}
                </span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>
              {error && amount && (
                <p className="text-[var(--ws-text-muted)] text-xs font-mono-label">
                  {error}
                </p>
              )}
            </div>

            <button
              disabled={processing}
              className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
            >
              {processing ? "Processing..." : "Proceed to Payment"}
            </button>
          </form>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <h3 className="font-bold text-base mb-3">How it works</h3>
          <ul className="space-y-3 text-sm text-[var(--ws-text-secondary)]">
            <li className="flex gap-2">
              <span className="text-[var(--ws-brand-mint)] font-bold">1.</span>
              Enter the amount you want to add to your wallet.
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--ws-brand-mint)] font-bold">2.</span>
              Complete payment via your selected gateway.
            </li>
            <li className="flex gap-2">
              <span className="text-[var(--ws-brand-mint)] font-bold">3.</span>
              Funds are credited to your wallet only after payment is confirmed
              via secure webhook signature verification.
            </li>
          </ul>
        </div>

        <Link
          href="/dashboard"
          className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
        >
          &larr; Back to Dashboard
        </Link>
      </div>
    </DashboardShell>
  );
}
