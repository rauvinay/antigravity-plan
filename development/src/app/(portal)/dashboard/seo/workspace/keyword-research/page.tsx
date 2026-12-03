/**
 * WebServicers — /dashboard/seo/workspace/keyword-research
 * Keyword research via querySeoWaterfall with 2x clickstream toggle.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface KeywordResearchProps {
  searchParams: Promise<{ projectId?: string; keyword?: string; country?: string; language?: string; clickstream?: string }>;
}

export default async function KeywordResearchPage({
  searchParams,
}: KeywordResearchProps) {
  const { projectId, keyword, country, language, clickstream } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/keyword-research");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (keyword) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/research`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ keyword, country: country ?? "US", language: language ?? "en", clickstream: clickstream === "on" }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="Keyword Research" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Keyword Research</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Research keyword opportunities with volume, KD, and CPC data.
          </p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 min-w-0">
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Keyword</label>
                <input
                  name="keyword"
                  type="text"
                  defaultValue={keyword ?? ""}
                  placeholder="e.g. coffee shop seo"
                  className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
                />
              </div>
              <div className="flex-1 min-w-0">
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Country</label>
                <input name="country" type="text" defaultValue={country ?? "US"} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div className="flex-1 min-w-0">
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Language</label>
                <input name="language" type="text" defaultValue={language ?? "en"} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  name="clickstream"
                  type="checkbox"
                  defaultChecked={clickstream === "on"}
                  className="rounded"
                />
                <span className="text-xs font-mono-label">2× Clickstream Data</span>
              </label>
              <button
                type="submit"
                className="px-6 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Research
              </button>
            </div>
          </form>
        </div>

        {data && keyword && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">{`Results for "${keyword}"`}</h2>
            <div className="flex gap-4 mb-4">
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]">Provider: {data.provider}</span>
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-border-container)]/20 text-[var(--ws-text-secondary)]">Cached: {String(data.cached)}</span>
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-border-container)]/20 text-[var(--ws-text-secondary)]">Clickstream: {clickstream === "on" ? "2×" : "1×"}</span>
            </div>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(data.data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
