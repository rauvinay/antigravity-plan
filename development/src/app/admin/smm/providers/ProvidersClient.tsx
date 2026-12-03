"use client";

/**
 * WebServicers — AdminSmmProvidersClient
 * Client component for SMM provider management (CRUD + live Test Balance).
 */

import * as React from "react";

interface SmmProvider {
  id: string;
  name: string;
  apiUrl: string;
  apiKeyEnc: string | null;
  hasApiKey: boolean;
  balanceUsd: string;
  isEnabled: boolean;
  marginPct: string;
  serviceCount: number;
  orderCount: number;
}

interface AdminSmmProvidersClientProps {
  providers: SmmProvider[];
}

export default function AdminSmmProvidersClient({ providers }: AdminSmmProvidersClientProps) {
  const [creating, setCreating] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState("");
  const [editApiUrl, setEditApiUrl] = React.useState("");
  const [editApiKey, setEditApiKey] = React.useState("");
  const [editBalance, setEditBalance] = React.useState("");
  const [editMargin, setEditMargin] = React.useState("");
  const [editEnabled, setEditEnabled] = React.useState(true);
  const [processing, setProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const provider = providers.find((p) => p.id === editId);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/smm/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          apiUrl: editApiUrl,
          apiKey: editApiKey,
          balanceUsd: editBalance || "0",
          marginPct: editMargin || "0",
        }),
      });
      if (res.ok) {
        setSuccess("Provider created.");
        setCreating(false);
        setEditName("");
        setEditApiUrl("");
        setEditApiKey("");
        setEditBalance("");
        setEditMargin("");
      } else {
        const err = await res.json();
        setError(err.error || "Create failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/smm/providers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: provider.id,
          name: editName,
          apiUrl: editApiUrl,
          apiKey: editApiKey || undefined,
          balanceUsd: editBalance || provider.balanceUsd,
          marginPct: editMargin || provider.marginPct,
          isEnabled: editEnabled,
        }),
      });
      if (res.ok) {
        setSuccess("Provider updated.");
        setEditId(null);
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

  const handleTestBalance = async (pid: string) => {
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/smm/providers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId: pid }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(`Balance test passed: ${data.balance} ${data.currency}`);
      } else {
        setError(data.error || "Balance test failed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Balance test failed.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => setCreating(!creating)}
          className={`px-4 py-2 rounded-[var(--radius-control)] text-xs font-mono-label transition-colors ${
            creating
              ? "bg-[var(--ws-brand-lilac-deep)] text-white"
              : "border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)]"
          }`}
        >
          {creating ? "Cancel" : "+ Add Provider"}
        </button>
      </div>

      {creating && (
        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">Add SMM Provider</h2>
          <form onSubmit={handleCreate} className="space-y-3 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">Name</label>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                type="text"
                placeholder="e.g., PerfectPanel"
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">API URL</label>
              <input
                value={editApiUrl}
                onChange={(e) => setEditApiUrl(e.target.value)}
                type="url"
                placeholder="https://demo.perfectpanel.com/api/v2"
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">API Key</label>
              <input
                value={editApiKey}
                onChange={(e) => setEditApiKey(e.target.value)}
                type="text"
                placeholder="Encrypted at rest"
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">Balance (USD)</label>
              <input
                value={editBalance}
                onChange={(e) => setEditBalance(e.target.value.replace(/[^0-9.]/g, ""))}
                type="number"
                step="0.01"
                placeholder="0.00"
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">Margin Markup (%)</label>
              <input
                value={editMargin}
                onChange={(e) => setEditMargin(e.target.value.replace(/[^0-9.]/g, ""))}
                type="number"
                step="0.01"
                placeholder="0"
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono-label text-[var(--ws-text-secondary)]">Enabled</label>
              <select
                value={editEnabled ? "true" : "false"}
                onChange={(e) => setEditEnabled(e.target.value === "true")}
                className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="col-span-3">
              <button
                type="submit"
                disabled={processing}
                className="w-full py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
              >
                {processing ? "Creating..." : "Create Provider"}
              </button>
            </div>
          </form>
        </div>
      )}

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
                <th className="text-left px-6 py-3">Provider</th>
                <th className="text-left px-6 py-3">API URL</th>
                <th className="text-right px-6 py-3">API Key</th>
                <th className="text-right px-6 py-3">Balance</th>
                <th className="text-right px-6 py-3">Margin</th>
                <th className="text-right px-6 py-3">Status</th>
                <th className="text-right px-6 py-3">Services</th>
                <th className="text-right px-6 py-3">Orders</th>
                <th className="text-right px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((p) => (
                <tr key={p.id} className="text-[var(--ws-foreground)]">
                  {editId === p.id ? (
                    <td colSpan={9} className="p-4">
                      <form onSubmit={handleSave} className="space-y-3 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="col-span-2">
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Name</label>
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">API URL</label>
                          <input
                            value={editApiUrl}
                            onChange={(e) => setEditApiUrl(e.target.value)}
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">API Key</label>
                          <input
                            value={editApiKey}
                            onChange={(e) => setEditApiKey(e.target.value)}
                            placeholder="Leave blank to keep existing"
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Balance</label>
                          <input
                            value={editBalance}
                            onChange={(e) => setEditBalance(e.target.value.replace(/[^0-9.]/g, ""))}
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Margin (%)</label>
                          <input
                            value={editMargin}
                            onChange={(e) => setEditMargin(e.target.value.replace(/[^0-9.]/g, ""))}
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-mono-label text-[var(--ws-text-secondary)] block mb-1">Enabled</label>
                          <select
                            value={editEnabled ? "true" : "false"}
                            onChange={(e) => setEditEnabled(e.target.value === "true")}
                            className="w-full h-8 rounded border border-[var(--input)] bg-[var(--background)] px-2 py-1 text-xs font-mono-label"
                          >
                            <option value="true">Yes</option>
                            <option value="false">No</option>
                          </select>
                        </div>
                        <div className="col-span-4 flex gap-2">
                          <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white text-xs font-mono-label disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
                          >
                            {processing ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditId(null)}
                            className="px-4 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </td>
                  ) : (
                    <>
                      <td className="px-6 py-3 font-mono-label text-sm">{p.name}</td>
                      <td className="px-6 py-3 text-xs font-mono-label text-[var(--ws-text-muted)] truncate max-w-xs">{p.apiUrl}</td>
                      <td className="px-6 py-3 text-right text-xs">
                        {p.hasApiKey ? (
                          <span className="font-mono-label text-[var(--ws-brand-mint)]">••••••••</span>
                        ) : (
                          <span className="text-[var(--ws-text-muted)]">None</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-right font-bold text-sm">${p.balanceUsd}</td>
                      <td className="px-6 py-3 text-right text-xs font-mono-label text-[var(--ws-text-secondary)]">{p.marginPct}%</td>
                      <td className="px-6 py-3 text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          p.isEnabled
                            ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                            : "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                        }`}>
                          {p.isEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right text-xs">{p.serviceCount}</td>
                      <td className="px-6 py-3 text-right text-xs">{p.orderCount}</td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setEditId(p.id);
                              setEditName(p.name);
                              setEditApiUrl(p.apiUrl);
                              setEditApiKey("");
                              setEditBalance(p.balanceUsd);
                              setEditMargin(p.marginPct);
                              setEditEnabled(p.isEnabled);
                            }}
                            className="px-3 py-1.5 rounded border border-[var(--ws-border-container)] text-xs font-mono-label text-[var(--ws-text-secondary)] hover:bg-[var(--secondary)] transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleTestBalance(p.id)}
                            className="px-3 py-1.5 rounded border border-[var(--ws-brand-mint)] text-[var(--ws-brand-mint)] text-xs font-mono-label hover:bg-[var(--ws-brand-mint)]/10 transition-colors"
                          >
                            Test Balance
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {providers.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-[var(--ws-text-muted)]">
                    No SMM providers configured. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6">
        <a
          href="/admin/smm/import"
          className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
        >
          Import Services & Pricing &rarr;
        </a>
      </div>
    </div>
  );
}
