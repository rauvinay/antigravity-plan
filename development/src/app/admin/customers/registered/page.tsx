/**
 * WebServicers — /admin/customers/registered
 * Registered customers (role: USER only) — isolated from staff.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getRegistered() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/customers/registered`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function RegisteredSidebar() {
  return null;
}

export default async function RegisteredPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/registered");
  }

  const data = await getRegistered();

  return (
    <AdminShell
      sidebar={<RegisteredSidebar />}
      topbar={<AdminTopbar pageTitle="Registered Customers" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Registered Customers</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          USER-role customers only — isolated from staff accounts.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Email</th>
                <th className="text-left py-3">Name</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Wallet</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.customers ?? []).map((c: { id: string; email: string; name: string | null; status: string; walletBalance: number; currencyCode: string; createdAt: string }) => (
                <tr key={c.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{c.id}</td>
                  <td className="py-3 font-mono-label">{c.email}</td>
                  <td className="py-3 font-mono-label">{c.name ?? "—"}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${c.status === "ACTIVE" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px]">${c.walletBalance?.toFixed(2) ?? "0.00"} {c.currencyCode}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.customers ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No registered customers yet.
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
