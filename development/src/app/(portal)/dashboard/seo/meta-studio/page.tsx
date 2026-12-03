/**
 * WebServicers — /dashboard/seo/meta-studio
 * Meta title and description studio.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface MetaStudioProps {
  searchParams: { url?: string };
}

export default async function MetaStudioPage({
  searchParams,
}: MetaStudioProps) {
  const { url } = searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/meta-studio");
  }

  return (
    <DashboardShell pageTitle="Meta Studio" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Meta Studio</h1>
          <p className="text-[var(--ws-text-secondary)]">Meta title and description editor.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <div className="space-y-4">
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">URL</label>
            <input
              type="text"
              defaultValue={url ?? ""}
              placeholder="https://example.com/page"
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1 mt-4">Meta Title (max 60 chars)</label>
            <input
              type="text"
              defaultValue=""
              placeholder="Enter meta title..."
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1 mt-4">Meta Description (max 160 chars)</label>
            <textarea
              defaultValue=""
              placeholder="Enter meta description..."
              rows={3}
              className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
            />
            <div className="mt-4 flex gap-2">
              <button
                className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Preview
              </button>
              <button
                className="px-4 py-2 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-mono-label text-xs rounded-[var(--radius-control)] hover:opacity-90 transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
