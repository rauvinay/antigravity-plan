/**
 * WebServicers — /admin/logs
 * General admin logs — server and application logs.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getLogs() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/logs`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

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
    redirect("/login?redirect=/admin/logs");
  }

  const data = await getLogs();

  return (
    <AdminShell
      sidebar={<LogsSidebar />}
      topbar={<AdminTopbar pageTitle="Logs" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Logs</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          General admin logs — server and application logs (filtered view of AuditLog).
        </p>

        <div className="rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <p className="text-[var(--ws-text-muted)] text-xs">
            {(data?.logs ?? []).length > 0 ? `${data.logs.length} log entries` : "No log entries yet."}
          </p>
        </div>
      </div>
    </AdminShell>
  );
}
