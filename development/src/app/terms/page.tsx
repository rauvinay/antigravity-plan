/**
 * WebServicers — /terms
 * Terms of Service.
 */

import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
            <p className="text-[var(--ws-text-secondary)]">Last updated: November 2026</p>
          </div>

          <div className="prose prose-invert max-w-none">
            <h2>1. Acceptance of Terms</h2>
            <p>By accessing or using WebServicers, you agree to these Terms of Service.</p>

            <h2>2. Services</h2>
            <p>We provide managed web services including hosting, SEO, PPC, and social media marketing as described on our <Link href="/services">services page</Link>.</p>

            <h2>3. Accounts</h2>
            <p>You must create an account to purchase services. You are responsible for maintaining the confidentiality of your credentials.</p>

            <h2>4. Payments</h2>
            <p>All fees are payable in advance. We accept payments through our integrated payment gateways.</p>

            <h2>5. Termination</h2>
            <p>We may suspend or terminate accounts that violate these terms, including accounts with <strong>SUSPENDED</strong> or <strong>BANNED</strong> status.</p>

            <h2>6. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, WebServicers is not liable for indirect, incidental, or consequential damages.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
