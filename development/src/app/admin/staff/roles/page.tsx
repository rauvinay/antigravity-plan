/**
 * WebServicers — /admin/staff/roles
 * Staff role management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getRoles() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/staff/roles`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function RolesSidebar() {
  return null;
}

export default async function RolesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/staff/roles");
  }

  const data = await getRoles();

  return (
    <AdminShell
      sidebar={<RolesSidebar />}
      topbar={<AdminTopbar pageTitle="Staff Roles" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Staff Roles</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          RBAC roles and permissions for staff members.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Role</th>
                <th className="text-left py-3">Modules</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.roles ?? []).map((role: string) => (
                <tr key={role} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label">{role}</td>
                  <td className="py-3 font-mono-label text-[10px]">support_helpdesk, billing_wallet, products_store</td>
                </tr>
              ))}
              {(data?.roles ?? []).length === 0 && (
                <tr>
                  <td colSpan={2} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No roles defined yet.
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
