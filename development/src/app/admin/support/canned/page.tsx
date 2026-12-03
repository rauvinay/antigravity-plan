/**
 * WebServicers — /admin/support/canned
 * Canned responses for support.
 * Per 04-ADMIN-PANEL-SPEC.md Section 5.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getCanned() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/support/canned`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function CannedSidebar() {
  return null;
}

export default async function CannedPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/support/canned");
  }

  const data = await getCanned();

  return (
    <AdminShell
      sidebar={<CannedSidebar />}
      topbar={<AdminTopbar pageTitle="Canned Responses" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Canned Responses</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Pre-written responses for support agents.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Title</th>
                <th className="text-left py-3">Content</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.canned ?? []).map((c: { id: string; title: string; content: string; createdAt: string }) => (
                <tr key={c.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{c.id}</td>
                  <td className="py-3 font-mono-label">{c.title}</td>
                  <td className="py-3 font-mono-label text-[10px] truncate max-w-xs">{c.content}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.canned ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No canned responses yet.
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
