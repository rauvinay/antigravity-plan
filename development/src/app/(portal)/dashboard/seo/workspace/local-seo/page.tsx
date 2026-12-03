/**
 * WebServicers — /dashboard/seo/workspace/local-seo
 * Local SEO metrics via querySeoWaterfall.
 * Per 03-USER-DASHBOARD-SPEC.md Section 3.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface LocalSeoProps {
  searchParams: Promise<{ projectId?: string; businessName?: string; address?: string; city?: string; state?: string; zipCode?: string }>;
}

export default async function LocalSeoPage({
  searchParams,
}: LocalSeoProps) {
  const { projectId, businessName, address, city, state, zipCode } = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/seo/workspace/local-seo");
  }

  let data: { provider?: string; cached?: boolean; data?: unknown } | null = null;

  if (businessName && city) {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/seo/local-seo`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `ws_session=${token}`,
        },
        body: JSON.stringify({ businessName, address: address ?? "", city, state: state ?? undefined, zipCode: zipCode ?? undefined, country: "US" }),
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  }

  return (
    <DashboardShell pageTitle="Local SEO" user={{ id: user.id, name: user.name, email: user.email, role: user.role, walletBalance: user.walletBalance, currencyCode: user.currencyCode }}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Local SEO</h1>
          <p className="text-[var(--ws-text-secondary)]">Local pack rankings and citation consistency.</p>
        </div>

        <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
          <form action="" method="GET">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Business Name</label>
                <input name="businessName" type="text" defaultValue={businessName ?? ""} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Address</label>
                <input name="address" type="text" defaultValue={address ?? ""} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">City</label>
                <input name="city" type="text" defaultValue={city ?? ""} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">State</label>
                <input name="state" type="text" defaultValue={state ?? ""} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div>
                <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">ZIP</label>
                <input name="zipCode" type="text" defaultValue={zipCode ?? ""} className="w-full px-3 py-2 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
              </div>
              <div className="flex items-end">
                <button type="submit" className="w-full px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
                  Check
                </button>
              </div>
            </div>
          </form>
        </div>

        {data && businessName && (
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <h2 className="text-lg font-bold mb-4">{`Results for "${businessName}"`}</h2>
            <pre className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-[10px] font-mono-label overflow-x-auto">
              {JSON.stringify(data.data, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
