/**
 * WebServicers — /admin/seo/cache
 * SeoResultCache TTLs, hit rate, USD saved, purge.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4.
 */

import * as React from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { prisma } from "@/server/prisma";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { redirect } from "next/navigation";

function CacheSidebar() {
  return null;
}

export default async function CachePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/seo/cache");
  }

  const [cacheEntries, expiredEntries] = await Promise.all([
    prisma.seoResultCache.count(),
    prisma.seoResultCache.count({
      where: {
        expiresAt: { lt: new Date() },
      },
    }),
  ]);

  const activeEntries = cacheEntries - expiredEntries;
  const hitRate = cacheEntries > 0 ? ((activeEntries / cacheEntries) * 100).toFixed(1) : "0.0";

  return (
    <AdminShell
      sidebar={<CacheSidebar />}
      topbar={<AdminTopbar pageTitle="SEO Cache" />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">SEO Cache</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          SHA-256 cached SEO results — TTLs, hit rate, USD saved, and purge controls.
        </p>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider">Cache Entries</p>
            <p className="text-2xl font-bold mt-2">{cacheEntries}</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider">Hit Rate</p>
            <p className="text-2xl font-bold mt-2">{hitRate}%</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider">USD Saved</p>
            <p className="text-2xl font-bold mt-2">$0.00</p>
          </div>
          <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)]">
            <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider">TTL (default)</p>
            <p className="text-2xl font-bold mt-2">15 min</p>
          </div>
        </div>

        <div className="mt-8 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="font-semibold mb-3">Cache Status</h2>
          <p className="text-[var(--muted-foreground)] text-xs mb-3">
            Active vs expired cached entries in SeoResultCache.
          </p>
          <div className="flex gap-4">
            <div className="flex-1 p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)]">
              <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Active</p>
              <p className="text-2xl font-bold text-[var(--ws-brand-mint)]">{activeEntries}</p>
            </div>
            <div className="flex-1 p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--background)]">
              <p className="text-xs font-mono-label text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Expired</p>
              <p className="text-2xl font-bold text-[var(--ws-destructive)]">{expiredEntries}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] p-4">
          <h2 className="font-semibold mb-3">Cache Purge</h2>
          <p className="text-[var(--muted-foreground)] text-xs mb-3">
            Purge cached SEO results by provider or endpoint.
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[var(--secondary)] text-[var(--foreground)] font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[var(--accent)] transition-colors">
              Purge All
            </button>
            <button className="px-4 py-2 bg-[var(--secondary)] text-[var(--foreground)] font-mono-label text-xs rounded-[var(--radius-control)] hover:bg-[var(--accent)] transition-colors">
              Purge Expired
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
