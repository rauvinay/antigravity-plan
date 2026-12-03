/**
 * WebServicers — /dashboard/seo/workspace/prompt-research
 * AI-powered keyword research via Central Hub AI providers.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface PromptResearchProps {
  searchParams: Promise<{ projectId?: string; prompt?: string; context?: string }>;
}

export default async function PromptResearchPage({
  searchParams,
}: PromptResearchProps) {
  const { projectId, prompt, context } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/prompt-research");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (prompt) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/prompt-research`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ prompt, context: context ?? undefined }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="Prompt Research" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Prompt Research</h1>
          <p className="text-[var(--ws-text-secondary)]">AI-powered keyword research via Central Hub AI providers.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="space-y-4">
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Prompt</label>
              <input name="prompt" type="text" defaultValue={prompt ?? ""} placeholder="e.g. best coffee shops in Seattle" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Context (optional)</label>
              <input name="context" type="text" defaultValue={context ?? ""} placeholder="e.g. local SEO, mobile-first" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
                Research
              </button>
            </div>
          </form>
        </div>

        {data && prompt && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">{`Results for "${prompt}"`}</h2>
            <div className="flex gap-4 mb-4">
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]">Provider: {data.provider}</span>
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-border-container)]/20 text-[var(--ws-text-secondary)]">Cached: {String(data.cached)}</span>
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
