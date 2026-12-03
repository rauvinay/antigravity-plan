/**
 * WebServicers — /admin/customers/gdpr
 * GDPR data erasure and consent management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getGdpr() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/gdpr`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function GdprSidebar() {
  return null;
}

export default async function GdprPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/gdpr");
  }

  const data = await getGdpr();

  return (
    <AdminShell
      sidebar={<GdprSidebar />}
      topbar={<AdminTopbar pageTitle="GDPR" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">GDPR</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          GDPR data erasure and consent management.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Email</th>
                <th className="text-left py-3">Name</th>
                <th className="text-center py-3">Consent</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.users ?? []).map((u: { id: string; email: string; name: string | null; gdprConsent: boolean; gdprConsentedAt: string | null; status: string; createdAt: string }) => (
                <tr key={u.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{u.id}</td>
                  <td className="py-3 font-mono-label">{u.email}</td>
                  <td className="py-3 font-mono-label">{u.name ?? "—"}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${u.gdprConsent ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {u.gdprConsent ? "Given" : "Not Given"}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${u.status === "ACTIVE" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.users ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No users yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-[var(--ws-radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-6">
          <h2 className="font-semibold mb-4">Data Erasure</h2>
          <p className="text-[var(--ws-text-muted)] text-xs mb-4">
            Permanently erase a user&apos;s personal data per GDPR right to erasure.
          </p>
          <div className="space-y-3">
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">User ID</label>
            <input
              type="text"
              placeholder="Enter user ID..."
              className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <button
              className="px-4 py-2 bg-[var(--ws-destructive)] text-white font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:opacity-90 transition-colors"
            >
              Erase Data
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
