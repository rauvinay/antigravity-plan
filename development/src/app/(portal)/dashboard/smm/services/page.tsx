/**
 * WebServicers — /dashboard/smm/services
 * Active SMM services catalog with retail pricing (admin markup applied).
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#6 SMM Services).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function SmmServicesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/smm/services");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/smm/services`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let services: Array<{
    id: string;
    externalId: string;
    name: string;
    category: string;
    type: string;
    min: number;
    max: number | null;
    priceUsd: number;
    provider: string;
    providerId: string;
  }> = [];

  if (res.ok) {
    const data = await res.json();
    services = data.services || [];
  }

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  // Group by category
  const grouped: Record<string, typeof services> = {};
  for (const s of services) {
    const cat = s.category || "Uncategorized";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(s);
  }

  return (
    <DashboardShell pageTitle="SMM Services" user={topbarUser}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">SMM Services</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Browse and order social media marketing services. Live catalog from PerfectPanel.
            </p>
          </div>
          <Link
            href="/dashboard/smm/new-order"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors"
          >
            New Order &rarr;
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category} className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
              <div className="p-4 border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                <h2 className="text-lg font-bold">{category}</h2>
              </div>
              <div className="divide-y divide-[var(--ws-border-container)]">
                {items.map((svc) => (
                  <div key={svc.id} className="p-4 flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-base">{svc.name}</h3>
                      <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">
                        {svc.externalId} &bull; {svc.provider}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[var(--ws-text-muted)]">
                        <span>Min: {svc.min}</span>
                        {svc.max && <span>Max: {svc.max}</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{svc.priceUsd.toFixed(2)} USD</p>
                      <Link
                        href={`/dashboard/smm/new-order?service=${svc.id}`}
                        className="mt-2 w-full py-2 rounded-[var(--radius-control)] border border-[var(--ws-brand-mint)] text-[var(--ws-brand-mint)] text-xs font-mono-label text-center hover:bg-[var(--ws-brand-mint)]/10 transition-colors"
                      >
                        Order
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
