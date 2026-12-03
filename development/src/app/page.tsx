import { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/server/prisma";

export const metadata: Metadata = {
  title: "WebServicers — Scalable Web Services, Rebuilt",
  description: "Always-on hosting, security, and continuous updates without the dev overhead. 14 services from $49/mo.",
};

export default async function Home() {
  const [products, blogPosts, settings] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
      include: {
        packages: {
          where: { isActive: true, isDefault: true },
          orderBy: { sortOrder: "asc" },
        },
        currency: true,
      },
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.setting.findMany({ where: { isPublic: true } }),
  ]);

  const settingMap: Record<string, string> = {};
  for (const s of settings) {
    settingMap[s.key] = s.value;
  }

  const featured = products.slice(0, 5);
  const brandName = settingMap["site.name"] || "WebServicers";
  const siteTagline = settingMap["site.tagline"] || "Scalable web services, rebuilt.";

  const stats = [
    { label: "Services", value: "14+" },
    { label: "Uptime SLA", value: "99.98%" },
    { label: "Avg. LCP", value: "1.2s" },
    { label: "Countries", value: "50+" },
  ];

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      {/* Hero Section */}
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="display-title text-5xl lg:text-6xl leading-[1.04] tracking-tight mb-6">
                {brandName}<br />
                <span className="hero-emphasis">{siteTagline}</span>
              </h1>
              <p className="text-lg text-[var(--ws-text-secondary)] mb-8 max-w-lg leading-relaxed">
                14 services from $49/mo. Managed hosting, SEO, PPC, and social media
                marketing — all database-driven, all linked to your dashboard.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/services"
                  className="px-6 py-3 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
                >
                  View All Services
                </Link>
                <a
                  href="/talk-to-an-expert?ref=home"
                  className="px-6 py-3 border border-[var(--ws-border-container)] text-[var(--ws-foreground)] font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[var(--secondary)] transition-colors"
                >
                  Talk to an Expert
                </a>
              </div>
            </div>
            <div className="hidden lg:flex justify-center">
              <div className="glass-pill p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)]/50">
                <div className="grid grid-cols-3 gap-4">
                  {featured.map((p) => {
                    const pkg = p.packages[0];
                    return (
                      <div
                        key={p.id}
                        className="p-4 rounded-[var(--radius-control)] border border-[var(--ws-border-container)]/30 bg-[var(--ws-card)]"
                      >
                        <div className="font-mono-label text-xs text-[var(--ws-text-secondary)] mb-2">
                          {p.name}
                        </div>
                        <div className="text-lg font-bold">{pkg ? `$${pkg.price}` : "$49"}/mo</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Stats Strip */}
      <section className="border-y border-[var(--ws-border-container)] bg-[var(--ws-card)]">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold text-[var(--ws-brand-lilac-deep)]">{stat.value}</div>
                <div className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Channel Switcher */}
      <section className="px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">All {products.length} channels, ready to activate</h2>
            <p className="text-[var(--ws-text-secondary)]">Switch by category or browse every service.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <button className="px-4 py-2 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-xs rounded-full">
              All
            </button>
            <button className="px-4 py-2 border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] rounded-full hover:bg-[var(--secondary)]">
              Presence
            </button>
            <button className="px-4 py-2 border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] rounded-full hover:bg-[var(--secondary)]">
              Promote
            </button>
            <button className="px-4 py-2 border border-[var(--ws-border-container)] text-[var(--ws-text-secondary)] rounded-full hover:bg-[var(--secondary)]">
              Analytics
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {products.map((p) => {
              const pkg = p.packages[0];
              return (
                <a
                  key={p.id}
                  href={`/services/${p.slug}`}
                  className="group block p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] hover:border-[var(--ws-brand-lilac-deep)] transition-colors"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-10 h-10 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] font-bold">
                      W
                    </div>
                    <div>
                      <h3 className="font-bold text-base group-hover:text-[var(--ws-brand-lilac-deep)] transition-colors">
                        {p.name}
                      </h3>
                      <p className="text-sm text-[var(--ws-text-secondary)] mt-1">{p.shortDesc}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[var(--ws-border-container)]/30">
                    <div className="text-lg font-bold">
                      {pkg ? `$${pkg.price}` : "Contact us"}/mo
                    </div>
                    <p className="text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase mt-1">
                      {pkg?.billingCycle}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blog Preview */}
      <section className="border-t border-[var(--ws-border-container)] bg-[var(--ws-background)] py-16 px-6 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold">Latest Insights</h2>
              <p className="text-[var(--ws-text-secondary)]">From our blog</p>
            </div>
            <Link href="/blog" className="font-mono-label text-xs text-[var(--ws-brand-lilac-deep)] hover:underline">
              View all &rarr;
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {blogPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col h-full"
              >
                <a href={`/blog/${post.slug}`} className="flex flex-col gap-3">
                  <h3 className="font-bold text-lg group-hover:text-[var(--ws-brand-lilac-deep)] transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-[var(--ws-text-secondary)] line-clamp-2">{post.excerpt}</p>
                  <div className="mt-auto flex items-center gap-4 text-xs font-mono-label text-[var(--ws-text-secondary)]">
                    <span>{post.publishedAt?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)]">
                      Blog
                    </span>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[var(--ws-dark-surface)] text-white px-6 py-16 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to grow?</h2>
          <p className="text-[var(--ws-brand-mint)] mb-8">Talk to an expert about your project.</p>
          <a
            href="/talk-to-an-expert?ref=home-cta"
            className="px-8 py-4 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold rounded-[var(--radius-control)] hover:bg-[#66d9b8] transition-colors"
          >
            Book a Call
          </a>
        </div>
      </section>
    </div>
  );
}
