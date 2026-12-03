/**
 * WebServicers — /admin/smm/services (server page wrapper)
 * Fetches SMM services server-side and passes to client component.
 * Per 04-ADMIN-PANEL-SPEC.md Section 3.4 (SMM Manager).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import AdminSmmServicesClient from "./ServicesClient";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

export default async function AdminSmmServicesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/smm/services");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/smm/services`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });

  let services: Array<{
    id: string;
    externalId: string;
    name: string;
    category: string | null;
    priceUsd: number;
    min: number;
    max: number | null;
    isActive: boolean;
    provider: { id: string; name: string; marginPct: number };
  }> = [];

  if (res.ok) {
    const data = await res.json();
    services = data.services || [];
  }

  return (
    <AdminShell topbar={<AdminTopbar pageTitle="SMM Service Manager" />}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">SMM Service Manager</h1>
            <p className="text-[var(--ws-text-secondary)] mt-1">
              Create, edit, and toggle SMM services. Prices include provider margin markup.
            </p>
          </div>
          <a
            href="/admin/smm/providers"
            className="px-4 py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs hover:bg-[#4d55c2] transition-colors"
          >
            Providers &rarr;
          </a>
        </div>
        <AdminSmmServicesClient services={services} />
      </div>
    </AdminShell>
  );
}
