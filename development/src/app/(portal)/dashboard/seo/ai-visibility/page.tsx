/**
 * WebServicers — /dashboard/seo/ai-visibility
 * AI visibility / prompt ranking across LLM providers.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface AiVisibilityProps {
  searchParams: Promise<{ prompt?: string }>;
}

export default async function AiVisibilityPage({
  searchParams,
}: AiVisibilityProps) {
  const { prompt } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/ai-visibility");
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
        body: JSON.stringify({ prompt }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="AI Visibility" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">AI Visibility</h1>
          <p className="text-[var(--ws-text-secondary)]">AI visibility across LLM providers.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="flex gap-2">
              <input
                name="prompt"
                type="text"
                defaultValue={prompt ?? ""}
                placeholder="e.g. best seo agency"
                className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Check
              </button>
            </div>
          </form>
        </div>

        {data && prompt && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">{`AI Visibility for "${prompt}"`}</h2>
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
