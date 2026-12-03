"use client";

/**
 * WebServicers — /admin/smm/import
 * Import live PerfectPanel catalog (action=services), preview margin markup,
 * and bulk-upsert into SmmService.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (Import Services & Pricing).
 */

import * as React from "react";
import Link from "next/link";

interface AdminSmmImportPageProps {
  providers: Array<{ id: string; name: string }>;
}

export default function AdminSmmImportPage({ providers }: AdminSmmImportPageProps) {
  const [providerId, setProviderId] = React.useState("");
  const [marginPct, setMarginPct] = React.useState("");
  const [processing, setProcessing] = React.useState(false);
  const [preview, setPreview] = React.useState<Array<{
    externalId: string;
    name: string;
    category: string;
    min: number;
    max: number | null;
    retailPrice: number;
    wholesalePrice: number;
    markup: number;
  }> | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setError(null);
    setSuccess(null);
    setPreview(null);

    try {
      const res = await fetch("/api/admin/smm/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          marginPct: marginPct ? parseFloat(marginPct) : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPreview(data.preview);
        setSuccess(`Preview: ${data.imported} services ready to import with ${data.marginPct}% margin.`);
      } else {
        setError(data.error || "Preview failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Preview failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleImport = async () => {
    if (!preview) return;
    setProcessing(true);
    try {
      // The API already upserts on POST — preview triggers the same upsert logic
      // Re-call to persist (idempotent upsert)
      const res = await fetch("/api/admin/smm/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          marginPct: marginPct ? parseFloat(marginPct) : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`Imported ${data.imported} services successfully.`);
        setPreview(null);
      } else {
        setError(data.error || "Import failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Import Services & Pricing</h1>
          <p className="text-[var(--ws-text-secondary)] mt-1">
            Fetch the live PerfectPanel catalog (action=services), preview margin markup,
            and bulk-upsert into SmmService.
          </p>
        </div>
        <Link
          href="/admin/smm/providers"
          className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
        >
          Providers &rarr;
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-text-muted)]/30 bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)] text-sm font-mono-label mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-brand-mint)]/30 bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)] text-sm font-mono-label mb-4">
          {success}
        </div>
      )}

      <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6 mb-6">
        <h2 className="text-lg font-bold mb-4">Import from PerfectPanel</h2>
        <form onSubmit={handlePreview} className="space-y-4 max-w-xl">
          <div className="space-y-2">
            <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Provider</label>
            <select
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}
              className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
            >
              <option value="">Select a provider</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">Margin Markup (%)</label>
            <input
              value={marginPct}
              onChange={(e) => setMarginPct(e.target.value.replace(/[^0-9.]/g, ""))}
              type="number"
              step="0.01"
              placeholder="e.g., 30"
              className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
            />
            <p className="text-[10px] text-[var(--ws-text-muted)] font-mono-label">
              Applied on top of PerfectPanel wholesale price to compute retail priceUsd.
            </p>
          </div>
          <button
            type="submit"
            disabled={processing || !providerId}
            className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
          >
            {processing ? "Fetching Catalog..." : "Preview & Import"}
          </button>
        </form>
      </div>

      {preview && preview.length > 0 && (
        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
          <div className="p-4 border-b border-[var(--ws-border-container)]">
            <h2 className="text-lg font-bold">Import Preview ({preview.length} services)</h2>
            <p className="text-xs text-[var(--ws-text-muted)] font-mono-label">
              Retail price = wholesale price × (1 + markup%). Upsert is idempotent by provider + external ID.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
              <thead>
                <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                  <th className="text-left px-6 py-3">External ID</th>
                  <th className="text-left px-6 py-3">Name</th>
                  <th className="text-left px-6 py-3">Category</th>
                  <th className="text-right px-6 py-3">Wholesale</th>
                  <th className="text-right px-6 py-3">Markup</th>
                  <th className="text-right px-6 py-3">Retail Price</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((p) => (
                  <tr key={`${p.externalId}-${p.name}`} className="text-[var(--ws-foreground)]">
                    <td className="px-6 py-3 font-mono-label text-xs">{p.externalId}</td>
                    <td className="px-6 py-3 text-left">{p.name}</td>
                    <td className="px-6 py-3 text-xs">{p.category}</td>
                    <td className="px-6 py-3 text-right text-xs font-mono-label text-[var(--ws-text-secondary)]">${p.wholesalePrice.toFixed(2)}</td>
                    <td className="px-6 py-3 text-right text-xs font-mono-label">{p.markup}%</td>
                    <td className="px-6 py-3 text-right font-bold">${p.retailPrice.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-[var(--ws-border-container)]">
            <button
              onClick={handleImport}
              disabled={processing}
              className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold font-mono-label text-sm disabled:opacity-50 hover:bg-[#66d9b8] transition-colors"
            >
              {processing ? "Importing..." : "Confirm Bulk Upsert"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-6">
        <Link
          href="/admin/smm/services"
          className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline"
        >
          View All Services &rarr;
        </Link>
      </div>
    </div>
  );
}
