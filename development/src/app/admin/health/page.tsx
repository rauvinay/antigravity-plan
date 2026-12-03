/**
 * WebServicers — /admin/health
 * Health check — /api/health/readiness equivalent for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getHealth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/health`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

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
    redirect("/login?redirect=/admin/health");
  }

  const data = await getHealth();

  return (
    <AdminShell
      sidebar={<HealthSidebar />}
      topbar={<AdminTopbar pageTitle="Health" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Health</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          System health — database, services, readiness.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Status</p>
            <p className={`text-2xl font-bold mt-2 ${data?.status === "healthy" ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-destructive)]"}`}>
              {data?.status ?? "unknown"}
            </p>
          </div>
          <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Database</p>
            <p className={`text-2xl font-bold mt-2 ${data?.database === "connected" ? "text-[var(--ws-brand-mint)]" : "text-[var(--ws-destructive)]"}`}>
              {data?.database ?? "unknown"}
            </p>
          </div>
          <div className="p-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Checked At</p>
            <p className="text-2xl font-bold mt-2 text-[10px]">{data?.timestamp ?? "—"}</p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
