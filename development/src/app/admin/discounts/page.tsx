/**
 * WebServicers — /admin/discounts
 * Discount management.
 * Per 04-ADMIN-PANEL-SPEC.md Section 4.
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

async function getDiscounts() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;
  if (!token) return null;

  const user = await validateSession(hashSessionToken(token));
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) return null;

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/discounts`, {
    cache: "no-store",
    headers: { Cookie: `ws_session=${token}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function DiscountsSidebar() {
  return null;
}

export default async function DiscountsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/discounts");
  }

  const data = await getDiscounts();

  return (
    <AdminShell
      sidebar={<DiscountsSidebar />}
      topbar={<AdminTopbar pageTitle="Discounts" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Discounts</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Discount management for promotions and sales.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--ws-text-muted)] text-[10px] uppercase font-mono-label border-b border-[var(--ws-border-container)] pb-3">
                <th className="text-left py-3">ID</th>
                <th className="text-left py-3">Name</th>
                <th className="text-left py-3">Type</th>
                <th className="text-right py-3">Value</th>
                <th className="text-center py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ws-border-container)]">
              {(data?.discounts ?? []).map((d: { id: string; name: string; type: string; value: number; isActive: boolean; createdAt: string }) => (
                <tr key={d.id} className="text-[var(--ws-foreground)]">
                  <td className="py-3 font-mono-label text-[10px]">{d.id}</td>
                  <td className="py-3 font-mono-label">{d.name}</td>
                  <td className="py-3 font-mono-label text-[10px]">{d.type}</td>
                  <td className="py-3 text-right font-mono-label text-[10px]">{d.value}</td>
                  <td className="py-3 text-center">
                    <span className={`text-[10px] font-mono-label px-2 py-0.5 rounded ${d.isActive ? "bg-[var(--ws-brand-mint)]/10 text-[var(--ws-brand-mint)]" : "bg-[var(--ws-destructive)]/10 text-[var(--ws-destructive)]"}`}>
                      {d.isActive ? "Yes" : "No"}
                    </span>
                  </td>
                </tr>
              ))}
              {(data?.discounts ?? []).length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[var(--ws-text-muted)]">
                    No discounts yet.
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
