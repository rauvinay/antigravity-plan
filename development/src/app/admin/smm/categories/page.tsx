/**
 * WebServicers — /admin/smm/categories
 * SMM Service Categories view — groups services by category for admin browsing.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function AdminSmmCategoriesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/smm/categories");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/smm/services`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let services: Array<{ id: string; name: string; category: string | null; isActive: boolean; priceUsd: number }> = [];
  if (res.ok) {
    const data = await res.json();
    services = data.services || [];
  }

  // Group by category
  const grouped: Record<string, typeof services> = {};
  for (const s of services) {
    const cat = s.category || "Uncategorized";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(s);
  }

  return (
    <AdminShell topbar={<AdminTopbar pageTitle="SMM Categories" />}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">SMM Categories</h1>
            <p className="text-[var(--ws-text-secondary)] mt-1">
              Browse SMM services grouped by category.
            </p>
          </div>
          <Link
            href="/admin/smm/services"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
          >
            Service Manager &rarr;
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category} className="rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] overflow-hidden">
              <div className="p-4 border-b border-[var(--ws-border-container)] bg-[var(--ws-background)]">
                <h2 className="text-lg font-bold">{category}</h2>
                <p className="text-xs text-[var(--ws-text-muted)] font-mono-label">{items.length} service{(items.length !== 1 ? "s" : "")}</p>
              </div>
              <div className="divide-y divide-[var(--ws-border-container)]">
                {items.map((svc) => (
                  <div key={svc.id} className="p-4 flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-base">{svc.name}</h3>
                      <p className="text-sm text-[var(--ws-text-secondary)] font-mono-label">${svc.priceUsd.toFixed(2)} USD</p>
                    </div>
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${
                      svc.isActive
                        ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]"
                        : "bg-[var(--ws-text-muted)]/10 text-[var(--ws-text-muted)]"
                    }`}>
                      {svc.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
