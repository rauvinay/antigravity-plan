/**
 * WebServicers — /admin/inbox
 * Canonical admin inbox — support tickets and messages.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getInbox() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/inbox`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function InboxSidebar() {
  return null;
}

export default async function InboxPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/inbox");
  }

  const data = await getInbox();

  return (
    <AdminShell
      sidebar={<InboxSidebar />}
      topbar={<AdminTopbar pageTitle="Inbox" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Inbox</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Canonical inbox — support tickets and messages.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Ticket ID</th>
                <th className="text-left py-3">Customer</th>
                <th className="text-left py-3">Subject</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.tickets ?? []).map((t: { id: string; user: { email: string; name: string | null }; subject: string; status: string; updatedAt: string }) => (
                <tr key={t.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{t.id}</td>
                  <td className="py-3 font-mono-label">{t.user.email}</td>
                  <td className="py-3 font-mono-label">{t.subject}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${t.status === "open" ? "bg-[var(--ws-brand-lilac-deep)]/10 text-[var(--ws-brand-lilac-deep)]" : t.status === "resolved" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(t.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.tickets ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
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
