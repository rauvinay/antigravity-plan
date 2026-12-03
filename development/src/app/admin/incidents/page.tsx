/**
 * WebServicers — /admin/incidents
 * Incident CRUD for admin.
 * Per 04-ADMIN-PANEL-SPEC.md Section 2.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getIncidents() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/incidents`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

async function createIncident(data: { title: string; severity: string; description: string; status: string }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
    body: JSON.stringify(data),
  });
  return res.ok ? res.json() : null;
}

function IncidentsSidebar() {
  return null;
}

export default async function IncidentsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/incidents");
  }

  const data = await getIncidents();

  return (
    <AdminShell
      sidebar={<IncidentsSidebar />}
      topbar={<AdminTopbar pageTitle="Incidents" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Incidents</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Incident management — create, update, and track platform incidents.
        </p>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-semibold mb-2">All Incidents</h2>
          </div>
          <button
            onClick={() => {
              const title = prompt("Incident title:");
              if (!title) return;
              const severity = prompt("Severity (INFO/WARNING/CRITICAL):", "INFO");
              if (!severity) return;
              const description = prompt("Description (optional):");
              createIncident({ title, severity, description: description || "", status: "OPEN" }).then(() => window.location.reload());
            }}
            className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
          >
            New Incident
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Title</th>
                <th className="text-center py-3">Severity</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Description</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.incidents ?? []).map((i: { id: string; title: string; severity: string; status: string; description: string | null; createdAt: string; updatedAt: string }) => (
                <tr key={i.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{i.id}</td>
                  <td className="py-3 font-mono-label">{i.title}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${i.severity === "CRITICAL" ? "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]" : i.severity === "WARNING" ? "bg-[var(--ws-brand-lilac-deep)]/10 text-[var(--ws-brand-lilac-deep)]" : "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"}`}>
                      {i.severity}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${i.status === "OPEN" ? "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]" : "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"}`}>
                      {i.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px] truncate max-w-xs">{i.description ?? "—"}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(i.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.incidents ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No incidents yet.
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
