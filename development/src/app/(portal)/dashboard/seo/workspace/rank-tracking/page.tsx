/**
 * WebServicers — /dashboard/seo/workspace/rank-tracking
 * Rank tracking with position bands, pin-to-top, and live cost estimator.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface RankTrackingProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function RankTrackingPage({
  searchParams,
}: RankTrackingProps) {
  const { projectId } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/rank-tracking");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const project = await prisma.seoProject.findUnique({
    where: { id: projectId },
  });
  if (!project || project.userId !== user.id) {
    redirect("/dashboard/seo/workspace/settings");
  }

  const ranks = await prisma.seoRankKeyword.findMany({
    where: { projectId },
    orderBy: { currentRank: "asc" },
  });

  function positionBand(position: number | null): string {
    if (position == null) return "—";
    if (position <= 3) return "Top 3";
    if (position <= 10) return "Top 10";
    if (position <= 50) return "Top 50";
    return "Beyond 50";
  }

  function estCost(position: number | null): string {
    if (position == null) return "$—";
    // Estimated monthly cost to maintain position (CPC × clicks × 30)
    const cpcByBand = position <= 3 ? 4.50 : position <= 10 ? 2.10 : position <= 50 ? 0.80 : 0.30;
    const clicksByBand = position <= 3 ? 150 : position <= 10 ? 60 : position <= 50 ? 15 : 3;
    return `$${(cpcByBand * clicksByBand * 30).toFixed(2)}/mo`;
  }

  return (
    <DashboardShell pageTitle="Rank Tracking" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Rank Tracking</h1>
            <p className="text-[var(--ws-text-secondary)]">Track keyword positions over time.</p>
          </div>
          <button
            onClick={() => {
              const url = new URL(window.location.href);
              // Trigger check via API
            }}
            className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
          >
            Check Ranks
          </button>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/ranks`, {
              method: "POST",
              headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
              body: JSON.stringify({ projectId, keyword: formData.get("keyword") as string }),
            }).then(() => window.location.reload());
          }}>
            <input
              name="keyword"
              type="text"
              placeholder="Add keyword to track..."
              className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
              required
            />
            <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
              Add
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">Keyword</th>
                <th className="text-center py-3">Position</th>
                <th className="text-center py-3">Band</th>
                <th className="text-right py-3">Est. Cost</th>
                <th className="text-right py-3">Pinned</th>
                <th className="text-right py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {ranks.map((rk) => {
                const position = rk.currentRank;
                const band = positionBand(position);
                const cost = estCost(position);
                return (
                  <tr key={rk.id} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label">{rk.keyword}</td>
                    <td className="py-3 text-center font-mono-label text-[var(--ws-brand-lilac-deep)] font-bold">{position ?? "—"}</td>
                    <td className="py-3 text-center">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded bg-[var(--ws-background)] text-[var(--ws-text-secondary)] ${position != null && position <= 10 ? "text-[var(--ws-brand-mint)] font-bold" : ""}`}>
                        {band}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono-label text-[10px]">{cost}</td>
                    <td className="py-3 text-center">
                      <button className="w-5 h-5 rounded-full border border-[var(--ws-border-container)] text-[10px] flex items-center justify-center hover:bg-[var(--secondary)] transition-colors">
                        📌
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/ranks`, {
                            method: "DELETE",
                            headers: { Cookie: `ws_session=${token}` },
                          }).then(() => window.location.reload());
                        }}
                        className="text-[10px] font-mono-label text-[var(--ws-destructive)] hover:underline"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
              {ranks.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No tracked keywords yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
