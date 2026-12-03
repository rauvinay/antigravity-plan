/**
 * WebServicers — /admin/queues
 * Queue management — job depth, status, retry counts.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getQueues() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/queues`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function QueuesSidebar() {
  return null;
}

export default async function QueuesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/queues");
  }

  const data = await getQueues();

  return (
    <AdminShell
      sidebar={<QueuesSidebar />}
      topbar={<AdminTopbar pageTitle="Queues" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Queues</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Queue management — job depth, status, retry counts.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Job Type</th>
                <th className="text-center py-3">Status</th>
                <th className="text-center py-3">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.queueStats ?? []).map((qs: { type: string; status: string; _count: { id: number } }) => (
                <tr key={`${qs.type}-${qs.status}`} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label">{qs.type}</td>
                  <td className="py-3 text-center font-mono-label text-[10px]">{qs.status}</td>
                  <td className="py-3 text-center font-mono-label text-[10px]">{qs._count.id}</td>
                </tr>
              ))}
              {(data?.queueStats ?? []).length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No queue jobs yet.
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
