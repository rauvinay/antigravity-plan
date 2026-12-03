/**
 * WebServicers — /dashboard/sub-accounts
 * Sub-account CRUD with login/RBAC enforcement.
 * Authenticated only — unauthenticated /api/user/sub-accounts returns 401.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#11 Sub-Accounts).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function SubAccountsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/sub-accounts");
  }

  const subAccounts = await prisma.subAccount.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  return (
    <DashboardShell pageTitle="Sub-Accounts" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Sub-Accounts</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Manage sub-accounts for team members or staff.
            </p>
          </div>
        </div>

        <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
          <div className="p-6 border-b border-[var(--ws-border-container)]">
            <h2 className="text-xl font-bold mb-2">Sub-Accounts ({subAccounts.length ?? 0})</h2>
          </div>
          <div className="divide-y divide-[var(--ws-border-container)]">
            {(subAccounts.length ?? 0) > 0 ? (
              subAccounts.map((sa) => (
                <div key={sa.id} className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-base">{sa.name || sa.email}</h3>
                    <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">
                      {sa.email} &bull; {sa.role}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                      sa.isActive
                        ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                        : "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                    }`}>
                      {sa.isActive ? "Active" : "Inactive"}
                    </span>
                    {sa.lastLoginAt && (
                      <span className="text-[10px] font-mono-label text-[var(--ws-text-muted)]">
                        Last login: {new Date(sa.lastLoginAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <p className="text-[var(--ws-text-muted)]">No sub-accounts yet.</p>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-lg">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-xl font-bold mb-4">Create Sub-Account</h2>
            <form className="space-y-4" action="/api/user/sub-accounts" method="POST">
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-mono-label text-[var(--ws-text-secondary)]">
                  Role
                </label>
                <select
                  name="role"
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                >
                  <option value="user">User</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
              >
                Create Sub-Account
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
