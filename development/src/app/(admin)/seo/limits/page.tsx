/**
 * WebServicers — /admin/seo/limits
 * Per-plan entitlements, subscription resets, customer access overrides.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

function LimitsSidebar() {
  return null;
}

export default function LimitsPage() {
  return (
    <AdminShell
      sidebar={<LimitsSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Limits" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Limits</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Per-plan entitlements, subscription resets, and customer access overrides.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                <th className="text-left py-3">Plan</th>
                <th className="text-left py-3">Monthly Limit</th>
                <th className="text-left py-3">Daily Limit</th>
                <th className="text-left py-3">Credit Cost</th>
                <th className="text-left py-3">Enabled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {[
                { plan: "Free", monthly: 100, daily: 10, cost: 1, enabled: true },
                { plan: "Starter", monthly: 1000, daily: 100, cost: 1, enabled: true },
                { plan: "Growth", monthly: 5000, daily: 500, cost: 1, enabled: true },
                { plan: "Agency", monthly: 20000, daily: 2000, cost: 1, enabled: true },
              ].map((p) => (
                <tr key={p.plan} className="text-[var(--foreground)]">
                  <td className="py-3 font-mono-label">{p.plan}</td>
                  <td className="py-3 font-mono-label">{p.monthly}</td>
                  <td className="py-3 font-mono-label">{p.daily}</td>
                  <td className="py-3 font-mono-label">{p.cost}</td>
                  <td className="py-3">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${p.enabled ? "bg-[var(--brand-mint)]/10 text-[var(--brand-mint)]" : "bg-[var(--destructive)]/10 text-[var(--destructive)]"}`}>
                      {p.enabled ? "Yes" : "No"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="font-semibold mb-3">Subscription Resets</h2>
          <p className="text-[var(--muted-foreground)] text-xs mb-3">
            Configure when credit balances reset per subscription cycle.
          </p>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="rounded" />
              <span className="text-xs font-mono-label">Monthly Reset (1st of month)</span>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-xs font-mono-label">Daily Reset (midnight UTC)</span>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="font-semibold mb-3">Customer Access Overrides</h2>
          <p className="text-[var(--muted-foreground)] text-xs mb-3">
            Override entitlements for specific customers.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                  <th className="text-left py-3">Customer</th>
                  <th className="text-left py-3">Override Plan</th>
                  <th className="text-left py-3">Extra Credits</th>
                  <th className="text-left py-3">Expires</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                <tr className="text-[var(--foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">—</td>
                  <td className="py-3 font-mono-label text-[10px]">—</td>
                  <td className="py-3 font-mono-label text-[10px]">—</td>
                  <td className="py-3 font-mono-label text-[10px]">—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
