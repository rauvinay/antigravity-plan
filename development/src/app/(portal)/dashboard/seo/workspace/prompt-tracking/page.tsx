/**
 * WebServicers — /dashboard/seo/workspace/prompt-tracking
 * Track AI prompt visibility rankings over time.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface PromptTrackingProps {
  searchParams: Promise<{ projectId?: string; prompt?: string; aiModel?: string }>;
}

export default async function PromptTrackingPage({
  searchParams,
}: PromptTrackingProps) {
  const { projectId, prompt, aiModel } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/prompt-tracking");
  }

  if (!projectId) {
    redirect("/dashboard/seo/workspace/settings");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (prompt) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/prompt-tracking`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ projectId, prompt, aiModel: aiModel ?? undefined }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="Prompt Tracking" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Prompt Tracking</h1>
          <p className="text-[var(--ws-text-secondary)]">Track AI visibility for your prompts over time.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="space-y-4">
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Prompt</label>
              <input name="prompt" type="text" defaultValue={prompt ?? ""} placeholder="e.g. WebServicers SEO agency" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">AI Model (optional)</label>
              <input name="aiModel" type="text" defaultValue={aiModel ?? ""} placeholder="e.g. gpt-4" className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
                Track
              </button>
            </div>
          </form>
        </div>

        {data && prompt && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">Tracking Result</h2>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(data.data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
