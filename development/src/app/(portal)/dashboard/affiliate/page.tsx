/**
 * WebServicers — /dashboard/affiliate
 * Affiliate & reseller dashboard — user-scoped /api/affiliates/me.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#10 Affiliate).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function AffiliatePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/affiliate");
  }

  const partner = await prisma.affiliatePartner.findUnique({
    where: { userId: user.id },
    include: {
      payouts: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      referrals: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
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
    <DashboardShell pageTitle="Affiliate & Reseller" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Affiliate & Reseller</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Your referral program dashboard.
            </p>
          </div>
        </div>

        {!partner ? (
          <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] p-12 text-center">
            <h2 className="text-xl font-bold mb-4">Not an affiliate yet</h2>
            <p className="text-[var(--ws-text-secondary)] mb-6">
              Apply to become an affiliate partner and earn commissions on referrals.
            </p>
            <button
              className="px-6 py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
            >
              Apply for Affiliate Program
            </button>
          </div>
        ) : (
          <>
            {/* Affiliate summary cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
                <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Referral Code</p>
                <p className="text-2xl font-bold mt-2 font-mono-label">{partner.referralCode}</p>
              </div>
              <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
                <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Commission Rate</p>
                <p className="text-2xl font-bold mt-2">{partner.commissionPct.toString()}%</p>
              </div>
              <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
                <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">Balance</p>
                <p className="text-2xl font-bold mt-2 text-[var(--ws-brand-mint)]">USD {partner.balanceUsd.toString()}</p>
              </div>
            </div>

            {/* Referrals */}
            <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
              <div className="p-6 border-b border-[var(--ws-border-container)]">
                <h2 className="text-xl font-bold mb-2">Recent Referrals</h2>
              </div>
              {(partner.referrals.length ?? 0) > 0 ? (
                <div className="divide-y divide-[var(--ws-border-container)]">
                  {partner.referrals.map((ref) => (
                    <div key={ref.id} className="p-6 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-base">Order #{ref.orderId.slice(-8)}</h3>
                        <p className="text-sm text-[var(--ws-text-secondary)]">
                          Commission: USD {ref.commissionUsd.toString()}
                        </p>
                      </div>
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        ref.status === "approved"
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                      }`}>
                        {ref.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-[var(--ws-text-muted)]">No referrals yet.</p>
                </div>
              )}
            </div>

            {/* Payouts */}
            <div className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
              <div className="p-6 border-b border-[var(--ws-border-container)]">
                <h2 className="text-xl font-bold mb-2">Payouts</h2>
              </div>
              {(partner.payouts.length ?? 0) > 0 ? (
                <div className="divide-y divide-[var(--ws-border-container)]">
                  {partner.payouts.map((p) => (
                    <div key={p.id} className="p-6 flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-base">Payout</h3>
                        <p className="text-sm text-[var(--ws-text-secondary)]">
                          USD {p.amountUsd.toString()}
                        </p>
                      </div>
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                        p.status === "paid"
                          ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                          : "bg-[var(--secondary)]/20 text-[var(--ws-text-secondary)]"
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-[var(--ws-text-muted)]">No payouts yet.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
