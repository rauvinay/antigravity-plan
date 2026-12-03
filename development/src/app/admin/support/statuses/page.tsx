/**
 * WebServicers — /admin/support/statuses
 * Support ticket statuses.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getStatuses() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/support/statuses`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function StatusesSidebar() {
  return null;
}

export default async function StatusesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/support/statuses");
  }

  const data = await getStatuses();

  return (
    <AdminShell
      sidebar={<StatusesSidebar />}
      topbar={<AdminTopbar pageTitle="Support Statuses" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Support Statuses</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Support ticket statuses configuration.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Value</th>
                <th className="text-left py-3">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.statuses ?? []).map((s: { value: string; label: string }) => (
                <tr key={s.value} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{s.value}</td>
                  <td className="py-3 font-mono-label">{s.label}</td>
                </tr>
              ))}
              {(data?.statuses ?? []).length === 0 && (
                <tr>
                  <td colSpan={2} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No statuses defined yet.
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
