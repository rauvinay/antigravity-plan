/**
 * WebServicers — /dashboard/plans
 * Available plans/products for the authenticated user to purchase.
 * Per 03-USER-DASHBOARD-SPEC.md Section 2 (#2 Plans).
 */

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validateSession, hashSessionToken } from "@/server/auth/session";
import { prisma } from "@/server/prisma";
import Link from "next/link";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function PlansPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("ws_session")?.value;

  let user;
  if (token) {
    user = await validateSession(hashSessionToken(token));
  }

  if (!user) {
    redirect("/login?redirect=/dashboard/plans");
  }

  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      visibility: { isHidden: false },
    },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: {
      category: true,
      currency: true,
      packages: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  const topbarUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletBalance: user.walletBalance,
    currencyCode: user.currencyCode,
  };

  return (
    <DashboardShell pageTitle="Plans & Pricing" user={topbarUser}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Plans & Pricing</h1>
          <p className="text-[var(--ws-text-secondary)]">
            Choose a plan and proceed to checkout. All pricing is live from the database.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] flex flex-col"
            >
              <div className="mb-4">
                <span className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                  {product.category?.name || "Services"}
                </span>
                <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)] line-clamp-2">
                  {product.shortDesc || product.description}
                </p>
              </div>

              <div className="flex-1 space-y-4">
                {product.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-background)]"
                  >
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-2xl font-bold">
                        {product.currency.code} {pkg.price.toString()}
                      </span>
                      <span className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase">
                        {pkg.billingCycle}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--ws-text-secondary)] mb-3">
                      {pkg.description || ""}
                    </p>
                    <Link
                      href="/checkout"
                      className="w-full py-2.5 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs text-center hover:bg-[#4d55c2] transition-colors"
                    >
                      Get Started &rarr;
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
