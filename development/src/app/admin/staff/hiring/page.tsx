/**
 * WebServicers — /admin/staff/hiring
 * Staff hiring pipeline.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getHiring() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/staff/hiring`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function HiringSidebar() {
  return null;
}

export default async function HiringPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/staff/hiring");
  }

  const data = await getHiring();

  return (
    <AdminShell
      sidebar={<HiringSidebar />}
      topbar={<AdminTopbar pageTitle="Staff Hiring" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Staff Hiring</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Staff hiring pipeline and candidate management.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Position</th>
                <th className="text-left py-3">Status</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.hiring ?? []).map((h: { id: string; position: string; status: string; createdAt: string }) => (
                <tr key={h.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{h.id}</td>
                  <td className="py-3 font-mono-label">{h.position}</td>
                  <td className="py-3 font-mono-label text-[10px]">{h.status}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(h.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.hiring ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No hiring pipeline entries yet.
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
