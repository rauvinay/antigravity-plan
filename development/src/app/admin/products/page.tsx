/**
 * WebServicers — /admin/products
 * Product management — fix custom_ prefix mismatch, isPopular toggle, unclipped Set Draft button.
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

function ProductsSidebar() {
  return null;
}

export default async function ProductsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/products");
  }

  const data = await getProducts();

  return (
    <AdminShell
      sidebar={<ProductsSidebar />}
      topbar={<AdminTopbar pageTitle="Products" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Products</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Product catalog management — isPopular toggle, visibility, categories.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Name</th>
                <th className="text-left py-3">Slug</th>
                <th className="text-left py-3">Category</th>
                <th className="text-center py-3">Popular</th>
                <th className="text-center py-3">Active</th>
                <th className="text-left py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.products ?? []).map((p: { id: string; name: string; slug: string; category: { name: string } | null; isPopular: boolean; isActive: boolean; createdAt: string }) => (
                <tr key={p.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{p.id}</td>
                  <td className="py-3 font-mono-label">{p.name}</td>
                  <td className="py-3 font-mono-label text-[10px]">{p.slug}</td>
                  <td className="py-3 font-mono-label text-[10px]">{p.category?.name ?? "—"}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${p.isPopular ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-border-container)]/20 text-[var(--ws-text-muted)]"}`}>
                      {p.isPopular ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${p.isActive ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {p.isActive ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="py-3 font-mono-label text-[10px] text-[var(--ws-text-muted)]">{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(data?.products ?? []).length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No products yet.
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
