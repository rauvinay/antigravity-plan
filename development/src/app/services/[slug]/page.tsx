import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/server/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { packages: { where: { isActive: true } } },
  });

  if (!product) return { title: "Service Not Found" };

  return {
    title: `${product.name} — WebServicers`,
    description: product.shortDesc || product.description,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true, visibility: { isHidden: false } },
    include: {
      category: true,
      currency: true,
      visibility: true,
      packages: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      addons: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
      requirements: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const defaultPkg = product.packages.find((p) => p.isDefault) || product.packages[0];

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      {/* Hero */}
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--ws-border-container)] bg-[var(--ws-card)] mb-4">
                <span className="font-mono-label text-xs text-[var(--ws-text-secondary)]">
                  {product.category?.name || "Services"}
                </span>
              </div>
              <h1 className="text-4xl lg:text-5xl leading-[1.04] tracking-tight mb-6">
                {product.name}
              </h1>
              <p className="text-lg text-[var(--ws-text-secondary)] mb-8 max-w-lg leading-relaxed">
                {product.description}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/checkout"
                  className="px-8 py-4 bg-[var(--ws-brand-lilac-deep)] text-white font-bold rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
                >
                  Get Started &rarr;
                </a>
                <a
                  href="/pricing"
                  className="px-8 py-4 border border-[var(--ws-border-container)] text-[var(--ws-foreground)] font-bold rounded-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors"
                >
                  Compare Pricing
                </a>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] shadow-[var(--shadow-xs)]">
                <div className="text-3xl font-bold mb-2">
                  {defaultPkg ? `$${defaultPkg.price}` : "$49"}
                </div>
                <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] mb-6">
                  {defaultPkg?.billingCycle || "monthly"}
                </div>
                <ul className="space-y-3 text-sm">
                  {(product.requirements || []).slice(0, 4).map((req) => (
                    <li key={req.id} className="flex items-start gap-2">
                      <span className="text-[var(--ws-brand-mint)]">&#10003;</span>
                      <span className="text-[var(--ws-text-secondary)]">{req.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="bg-[var(--ws-card)] border-y border-[var(--ws-border-container)]">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-2xl font-bold text-[var(--ws-brand-lilac-deep)]">99.98%</div>
              <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                Uptime SLA
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[var(--ws-brand-lilac-deep)]">1.2s</div>
              <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                Avg. LCP
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[var(--ws-brand-lilac-deep)]">Daily</div>
              <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                Backups
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[var(--ws-brand-lilac-deep)]">&lt; 24h</div>
              <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                Edit Turnaround
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Tier Pricing */}
      <section className="px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Choose Your Plan</h2>
            <p className="text-[var(--ws-text-secondary)]">Monthly or annual (-20%)</p>
          </div>

          {/* Billing toggle */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex items-center p-1 rounded-full border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <button className="px-4 py-2 rounded-lg bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm">
                Monthly
              </button>
              <button className="px-4 py-2 rounded-lg text-[var(--ws-text-secondary)] font-mono-label text-sm hover:text-[var(--ws-foreground)]">
                Annual
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {product.packages.map((pkg) => (
              <div
                key={pkg.id}
                className={"p-8 rounded-[var(--radius-surface)] border bg-[var(--ws-card)] flex flex-col " + (pkg.isDefault ? "border-[var(--ws-brand-lilac-deep)] ring-1 ring-[var(--ws-brand-lilac-deep)]" : "border-[var(--ws-border-container)] hover:border-[var(--ws-brand-lilac-deep)] transition-colors")}
              >
                {pkg.isDefault && (
                  <div className="mb-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--ws-brand-lilac-deep)] text-[var(--ws-dark-surface)] text-[10px] font-bold">
                    Most Popular
                  </div>
                )}
                <h3 className="font-bold text-lg mb-2">{pkg.name}</h3>
                <div className="mb-6">
                  <span className="text-3xl font-bold">{pkg.price.toString()}</span>
                  <span className="text-[var(--ws-text-secondary)]">/mo</span>
                </div>
                <p className="text-sm text-[var(--ws-text-secondary)] mb-6 flex-1 line-clamp-3">
                  {pkg.description || "Professional service package."}
                </p>
                <ul className="space-y-3 mb-8 text-sm flex-1">
                  {(product.requirements || []).slice(0, 4).map((req) => (
                    <li key={req.id} className="flex items-start gap-2">
                      <span className="text-[var(--ws-brand-mint)]">&#10003;</span>
                      <span className="text-[var(--ws-text-secondary)]">{req.label}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="/checkout"
                  className={"w-full py-3 rounded-[var(--radius-control)] font-mono-label text-sm text-center transition-colors " + (pkg.isDefault ? "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]" : "border border-[var(--ws-border-container)] text-[var(--ws-foreground)] hover:bg-[var(--secondary)]")}
                >
                  Get Started
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deliverables */}
      <section className="bg-[var(--ws-background)] border-y border-[var(--ws-border-container)] py-16 px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold text-center mb-12">What You Get</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {["Hosting", "Security", "Backups", "Support"].map((item, i) => (
              <div key={i} className="text-center p-6 rounded-[var(--radius-surface)] bg-[var(--ws-card)] border border-[var(--ws-border-container)]/30">
                <div className="text-2xl font-bold mb-2">{i + 1}</div>
                <h3 className="font-bold text-base">{item}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)] mt-2">
                  Professional-grade {item.toLowerCase()}.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            {["Audit", "Hardening", "Monitoring", "Reports"].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 rounded bg-[var(--ws-brand-lilac-deep)] flex items-center justify-center text-white font-bold mx-auto mb-4">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="font-bold text-base">{item}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)] mt-2">
                  Professional {item.toLowerCase()} process.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[var(--ws-background)] py-16 px-6 lg:px-12">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: "Can I upgrade or downgrade anytime?", a: "Yes. All plans are month-to-month and can be changed anytime from your dashboard." },
              { q: "Do you migrate existing sites?", a: "Yes. Our engineers handle full migration with zero downtime." },
              { q: "Is there a long-term contract?", a: "No. All plans are month-to-month or annual with a 20% discount." },
            ].map((faq, i) => (
              <div key={i} className="p-4 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
                <h3 className="font-bold text-sm mb-2">{faq.q}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)]">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Enterprise CTA */}
      <section className="bg-[var(--ws-dark-surface)] text-white px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">Enterprise Briefing</h2>
          <p className="text-[var(--ws-brand-mint)] mb-8">Need multi-region resilience with dedicated engineering support?</p>
          <a
            href="/talk-to-an-expert?tier=enterprise&ref=service"
            className="px-8 py-4 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold rounded-[var(--radius-control)] hover:bg-[#66d9b8] transition-colors"
          >
            Book Enterprise Briefing
          </a>
        </div>
      </section>
    </div>
  );
}
