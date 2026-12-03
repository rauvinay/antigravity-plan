"use client";

/**
 * WebServicers — AdminSmmServicesClient
 * Client component for SMM service management (CRUD + bulk margin).
 */

import * as React from "react";

interface SmmService {
  id: string;
  externalId: string;
  name: string;
  category: string | null;
  priceUsd: number;
  min: number;
  max: number | null;
  isActive: boolean;
  provider: { id: string; name: string; marginPct: number };
}

interface AdminSmmServicesClientProps {
  services: SmmService[];
}

export default function AdminSmmServicesClient({ services }: AdminSmmServicesClientProps) {
  const [editing, setEditing] = React.useState<string | null>(null);
  const [editPrice, setEditPrice] = React.useState("");
  const [editMin, setEditMin] = React.useState("");
  const [editMax, setEditMax] = React.useState("");
  const [editActive, setEditActive] = React.useState(true);
  const [processing, setProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const service = services.find((s) => s.id === editing);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/smm/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: service.id,
          priceUsd: parseFloat(editPrice),
          min: parseInt(editMin, 10),
          max: editMax ? parseInt(editMax, 10) : null,
          isActive: editActive,
        }),
      });
      if (res.ok) {
        setSuccess("Service updated.");
        setEditing(null);
      } else {
        const err = await res.json();
        setError(err.error || "Update failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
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

      <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm divide-y divide-[var(--ws-border-container)]">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                <th className="text-left px-6 py-3">Service</th>
                <th className="text-left px-6 py-3">External ID</th>
                <th className="text-left px-6 py-3">Category</th>
                <th className="text-right px-6 py-3">Price (USD)</th>
                <th className="text-right px-6 py-3">Min/Max</th>
                <th className="text-right px-6 py-3">Active</th>
                <th className="text-right px-6 py-3">Provider</th>
                <th className="text-right px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc.id} className="text-[var(--ws-foreground)]">
                  {editing === svc.id ? (
                    <td colSpan={8} className="p-4">
                      <form onSubmit={save} className="space-y-3">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Price (USD)</label>
                            <input
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              type="number"
                              step="0.01"
                              className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Min Qty</label>
                            <input
                              value={editMin}
                              onChange={(e) => setEditMin(e.target.value.replace(/\D/g, ""))}
                              type="number"
                              className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Max Qty</label>
                            <input
                              value={editMax}
                              onChange={(e) => setEditMax(e.target.value.replace(/\D/g, ""))}
                              type="number"
                              className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Active</label>
                            <select
                              value={editActive ? "true" : "false"}
                              onChange={(e) => setEditActive(e.target.value === "true")}
                              className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                            >
                              <option value="true">Yes</option>
                              <option value="false">No</option>
                            </select>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
                          >
                            {processing ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="px-4 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td className="px-6 py-3 font-mono-label text-sm">{svc.name}</td>
                      <td className="px-6 py-3 font-mono-label text-xs text-[var(--ws-text-muted)]">{svc.externalId}</td>
                      <td className="px-6 py-3 text-xs">{svc.category || "—"}</td>
                      <td className="px-6 py-3 text-right font-bold text-sm">${svc.priceUsd.toFixed(2)}</td>
                      <td className="px-6 py-3 text-right text-xs font-mono-label text-[var(--ws-text-secondary)]">
                        {svc.min}{svc.max ? ` / ${svc.max}` : " / ∞"}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          svc.isActive
                            ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                            : "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                        }`}>
                          {svc.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono-label text-[var(--ws-text-secondary)]">{svc.provider.name}</td>
                      <td className="px-6 py-3 text-right">
                        <button
                          onClick={() => {
                            setEditing(svc.id);
                            setEditPrice(svc.priceUsd.toString());
                            setEditMin(svc.min.toString());
                            setEditMax(svc.max?.toString() ?? "");
                            setEditActive(svc.isActive);
                          }}
                          className="px-3 py-1.5 rounded border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
                        >
                          Edit
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-[var(--ws-text-muted)]">
                    No SMM services found. Import from PerfectPanel first.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
