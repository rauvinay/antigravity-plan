/**
 * WebServicers — /admin/support/tickets
 * Support tickets management — separate dedicated page.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getTickets() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/support/tickets`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function TicketsSidebar() {
  return null;
}

export default async function SupportTicketsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/support/tickets");
  }

  const data = await getTickets();

  return (
    <AdminShell
      sidebar={<TicketsSidebar />}
      topbar={<AdminTopbar pageTitle="Support Tickets" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Support Tickets</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Dedicated support ticket management page.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Ticket ID</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Subject</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Priority</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.tickets ?? []).map((t: { id: string; user: { email: string; name: string | null }; subject: string; status: string; priority: string; createdAt: string }) => (
                <tr key={t.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{t.id}</td>
                  <td className="py-3 font-mono-label">{t.user.email}</td>
                  <td className="py-3 font-mono-label">{t.subject}</td>
                  <td className="py-3 text-center font-mono-label text-[10px]">{t.status}</td>
                  <td className="py-3 font-mono-label text-[10px]">{t.priority}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(t.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.tickets ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No tickets yet.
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
