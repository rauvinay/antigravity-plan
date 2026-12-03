/**
 * WebServicers — /tools
 * Developer tools page.
 */

import Link from "next/link";

export default function ToolsPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Developer Tools</h1>
            <p className="text-[var(--ws-text-secondary)]">Free tools for developers and marketers.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "DNS Lookup", desc: "Check DNS records for any domain.", icon: "G" },
              { name: "SSL Checker", desc: "Verify SSL certificate validity.", icon: "S" },
              { name: "Page Speed", desc: "Analyze Core Web Vitals performance.", icon: "P" },
              { name: "Meta Tag Generator", desc: "Generate SEO meta tags.", icon: "M" },
              { name: "Robots.txt Tester", desc: "Validate robots.txt syntax.", icon: "R" },
              { name: "Schema Validator", desc: "Validate structured data markup.", icon: "C" },
            ].map((tool) => (
              <div
                key={tool.name}
                className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]"
              >
                <div className="w-10 h-10 rounded bg-[var(--ws-brand-lilac-soft)] flex items-center justify-center text-[var(--ws-brand-lilac-deep)] font-bold mb-4">
                  {tool.icon}
                </div>
                <h3 className="font-bold text-base mb-2">{tool.name}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)]">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
