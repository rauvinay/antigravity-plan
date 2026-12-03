import { Metadata } from "next";
import { prisma } from "@/server/prisma";

export const metadata: Metadata = {
  title: "Services — WebServicers",
  description: "Browse all 14 services across Presence, Promote, and Analytics categories.",
};

export default async function ServicesPage() {
  const [products, categories] = await Promise.all([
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
          where: { isActive: true, isDefault: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  // Group products by category
  const grouped: Record<string, typeof products> = {};
  for (const p of products) {
    const cat = p.category?.name || "Uncategorized";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(p);
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-12 gap-4">
            <div>
              <h1 className="text-3xl font-bold">Services</h1>
              <p className="text-[var(--ws-text-secondary)] mt-2">
                {products.length} services across {categories.length} categories.
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full lg:w-72">
              <input
                type="text"
                placeholder="Search services..."
                className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            <button className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-full">
              All ({products.length})
            </button>
            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  className="px-4 py-2 border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] rounded-full hover:bg-[var(--secondary)]"
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Category Sections */}
          <div className="space-y-16">
            {Object.entries(grouped).map(([catName, catProducts]) => (
              <section key={catName}>
                <h2 className="text-2xl font-bold mb-6">{catName}</h2>
                <div className="grid md:grid-cols-3 gap-6">
                  {catProducts.map((p) => {
                    const pkg = p.packages[0];
                    return (
                      <a
                        key={p.id}
                        href={`/services/${p.slug}`}
                        className="block p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] hover:border-[var(--ws-brand-lilac-deep)] transition-colors group"
                      >
                        <div className="mb-4">
                          <h3 className="font-bold text-base group-hover:text-[var(--ws-brand-lilac-deep)] transition-colors">
                            {p.name}
                          </h3>
                          <p className="text-sm text-[var(--ws-text-secondary)] mt-1 line-clamp-2">
                            {p.shortDesc}
                          </p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-[var(--ws-border-container)]/30 flex justify-between items-end">
                          <div>
                            <span className="text-lg font-bold">
                              {pkg ? `$${pkg.price}` : "Contact us"}
                            </span>
                            <span className="text-xs font-mono-label text-[var(--ws-text-secondary)]">
                              /{pkg?.billingCycle}
                            </span>
                          </div>
                          <span className="font-mono-label text-xs text-[var(--ws-brand-lilac-deep)]">
                            View Details &rarr;
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
