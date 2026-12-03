"use client";

/**
 * WebServicers — /dashboard/smm/new-order
 * Create a new SMM order with integer quantity validation + atomic wallet debit.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 New Order).
 */

import * as React from "react";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface SmmService {
  id: string;
  externalId: string;
  name: string;
  category: string;
  type: string;
  min: number;
  max: number | null;
  priceUsd: number;
  provider: string;
  providerId: string;
}

interface NewOrderPageProps {
  services: SmmService[];
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    walletBalance: number;
    currencyCode: string;
  };
}

export default function NewOrderPage({ services, user }: NewOrderPageProps) {
  const [selectedService, setSelectedService] = React.useState<SmmService | null>(null);
  const [quantity, setQuantity] = React.useState("");
  const [link, setLink] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setError(null);
    setSuccess(null);

    if (!selectedService) {
      setError("Please select a service.");
      setProcessing(false);
      return;
    }

    const qty = parseInt(quantity, 10);
    if (!Number.isInteger(qty) || qty < 1) {
      setError("Please enter a valid integer quantity.");
      setProcessing(false);
      return;
    }

    if (qty < selectedService.min) {
      setError(`Quantity must be at least ${selectedService.min}.`);
      setProcessing(false);
      return;
    }

    if (selectedService.max && qty > selectedService.max) {
      setError(`Quantity cannot exceed ${selectedService.max}.`);
      setProcessing(false);
      return;
    }

    if (!link.trim()) {
      setError("Target URL/link is required.");
      setProcessing(false);
      return;
    }

    try {
      const res = await fetch("/api/smm/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService.id,
          link: link.trim(),
          quantity: qty,
          providerId: selectedService.providerId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create order.");
        setProcessing(false);
        return;
      }

      setSuccess(
        `Order ${data.order.orderNumber} created successfully. ${data.order.chargeUsd} ${user.currencyCode} debited from wallet.`
      );
      setQuantity("");
      setLink("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setProcessing(false);
    }
  };

  const topbarUser = user;

  return (
    <DashboardShell pageTitle="New SMM Order" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">New SMM Order</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Place a social media marketing order. Funds are debited from your wallet atomically.
            </p>
          </div>
          <Link
            href="/dashboard/smm/services"
            className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
          >
            &larr; Browse Services
          </Link>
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

        <div className="max-w-2xl grid md:grid-cols-2 gap-6">
          {/* Service Selection */}
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="text-xl font-bold mb-4">Select Service</h2>
            <div className="space-y-3">
              {services.map((svc) => (
                <button
                  key={svc.id}
                  onClick={() => setSelectedService(svc)}
                  className={`w-full flex items-center justify-between p-3 rounded-[var(--radius-control)] border text-left transition-colors ${
                    selectedService?.id === svc.id
                      ? "bg-[var(--ws-brand-lilac-deep)]/10 border-[var(--ws-brand-lilac-deep)] text-[var(--ws-brand-lilac-deep)]"
                      : "border-[var(--ws-border-container)] hover:bg-[var(--secondary)]/50 text-[var(--ws-foreground)]"
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-base">{svc.name}</h3>
                    <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">
                      {svc.externalId} &bull; {svc.provider}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[var(--ws-text-muted)]">
                      <span>Min: {svc.min}</span>
                      {svc.max && <span>| Max: {svc.max}</span>}
                    </div>
                  </div>
                  <span className="font-mono-label font-bold">
                    ${svc.priceUsd.toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Order Form */}
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
            <h2 className="text-xl font-bold mb-4">Order Details</h2>
            {!selectedService && (
              <p className="text-[var(--ws-text-muted)] text-sm text-center py-8">
                Select a service to begin.
              </p>
            )}
            {selectedService && (
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Service
                  </label>
                  <input
                    type="text"
                    value={selectedService.name}
                    readOnly
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--secondary)]/50 px-3 py-1 text-sm font-mono-label"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Price per unit
                  </label>
                  <input
                    type="text"
                    value={`${user.currencyCode} ${selectedService.priceUsd.toFixed(2)}`}
                    readOnly
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--secondary)]/50 px-3 py-1 text-sm font-mono-label"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Target URL / Link
                  </label>
                  <input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    type="url"
                    placeholder="https://example.com/post"
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Quantity
                  </label>
                  <input
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ""))}
                    type="number"
                    min={selectedService.min.toString()}
                    max={selectedService.max ?? undefined}
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                    required
                  />
                  <p className="text-xs text-[var(--ws-text-muted)] font-mono-label">
                    Range: {selectedService.min}{selectedService.max ? ` - ${selectedService.max}` : "+"}
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Total Charge
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={
                      quantity && selectedService
                        ? `${user.currencyCode} ${(parseInt(quantity, 10) || 0) * selectedService.priceUsd}`
                        : `$0.00`
                    }
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--secondary)]/50 px-3 py-1 text-sm font-mono-label font-bold"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                    Wallet Balance
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={`${user.currencyCode} ${user.walletBalance.toFixed(2)}`}
                    className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--secondary)]/50 px-3 py-1 text-sm font-mono-label"
                  />
                </div>
                <button
                  type="submit"
                  disabled={processing || !quantity || !link.trim()}
                  className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
                >
                  {processing ? "Placing Order..." : "Place Order"}
                </button>
              </form>
            )}
          </div>
        </div>

        <Link
          href="/dashboard/smm/orders"
          className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
        >
          View All Orders &rarr;
        </Link>
      </div>
    </DashboardShell>
  );
}
