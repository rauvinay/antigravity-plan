/**
 * WebServicers — /admin/seo/logs
 * SeoRequestLog + AuditLog change history.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { redirect } from "next/navigation";

function LogsSidebar() {
  return null;
}

export default async function LogsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/seo/logs");
  }

  // Fetch SEO request logs
  const seoLogs = await prisma.seoRequestLog.findMany({
    include: {
      user: { select: { email: true, name: true } },
      project: { select: { name: true, domain: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Fetch audit log change history
  const auditLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <AdminShell
      sidebar={<LogsSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Logs" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Logs</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          SEO request logs and audit change history.
        </p>

        <div className="flex gap-4 mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search logs..."
              className="w-64 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)] text-sm font-mono-label"
            />
          </div>
          <select className="px-3 py-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)] text-sm font-mono-label">
            <option>All Endpoints</option>
            <option>research</option>
            <option>domain</option>
            <option>audit</option>
            <option>backlinks</option>
          </select>
          <button className="px-4 py-2 bg-[var(--secondary)] text-[var(--foreground)] font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[var(--accent)] transition-colors">
            Export
          </button>
        </div>

        {/* SEO Request Logs */}
        <div className="mb-8">
          <h2 className="font-semibold mb-3">SEO Request Logs</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                  <th className="text-left py-3">Time</th>
                  <th className="text-left py-3">User</th>
                  <th className="text-left py-3">Project</th>
                  <th className="text-left py-3">Endpoint</th>
                  <th className="text-left py-3">Provider</th>
                  <th className="text-center py-3">Status</th>
                  <th className="text-center py-3">Ms</th>
                  <th className="text-right py-3">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {seoLogs.length > 0 ? (
                  seoLogs.map((log) => (
                    <tr key={log.id} className="text-[var(--foreground)]">
                      <td className="py-3 font-mono-label text-[10px] text-[var(--muted-foreground)]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 font-mono-label text-[10px]">
                        {log.user?.email ?? "—"}
                      </td>
                      <td className="py-3 font-mono-label text-[10px]">
                        {log.project ? `${log.project.name} (${log.project.domain})` : "—"}
                      </td>
                      <td className="py-3 font-mono-label text-[10px]">{log.endpoint}</td>
                      <td className="py-3 font-mono-label text-[10px]">
                        {log.provider ?? "—"}
                      </td>
                      <td className="py-3 text-center font-mono-label text-[10px]">
                        {log.statusCode ?? "—"}
                      </td>
                      <td className="py-3 text-center font-mono-label text-[10px]">
                        {log.responseMs ?? "—"}
                      </td>
                      <td className="py-3 text-right font-mono-label text-[10px] text-[var(--muted-foreground)]">
                        ${log.costUsd.toNumber().toFixed(4)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[var(--muted-foreground)] text-xs">
                      No SEO request logs.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log Change History */}
        <div>
          <h2 className="font-semibold mb-3">Audit Log — Change History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--muted-foreground)] text-[10px] uppercase font-mono-label border-b border-[var(--border)] pb-3">
                  <th className="text-left py-3">Time</th>
                  <th className="text-left py-3">User</th>
                  <th className="text-left py-3">Action</th>
                  <th className="text-left py-3">Module</th>
                  <th className="text-left py-3">Target</th>
                  <th className="text-right py-3">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {auditLogs.length > 0 ? (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="text-[var(--foreground)]">
                      <td className="py-3 font-mono-label text-[10px] text-[var(--muted-foreground)]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 font-mono-label text-[10px]">{log.userId ?? "system"}</td>
                      <td className="py-3 font-mono-label text-[10px]">{log.action}</td>
                      <td className="py-3 font-mono-label text-[10px]">{log.module}</td>
                      <td className="py-3 font-mono-label text-[10px] truncate max-w-xs">{log.targetId ?? "—"}</td>
                      <td className="py-3 text-right font-mono-label text-[10px] text-[var(--muted-foreground)]">
                        {log.ipAddress ?? "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[var(--muted-foreground)] text-xs">
                      No audit log entries.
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
