/**
 * WebServicers — /admin/smm/providers (server page wrapper)
 * Fetches SMM providers server-side and passes to client component.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager — Providers).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import AdminSmmProvidersClient from "./ProvidersClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function AdminSmmProvidersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/smm/providers");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/smm/providers`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let providers: Array<{
    id: string;
    name: string;
    apiUrl: string;
    apiKeyEnc: string | null;
    hasApiKey: boolean;
    balanceUsd: string;
    isEnabled: boolean;
    marginPct: string;
    serviceCount: number;
    orderCount: number;
  }> = [];

  if (res.ok) {
    const data = await res.json();
    providers = data.providers || [];
  }

  return (
    <AdminShell topbar={<AdminTopbar pageTitle="SMM Providers & APIs" />}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">SMM Providers & APIs</h1>
            <p className="text-[var(--ws-text-secondary)] mt-1">
              Manage SMM panel providers directly (exempted from Central Integration Hub). Live balance test via PerfectPanel action=balance.
            </p>
          </div>
          <a
            href="/admin/smm/import"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
          >
            Import Services &rarr;
          </a>
        </div>
        <AdminSmmProvidersClient providers={providers} />
      </div>
    </AdminShell>
  );
}
