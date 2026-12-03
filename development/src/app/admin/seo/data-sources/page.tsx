/**
 * WebServicers — /admin/seo/data-sources
 * SEO data source management — capability waterfall + advertising metrics toggles.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { redirect } from "next/navigation";

function DataSourcesSidebar() {
  return null;
}

export default async function DataSourcesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/seo/data-sources");
  }

  const integrations = await prisma.integration.findMany({
    where: {
      category: { in: ["seo", "ai"] },
    },
    orderBy: { updatedAt: "asc" },
  });

  return (
    <AdminShell
      sidebar={<DataSourcesSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Data Sources" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Data Sources</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Manage SEO data provider capabilities and advertising metrics toggles.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
            <h2 className="font-semibold mb-3">Capability Waterfall</h2>
            <div className="space-y-2">
              {integrations.length > 0 ? (
                integrations.map((i) => (
                  <div key={i.slug} className="flex items-center justify-between p-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)]">
                    <span className="text-xs font-mono-label">{i.slug}</span>
                    <span className={`text-xs font-mono-label ${i.isEnabled ? "text-[var(--ws-brand-mint)]" : "text-[var(--muted-foreground)]"}`}>
                      {i.isEnabled ? "enabled" : "disabled"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-[var(--muted-foreground)] text-xs">
                  No SEO/AI integrations configured.
                </div>
              )}
            </div>
          </div>
          <div className="rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
            <h2 className="font-semibold mb-3">Advertising Metrics Toggles</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-xs font-mono-label">Include Ads Data</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-xs font-mono-label">Competitor Ad Intelligence</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-xs font-mono-label">SERP Feature Tracking</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-xs font-mono-label">Ad Spend Estimates</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
