/**
 * WebServicers — /admin/products/packages
 * Product packages management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getProducts() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/products`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function PackagesSidebar() {
  return null;
}

export default async function PackagesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/products/packages");
  }

  const data = await getProducts();

  return (
    <AdminShell
      sidebar={<PackagesSidebar />}
      topbar={<AdminTopbar pageTitle="Packages" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Packages</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Product packages — billing cycles, pricing, default selection.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Product</th>
                <th className="text-left py-3">Name</th>
                <th className="text-right py-3">Price</th>
                <th className="text-center py-3">Cycle</th>
                <th className="text-center py-3">Default</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.products ?? []).flatMap((p: { id: string; name: string; packages: Array<{ id: string; name: string; price: number; billingCycle: string; isDefault: boolean; isActive: boolean }> } | null) =>
                (p?.packages ?? []).map((pkg) => (
                  <tr key={pkg.id} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label text-[10px]">{pkg.id}</td>
                    <td className="py-3 font-mono-label">{p?.name ?? "—"}</td>
                    <td className="py-3 font-mono-label">{pkg.name}</td>
                    <td className="py-3 text-right font-mono-label text-[10px]">${pkg.price?.toFixed(2) ?? "0.00"}</td>
                    <td className="py-3 text-center font-mono-label text-[10px]">{pkg.billingCycle}</td>
                    <td className="py-3 text-center">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${pkg.isDefault ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                        {pkg.isDefault ? "Yes" : "No"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
              {(data?.products ?? []).length === 0 || (data?.products ?? []).every((p: { packages: unknown[] } | null) => (p?.packages ?? []).length === 0) && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No packages yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
