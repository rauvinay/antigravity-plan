/**
 * WebServicers — /admin/seo/budgets
 * SeoProviderBudget, JobQueue monitor, Usage & Costs by feature/provider/project.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { redirect } from "next/navigation";

function BudgetsSidebar() {
  return null;
}

export default async function BudgetsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/seo/budgets");
  }

  // Fetch provider budgets from SeoProviderBudget table
  const providerBudgets = await prisma.seoProviderBudget.findMany({
    orderBy: [{ period: "asc" }, { provider: "asc" }],
  });

  // Fetch QueueJob stats grouped by type and status
  const queueJobs = await prisma.queueJob.groupBy({
    by: ["type", "status"],
    _count: { id: true },
  });

  // Aggregate queue stats per type
  const queueByType: Record<string, { pending: number; running: number; completed: number; failed: number; dead: number }> = {};
  for (const qj of queueJobs) {
    if (!queueByType[qj.type]) {
      queueByType[qj.type] = { pending: 0, running: 0, completed: 0, failed: 0, dead: 0 };
    }
    queueByType[qj.type][qj.status as keyof typeof queueByType[string]] = qj._count.id;
  }

  // Total queue depth
  const totalQueueDepth = queueJobs.reduce((sum, qj) => sum + qj._count.id, 0);

  // Aggregate spend and requests from SeoRequestLog for usage/cost telemetry
  const requestLogs = await prisma.seoRequestLog.aggregate({
    _count: { id: true },
    _sum: { costUsd: true },
  });

  return (
    <AdminShell
      sidebar={<BudgetsSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Budgets" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Budgets</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Provider spend caps, queue monitor, and usage/cost telemetry.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
            <h2 className="font-semibold mb-3">Provider Budgets</h2>
            <div className="space-y-2">
              {providerBudgets.length > 0 ? (
                providerBudgets.map((b) => {
                  const spend = b.spendUsd.toNumber();
                  const cap = b.capUsd.toNumber();
                  const pct = cap > 0 ? Math.min(100, (spend / cap) * 100) : 0;
                  return (
                    <div key={`${b.provider}-${b.period}`} className="p-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)]">
                      <div className="flex justify-between mb-1">
                        <span className="text-xs font-mono-label">{b.provider}</span>
                        <span className="text-xs font-mono-label text-[var(--muted-foreground)]">{b.period}</span>
                      </div>
                      <div className="w-full bg-[var(--border)] h-1.5 rounded-full overflow-hidden">
                        <div className={`h-1.5 rounded-full ${spend > cap * 0.9 ? "bg-[var(--destructive)]" : spend > cap * 0.7 ? "bg-[var(--brand-lilac-deep)]" : "bg-[var(--brand-mint)]"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between mt-1 text-[10px] font-mono-label text-[var(--muted-foreground)]">
                        <span>${spend.toFixed(2)}</span>
                        <span>${cap.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center text-[var(--muted-foreground)] text-xs">
                  No provider budgets configured.
                </div>
              )}
            </div>
          </div>
          <div className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
            <h2 className="font-semibold mb-3">Usage & Costs</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--muted-foreground)]">Total Requests</span>
                <span className="font-mono-label">{requestLogs._count.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--muted-foreground)]">Total Spend (USD)</span>
                <span className="font-mono-label">${(requestLogs._sum.costUsd?.toNumber() ?? 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--muted-foreground)]">Avg Cost/Request</span>
                <span className="font-mono-label">${requestLogs._count.id > 0 ? ((requestLogs._sum.costUsd?.toNumber() ?? 0) / requestLogs._count.id).toFixed(4) : "$0.0000"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono-label text-[var(--muted-foreground)]">Queue Depth</span>
                <span className="font-mono-label">{totalQueueDepth}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="font-semibold mb-3">JobQueue Monitor</h2>
          <p className="text-[var(--muted-foreground)] text-xs mb-3">
            Background queue job depth by type and status.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                  <th className="text-left py-3">Job Type</th>
                  <th className="text-center py-3">Pending</th>
                  <th className="text-center py-3">Running</th>
                  <th className="text-center py-3">Completed</th>
                  <th className="text-center py-3">Failed</th>
                  <th className="text-center py-3">Dead</th>
                  <th className="text-center py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {Object.entries(queueByType).length > 0 ? (
                  Object.entries(queueByType).map(([type, stats]) => {
                    const total = stats.pending + stats.running + stats.completed + stats.failed + stats.dead;
                    return (
                      <tr key={type} className="text-[var(--foreground)]">
                        <td className="py-3 font-mono-label">{type}</td>
                        <td className="py-3 text-center font-mono-label">{stats.pending}</td>
                        <td className="py-3 text-center font-mono-label">{stats.running}</td>
                        <td className="py-3 text-center font-mono-label">{stats.completed}</td>
                        <td className="py-3 text-center font-mono-label">{stats.failed}</td>
                        <td className="py-3 text-center font-mono-label">{stats.dead}</td>
                        <td className="py-3 text-center font-mono-label font-bold">{total}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[var(--muted-foreground)] text-xs">
                      No queue jobs recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
