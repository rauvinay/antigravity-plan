/**
 * WebServicers — /admin/products/addons
 * Product addons management.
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

function AddonsSidebar() {
  return null;
}

export default async function AddonsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/products/addons");
  }

  const data = await getProducts();

  return (
    <AdminShell
      sidebar={<AddonsSidebar />}
      topbar={<AdminTopbar pageTitle="Addons" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Addons</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Product addons — optional extras with individual pricing.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Product</th>
                <th className="text-left py-3">Name</th>
                <th className="text-right py-3">Price</th>
                <th className="text-center py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.products ?? []).flatMap((p: { id: string; name: string; addons: Array<{ id: string; name: string; price: number; isActive: boolean }> } | null) =>
                (p?.addons ?? []).map((addon) => (
                  <tr key={addon.id} className="text-[var(--ws-foreground)]">
                    <td className="py-3 font-mono-label text-[10px]">{addon.id}</td>
                    <td className="py-3 font-mono-label">{p?.name ?? "—"}</td>
                    <td className="py-3 font-mono-label">{addon.name}</td>
                    <td className="py-3 text-right font-mono-label text-[10px]">${addon.price?.toFixed(2) ?? "0.00"}</td>
                    <td className="py-3 text-center">
                      <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${addon.isActive ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                        {addon.isActive ? "Yes" : "No"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
              {(data?.products ?? []).length === 0 || (data?.products ?? []).every((p: { addons: unknown[] } | null) => (p?.addons ?? []).length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No addons yet.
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
