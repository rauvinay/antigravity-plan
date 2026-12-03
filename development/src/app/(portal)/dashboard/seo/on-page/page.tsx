/**
 * WebServicers — /dashboard/seo/on-page
 * On-page SEO analysis via querySeoWaterfall.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3 (direct SEO tools).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface OnPageProps {
  searchParams: Promise<{ url?: string }>;
}

export default async function OnPagePage({
  searchParams,
}: OnPageProps) {
  const { url } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/on-page");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (url) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/audit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ targetUrl: url }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="On-Page SEO" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">On-Page SEO</h1>
          <p className="text-[var(--ws-text-secondary)]">On-page SEO analysis.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="flex gap-2">
              <input
                name="url"
                type="text"
                defaultValue={url ?? ""}
                placeholder="https://example.com/page"
                className="flex-1 px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
              >
                Analyze
              </button>
            </div>
          </form>
        </div>

        {data && url && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">{`On-Page Data for "${url}"`}</h2>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(data.data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
