/**
 * WebServicers — /admin/seo/health
 * Provider latency & 429/error telemetry from SeoRequestLog.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { redirect } from "next/navigation";

function HealthSidebar() {
  return null;
}

export default async function HealthPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/seo/health");
  }

  // Compute provider health telemetry from SeoRequestLog
  const logs = await prisma.seoRequestLog.findMany({
    where: { provider: { not: null } },
    select: { provider: true, statusCode: true, responseMs: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 1000,
  });

  const providerStats: Record<string, {
    requests: number;
    errors: number;
    code429: number;
    totalMs: number;
  }> = {};

  for (const log of logs) {
    const p = log.provider!;
    if (!providerStats[p]) {
      providerStats[p] = { requests: 0, errors: 0, code429: 0, totalMs: 0 };
    }
    providerStats[p].requests++;
    if (log.statusCode && log.statusCode >= 400) providerStats[p].errors++;
    if (log.statusCode === 429) providerStats[p].code429++;
    if (log.responseMs) providerStats[p].totalMs += log.responseMs;
  }

  const providers = Object.entries(providerStats).map(([name, s]) => {
    const avgMs = s.requests > 0 ? Math.round(s.totalMs / s.requests) : 0;
    const errorRate = s.requests > 0 ? ((s.errors / s.requests) * 100).toFixed(1) : "0.0";
    const status = s.code429 > 5 || (parseFloat(errorRate) > 5) ? "degraded" : "healthy";
    return { name, avgMs, errorRate, code429: s.code429, status };
  });

  return (
    <AdminShell
      sidebar={<HealthSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Health" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Provider Health</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Provider latency, 429 rate-limit, and error telemetry from SeoRequestLog.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                <th className="text-left py-3">Provider</th>
                <th className="text-center py-3">Latency (ms)</th>
                <th className="text-center py-3">Error Rate</th>
                <th className="text-center py-3">429 Count</th>
                <th className="text-center py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {providers.length > 0 ? (
                providers.map((p) => {
                  const statusColor =
                    p.status === "healthy"
                      ? "bg-[var(--brand-mint)]/10 text-[var(--brand-mint)]"
                      : "bg-[var(--brand-lilac-deep)]/10 text-[var(--brand-lilac-deep)]";
                  return (
                    <tr key={p.name} className="text-[var(--foreground)]">
                      <td className="py-3 font-mono-label">{p.name}</td>
                      <td className="py-3 text-center font-mono-label">{p.avgMs}</td>
                      <td className="py-3 text-center font-mono-label">{p.errorRate}%</td>
                      <td className="py-3 text-center font-mono-label">{p.code429}</td>
                      <td className="py-3 text-center">
                        <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${statusColor}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--muted-foreground)] text-xs">
                    No provider telemetry yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
