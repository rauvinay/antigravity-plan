/**
 * WebServicers — /press
 * Press page.
 */

import Link from "next/link";

export default function PressPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Press</h1>
            <p className="text-[var(--ws-text-secondary)]">Press releases and media coverage.</p>
          </div>

          <div className="space-y-6">
            {[
              { title: "WebServicers Launches Managed Website Platform", date: "Nov 2026" },
              { title: "New SEO Suite Helps SMBs Rank Higher", date: "Oct 2026" },
              { title: "WebServicers Achieves 99.98% Uptime SLA", date: "Sep 2026" },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]"
              >
                <h3 className="font-bold text-base mb-1">{item.title}</h3>
                <p className="text-xs font-mono-label text-[var(--ws-text-secondary)]">{item.date}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a href="mailto:press@webservicers.example" className="text-[var(--ws-brand-mint)] hover:underline font-mono-label text-sm">
              press@webservicers.example
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
