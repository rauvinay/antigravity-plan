import { Metadata } from "next";
import { prisma } from "@/server/prisma";

export const metadata: Metadata = {
  title: "Pricing — WebServicers",
  description: "Transparent pricing for all services. Pay monthly or save 20% annually.",
};

export default async function PricingPage() {
  const [products, currencies] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        visibility: { isHidden: false },
      },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
      include: {
        category: true,
        currency: true,
        visibility: true,
        packages: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.currency.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
    }),
  ]);

  const grouped: Record<string, typeof products> = {};
  for (const p of products) {
    const cat = p.category?.name || "Uncategorized";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }

  const defaultCurrency = currencies.find((c) => c.code === "USD") || currencies[0];

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-12 gap-4">
            <div>
              <h1 className="text-3xl font-bold">Pricing</h1>
              <p className="text-[var(--ws-text-secondary)] mt-2">
                Transparent pricing for all services. Save 20% with annual billing.
              </p>
            </div>

            {/* Currency Selector */}
            <div className="relative w-full lg:w-64">
              <select
                defaultValue={defaultCurrency.code}
                className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Billing Toggle */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex items-center p-1 rounded-full border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <button className="px-4 py-2 rounded-lg bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm">
                Monthly
              </button>
              <button className="px-4 py-2 rounded-lg text-[var(--ws-text-secondary)] font-mono-label text-sm hover:text-[var(--ws-foreground)]">
                Annual (-20%)
              </button>
            </div>
          </div>

          {/* Pricing Table by Category */}
          <div className="space-y-16">
            {Object.entries(grouped).map(([catName, catProducts]) => (
              <section key={catName}>
                <h2 className="text-2xl font-bold mb-8">{catName}</h2>
                <div className="grid md:grid-cols-3 gap-8">
                  {catProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]"
                    >
                      <div className="flex items-start gap-4 mb-6">
                        <div className="w-10 h-10 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] font-bold">
                          W
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{p.name}</h3>
                          <p className="text-sm text-[var(--ws-text-secondary)] mt-1 line-clamp-2">
                            {p.shortDesc}
                          </p>
                        </div>
                      </div>

                      {p.packages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className={"p-6 rounded-[var(--radius-control)] border mt-6 " + (pkg.isDefault ? "border-[var(--ws-brand-lilac-deep)] bg-[var(--ws-brand-lilac-soft)]/30" : "border-[var(--ws-border-container)]/50 hover:border-[var(--ws-brand-lilac-deep)]/50 transition-colors")}
                        >
                          <div className="flex items-baseline gap-2 mb-3">
                            <span className="text-2xl font-bold">{pkg.price.toString()}</span>
                            <span className="text-[var(--ws-text-secondary)]">/mo</span>
                            {pkg.isDefault && (
                              <span className="px-2 py-0.5 rounded bg-[var(--ws-brand-lilac-deep)] text-[var(--ws-dark-surface)] text-[10px] font-bold ml-auto">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-4">
                            {pkg.description || "Professional package."}
                          </p>
                          <ul className="space-y-2 mb-6 text-sm">
                            {productFeatures(p).map((f, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-[var(--ws-brand-mint)]">&#10003;</span>
                                <span className="text-[var(--ws-text-secondary)]">{f}</span>
                              </li>
                            ))}
                          </ul>
                          <button
                            className={"w-full py-3 rounded-[var(--radius-control)] font-mono-label text-sm text-center transition-colors " + (pkg.isDefault ? "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]" : "border border-[var(--ws-border-container)] text-[var(--ws-foreground)] hover:bg-[var(--secondary)]")}
                          >
                            Select {pkg.name}
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Multi-Channel Bundle CTA */}
          <div className="mt-16 p-12 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-dark-surface)] text-white">
            <h2 className="text-2xl font-bold mb-4">Multi-Channel Bundle</h2>
            <p className="text-[var(--ws-brand-mint)] mb-6">Combine multiple services and save 15%.</p>
            <button className="px-8 py-4 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold rounded-[var(--radius-control)] hover:bg-[#66d9b8] transition-colors">
              Build Your Bundle
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function productFeatures(p: { packages: Array<{ name: string }> }): string[] {
  const features: string[] = [];
  if (p.packages[0]) features.push(p.packages[0].name + " tier included");
  features.push("24/7 Support");
  features.push("Monthly Reporting");
  return features;
}
