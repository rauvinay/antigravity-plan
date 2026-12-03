/**
 * WebServicers — /dashboard/seo/writer
 * AI content writer via Central Hub AI providers.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface WriterProps {
  searchParams: { prompt?: string };
}

export default async function WriterPage({
  searchParams,
}: WriterProps) {
  const { prompt } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/writer");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (prompt) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/ai-generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ prompt, type: "content" }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="AI Writer" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">AI Writer</h1>
          <p className="text-[var(--ws-text-secondary)]">AI-powered SEO content generation.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const formData = new FormData(form);
            const p = formData.get("prompt") as string;
            if (p) {
              const url = new URL(window.location.href);
              url.searchParams.set("prompt", p);
              window.history.pushState({}, "", url.toString());
              window.location.reload();
            }
          }}>
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Content Prompt</label>
            <textarea
              name="prompt"
              defaultValue={prompt ?? ""}
              placeholder="e.g. Write a 500-word blog post about local SEO for plumbers"
              rows={6}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
            >
              Generate
            </button>
          </form>
        </div>

        {data && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">Generated Content</h2>
            <div className="flex gap-4 mb-4">
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]">Provider: {(data as { provider?: string }).provider}</span>
              <span className="text-xs font-mono-label px-2 py-1 rounded bg-[var(--ws-border-container)]/20 text-[var(--ws-text-secondary)]">Cached: {String((data as { cached?: boolean }).cached)}</span>
            </div>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
