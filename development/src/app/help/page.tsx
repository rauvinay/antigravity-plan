/**
 * WebServicers — /help
 * Help center page.
 */

import Link from "next/link";

export default function HelpPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Help Center</h1>
            <p className="text-[var(--ws-text-secondary)]">Find answers to common questions.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: "Getting Started", desc: "Set up your first service.", items: ["Account setup", "Dashboard tour", "Billing basics"] },
              { title: "Managed Hosting", desc: "Host your website with us.", items: ["DNS setup", "SSL certificates", "Migrations"] },
              { title: "SEO & Marketing", desc: "Grow your traffic.", items: ["Keyword research", "Ad campaigns", "Social media"] },
              { title: "Billing & Payments", desc: "Manage your account.", items: ["Invoices", "Payment methods", "Refunds"] },
            ].map((cat) => (
              <div key={cat.title} className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
                <h3 className="font-bold text-base mb-3">{cat.title}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)] mb-4">{cat.desc}</p>
                <ul className="text-sm text-[var(--ws-text-secondary)] space-y-2">
                  {cat.items.map((i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-[var(--ws-brand-mint)]">&#10003;</span>
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/contact?topic=support" className="px-8 py-4 bg-[var(--ws-brand-lilac-deep)] text-white font-bold rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
