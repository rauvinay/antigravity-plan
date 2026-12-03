/**
 * WebServicers — /admin/affiliates
 * Affiliate partners list — separate from /admin/customers/partners.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getAffiliates() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/affiliates`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function AffiliatesSidebar() {
  return null;
}

export default async function AffiliatesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/affiliates");
  }

  const data = await getAffiliates();

  return (
    <AdminShell
      sidebar={<AffiliatesSidebar />}
      topbar={<AdminTopbar pageTitle="Affiliates" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Affiliate Partners</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Affiliate partners — separate from customer partners page.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Partner ID</th>
                <th className="text-left py-3">User</th>
                <th className="text-left py-3">Referral Code</th>
                <th className="text-right py-3">Commission %</th>
                <th className="text-right py-3">Balance (USD)</th>
                <th className="text-center py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.affiliates ?? []).map((a: { id: string; user: { email: string; name: string | null }; referralCode: string; commissionPct: number; balanceUsd: number; isActive: boolean; createdAt: string }) => (
                <tr key={a.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{a.id}</td>
                  <td className="py-3 font-mono-label">{a.user.email}</td>
                  <td className="py-3 font-mono-label text-[10px]">{a.referralCode}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">{a.commissionPct}%</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${a.balanceUsd?.toFixed(2) ?? "0.00"}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${a.isActive ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {a.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
              {(data?.affiliates ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No affiliate partners yet.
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
