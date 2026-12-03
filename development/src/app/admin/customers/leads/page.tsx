/**
 * WebServicers — /admin/customers/leads
 * Leads CRM — lead detail and conversion.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getLeads() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/customers/leads`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function LeadsSidebar() {
  return null;
}

export default async function LeadsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/leads");
  }

  const data = await getLeads();

  return (
    <AdminShell
      sidebar={<LeadsSidebar />}
      topbar={<AdminTopbar pageTitle="Leads" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Leads</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Lead management — track and convert customer leads.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Lead ID</th>
                <th className="text-left py-3">Email</th>
                <th className="text-left py-3">Status</th>
                <th className="text-left py-3">Source</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.leads ?? []).map((l: { id: string; email: string; status: string; source: string; createdAt: string }) => (
                <tr key={l.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{l.id}</td>
                  <td className="py-3 font-mono-label">{l.email}</td>
                  <td className="py-3 font-mono-label text-[10px]">{l.status}</td>
                  <td className="py-3 font-mono-label text-[10px]">{l.source}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(l.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.leads ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No leads yet.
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
