/**
 * WebServicers — /install
 * Installation guide page.
 */

import Link from "next/link";

export default function InstallPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Installation Guide</h1>
            <p className="text-[var(--ws-text-secondary)]">Get WebServicers up and running.</p>
          </div>

          <div className="space-y-8">
            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-4">1. Create an Account</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">Sign up at <a href="/register" className="text-[var(--ws-brand-mint)] hover:underline">webservicers.example/register</a>.</p>
            </div>

            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-4">2. Choose a Service</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">Browse our <Link href="/services" className="text-[var(--ws-brand-mint)] hover:underline">services catalog</Link> and select what you need.</p>
            </div>

            <div className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
              <h3 className="font-bold text-base mb-4">3. Complete Checkout</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">Provide your requirements and payment details to activate your service.</p>
            </div>
          </div>

          <div className="mt-12 p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-dark-surface)] text-white">
            <h3 className="font-bold text-lg mb-4">Need Help?</h3>
            <p className="text-[var(--ws-brand-mint)] mb-4">Our team can help you install and configure any service.</p>
            <Link href="/talk-to-an-expert" className="px-8 py-4 bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] font-bold rounded-[var(--radius-control)] hover:bg-[#66d9b8] transition-colors">
              Request Installation Help
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
