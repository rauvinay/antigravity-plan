/**
 * WebServicers — /admin/audit-logs
 * Audit log — single AuditLog engine with filtered views.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getAuditLogs() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/audit-logs`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function AuditLogsSidebar() {
  return null;
}

export default async function AuditLogsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/audit-logs");
  }

  const data = await getAuditLogs();

  return (
    <AdminShell
      sidebar={<AuditLogsSidebar />}
      topbar={<AdminTopbar pageTitle="Audit Logs" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Audit Logs</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Single AuditLog engine with filtered views — change history across the platform.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Time</th>
                <th className="text-left py-3">User</th>
                <th className="text-left py-3">Action</th>
                <th className="text-left py-3">Module</th>
                <th className="text-left py-3">Target</th>
                <th className="text-right py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.logs ?? []).map((l: { id: string; userId: string | null; action: string; module: string; targetId: string | null; ipAddress: string | null; createdAt: string }) => (
                <tr key={l.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="py-3 font-mono-label text-[10px]">{l.userId ?? "system"}</td>
                  <td className="py-3 font-mono-label text-[10px]">{l.action}</td>
                  <td className="py-3 font-mono-label text-[10px]">{l.module}</td>
                  <td className="py-3 font-mono-label text-[10px] truncate max-w-xs">{l.targetId ?? "—"}</td>
                  <td className="py-3 text-right font-mono-label text-[10px] text-[var(--ws-text-muted)]">{l.ipAddress ?? "—"}</td>
                </tr>
              ))}
              {(data?.logs ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No audit log entries yet.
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
