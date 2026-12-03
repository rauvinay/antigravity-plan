/**
 * WebServicers — /admin/customers/partners
 * Customer partners — separate from /admin/affiliates.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getPartners() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/customers/partners`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function PartnersSidebar() {
  return null;
}

export default async function PartnersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/partners");
  }

  const data = await getPartners();

  return (
    <AdminShell
      sidebar={<PartnersSidebar />}
      topbar={<AdminTopbar pageTitle="Customer Partners" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Customer Partners</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Customers with affiliate partner accounts — separate from affiliates page.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">User ID</th>
                <th className="text-left py-3">Email</th>
                <th className="text-left py-3">Name</th>
                <th className="text-left py-3">Referral Code</th>
                <th className="text-right py-3">Balance (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.partners ?? []).map((p: { id: string; email: string; name: string | null; affiliatePartner: { referralCode: string; balanceUsd: number } } | null) => (
                <tr key={p?.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{p?.id}</td>
                  <td className="py-3 font-mono-label">{p?.email}</td>
                  <td className="py-3 font-mono-label">{p?.name ?? "—"}</td>
                  <td className="py-3 font-mono-label text-[10px]">{p?.affiliatePartner?.referralCode ?? "—"}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${p?.affiliatePartner?.balanceUsd?.toFixed(2) ?? "0.00"}</td>
                </tr>
              ))}
              {(data?.partners ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No customer partners yet.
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
