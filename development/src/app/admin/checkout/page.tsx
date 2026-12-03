/**
 * WebServicers — /admin/checkout
 * Checkout session creation — no duplicate gateway keys.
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

function CheckoutSidebar() {
  return null;
}

export default async function CheckoutPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }
  if (!user || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/login?redirect=/admin/checkout");
  }

  const data = await getProducts();

  return (
    <AdminShell
      sidebar={<CheckoutSidebar />}
      topbar={<AdminTopbar pageTitle="Checkout" user={{ id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl ?? null, role: user.role }} />}
    >
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Checkout</h1>
        <p className="font-mono-label text-[var(--muted-foreground)] mb-8">
          Create checkout sessions — no duplicate gateway keys.
        </p>

        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget as HTMLFormElement;
          const formData = new FormData(form);
          const userId = formData.get("userId") as string;
          const productId = formData.get("productId") as string;
          const currencyCode = formData.get("currencyCode") as string;
          const paymentGatewayId = formData.get("paymentGatewayId") as string;

          fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? ""}/api/admin/checkout`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Cookie: `ws_session=${token}` },
            body: JSON.stringify({ userId, productId, currencyCode, paymentGatewayId }),
          }).then((res) => {
            if (res.ok) window.location.reload();
          });
        }}>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">User ID</label>
              <input name="userId" type="text" required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
            </div>
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Product ID</label>
              <select name="productId" required className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label">
                <option value="">Select product</option>
                {(data?.products ?? []).map((p: { id: string; name: string }) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Currency</label>
              <input name="currencyCode" type="text" defaultValue="USD" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
            </div>
            <div>
              <label className="font-mono-label text-xs text-[var(--ws-text-secondary)] block mb-1">Payment Gateway ID</label>
              <input name="paymentGatewayId" type="text" className="w-full px-3 py-2 rounded-[var(--ws-radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)] text-sm font-mono-label" />
            </div>
          </div>
          <button type="submit" className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-[var(--ws-radius-control)] hover:bg-[#4d55c2] transition-colors">
            Create Checkout
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
