/**
 * WebServicers — /talk-to-an-expert
 * Request an expert briefing. Reads ?service=, ?tier=, ?ref= from query.
 * Server component for data loading.
 */

import { prisma } from "@/server/prisma";
import Link from "next/link";

export default async function TalkToAnExpertPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const serviceParam = Array.isArray(resolved.service) ? resolved.service[0] : resolved.service;
  const tierParam = Array.isArray(resolved.tier) ? resolved.tier[0] : resolved.tier;
  const refParam = Array.isArray(resolved.ref) ? resolved.ref[0] : resolved.ref;

  // Fetch suggested service if service param provided
  let suggestedService: { name: string; slug: string } | null = null;
  if (serviceParam) {
    const product = await prisma.product.findFirst({
      where: { slug: serviceParam },
      select: { name: true, slug: true },
    });
    if (product) suggestedService = product;
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Talk to an Expert</h1>
            <p className="text-[var(--ws-text-secondary)]">
              Not sure which service is right for you? Our team will help you choose.
            </p>
          </div>

          <div className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <form className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Full name</label>
                <input
                  type="text"
                  required
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Email address</label>
                <input
                  type="email"
                  required
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Company (optional)</label>
                <input
                  type="text"
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Phone number (optional)</label>
                <input
                  type="tel"
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Service of interest</label>
                <select
                  defaultValue={serviceParam ?? ""}
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                >
                  <option value="">Select a service</option>
                  {suggestedService && (
                    <option value={suggestedService.slug} selected>
                      {suggestedService.name}
                    </option>
                  )}
                  <option value="managed-website">Managed Website</option>
                  <option value="seo">SEO Services</option>
                  <option value="google-search-ads">Google Search Ads</option>
                  <option value="facebook-ads">Facebook Ads</option>
                  <option value="instagram-ads">Instagram Ads</option>
                  <option value="social-media-marketing">Social Media Marketing</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Tier</label>
                <select
                  defaultValue={tierParam || ""}
                  className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                >
                  <option value="">Select tier</option>
                  <option value="standard">Standard</option>
                  <option value="growth">Growth</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">How can we help?</label>
                <textarea
                  required
                  rows={4}
                  className="w-full h-32 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                />
              </div>

              <input type="hidden" name="ref" defaultValue={refParam ?? ""} />

              <button
                type="submit"
                className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold text-sm hover:bg-[#66d9b8] transition-colors"
              >
                Request Briefing
              </button>
            </form>
          </div>

          <p className="mt-8 text-[var(--ws-text-secondary)] text-sm text-center">
            Or <Link href="/services" className="text-[var(--ws-brand-mint)] hover:underline font-mono-label">browse all services</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
