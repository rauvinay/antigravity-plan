/**
 * WebServicers — /about
 * About page.
 */

import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">About WebServicers</h1>
            <p className="text-[var(--ws-text-secondary)]">Scalable web services, rebuilt.</p>
          </div>

          <div className="prose prose-invert max-w-none">
            <h2>Our Story</h2>
            <p>WebServicers was founded on the principle that web infrastructure should be simple, reliable, and accessible to businesses of all sizes. We built a platform that combines managed hosting, SEO, PPC, and social media marketing into one predictable dashboard.</p>
            <h2>Our Values</h2>
            <ul className="list-disc pl-6 my-4">
              <li><strong>Transparency:</strong> No hidden fees, no surprise charges.</li>
              <li><strong>Performance:</strong> 99.98% uptime SLA with sub-2s load times.</li>
              <li><strong>Support:</strong> Real engineers, not chatbots.</li>
              <li><strong>Security:</strong> End-to-end encryption and daily backups.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
