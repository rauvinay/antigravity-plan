/**
 * WebServicers — /dashboard/seo/workspace/prompt-explorer
 * Explore AI prompt research results from cache.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface PromptExplorerProps {
  searchParams: { projectId?: string };
}

export default async function PromptExplorerPage({
  searchParams,
}: PromptExplorerProps) {
  const { projectId } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/prompt-explorer");
  }

  let results = [];
  if (projectId) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/prompt-explorer?projectId=${encodeURIComponent(projectId)}`,
      { cache: "no-store", headers: { Cookie: `ws_session=${token}` } }
    );
    if (res.ok) {
      const d = await res.json();
      results = d.results ?? [];
    }
  }

  return (
    <DashboardShell pageTitle="Prompt Explorer" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Prompt Explorer</h1>
          <p className="text-[var(--ws-text-secondary)]">Explore AI prompt research results.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          {results.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                    <th className="text-left py-3">Cache Key</th>
                    <th className="text-left py-3">Provider</th>
                    <th className="text-right py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ws-border-container)]">
                  {results.map((r: { cacheKey: string; provider: string; createdAt: string }) => (
                    <tr key={r.cacheKey} className="text-[var(--ws-foreground)]">
                      <td className="py-3 font-mono-label text-[10px] truncate max-w-md">{r.cacheKey}</td>
                      <td className="py-3 font-mono-label text-[10px]">{r.provider}</td>
                      <td className="py-3 text-right font-mono-label text-[10px] text-[var(--ws-text-muted)]">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-[var(--ws-text-muted)]">No prompt research results yet.</p>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
