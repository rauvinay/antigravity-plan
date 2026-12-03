/**
 * WebServicers — /legal
 * Legal hub page linking to all legal documents.
 */

import Link from "next/link";

export default function LegalPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <h1 className="text-3xl font-bold mb-2">Legal</h1>
            <p className="text-[var(--ws-text-secondary)]">Our policies and terms.</p>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-2">Privacy Policy</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">How we collect, use, and protect your data.</p>
              <Link href="/privacy" className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline">Read policy →</Link>
            </div>

            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-2">Terms of Service</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">Terms governing your use of WebServicers.</p>
              <Link href="/terms" className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline">Read terms →</Link>
            </div>

            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-2">Cookie Policy</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">How we use cookies and similar technologies.</p>
              <Link href="/cookies" className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline">Read policy →</Link>
            </div>

            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-2">Cookie Settings</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">Manage your cookie preferences.</p>
              <Link href="/cookie-settings" className="text-xs font-mono-label text-[var(--ws-brand-mint)] hover:underline">Manage settings →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
