/**
 * WebServicers — /admin/billing/approvals
 * Financial approval requests — dual-authorization queue.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getApprovals() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/billing/approvals`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function ApprovalsSidebar() {
  return null;
}

export default async function ApprovalsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/billing/approvals");
  }

  const data = await getApprovals();

  return (
    <AdminShell
      sidebar={<ApprovalsSidebar />}
      topbar={<AdminTopbar pageTitle="Billing Approvals" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Financial Approvals</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Dual-authorization approval queue for refunds, payouts, discounts, credit adjustments.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Type</th>
                <th className="text-right py-3">Amount</th>
                <th className="text-left py-3">Target</th>
                <th className="text-center py-3">Status</th>
                <th className="text-left py-3">Requested By</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.approvals ?? []).map((a: { id: string; requestType: string; amountUsd: number; currencyCode: string; targetId: string; targetType: string; status: string; requestedBy: string; createdAt: string }) => (
                <tr key={a.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{a.id}</td>
                  <td className="py-3 font-mono-label text-[10px]">{a.requestType}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">${a.amountUsd?.toFixed(2) ?? "0.00"} {a.currencyCode}</td>
                  <td className="py-3 font-mono-label text-[10px]">{a.targetType}:{a.targetId}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${a.status === "approved" ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : a.status === "rejected" ? "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px]">{a.requestedBy}</td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(a.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.approvals ?? []).length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No pending approvals.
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
