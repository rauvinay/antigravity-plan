/**
 * WebServicers — /admin/customers/kyc
 * KYC document management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getKyc() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/kyc`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function KycSidebar() {
  return null;
}

export default async function KycPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/customers/kyc");
  }

  const data = await getKyc();

  return (
    <AdminShell
      sidebar={<KycSidebar />}
      topbar={<AdminTopbar pageTitle="KYC" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">KYC Documents</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Know Your Customer document verification and management.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">User</th>
                <th className="text-left py-3">Document Type</th>
                <th className="text-left py-3">Document Number</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.kycDocuments ?? []).map((k: { id: string; user: { email: string; name: string | null }; documentType: string; documentNumber: string | null; status: string; createdAt: string }) => (
                <tr key={k.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{k.id}</td>
                  <td className="py-3 font-mono-label">{k.user.email}</td>
                  <td className="py-3 font-mono-label text-[10px]">{k.documentType}</td>
                  <td className="py-3 font-mono-label text-[10px]">{k.documentNumber ?? "—"}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${k.status === "approved" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : k.status === "rejected" ? "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]" : "bg-[var(--ws-brand-lilac-deep)]/10 text-[var(--ws-brand-lilac-deep)]"}`}>
                      {k.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(k.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.kycDocuments ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No KYC documents yet.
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
