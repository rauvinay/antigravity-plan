/**
 * WebServicers — /privacy
 * Privacy policy with GDPR section (#gdpr anchor).
 */

import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
            <p className="text-[var(--ws-text-secondary)]">Last updated: November 2026</p>
          </div>

          <div className="prose prose-invert max-w-none">
            <h2>1. Introduction</h2>
            <p>WebServicers (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is committed to protecting your privacy. This policy explains how we collect, use, and protect your personal information.</p>

            <h2 id="gdpr">2. GDPR Compliance</h2>
            <p>As a data controller under the General Data Protection Regulation (GDPR), we ensure:</p>
            <ul className="list-disc pl-6 my-4">
              <li>Lawful, fair, and transparent processing of personal data.</li>
              <li>Purpose limitation: data collected for specific, explicit purposes.</li>
              <li>Data minimization: only necessary data is collected.</li>
              <li>Accuracy: personal data is kept accurate and up to date.</li>
              <li>Storage limitation: data is not kept longer than necessary.</li>
              <li>Integrity and confidentiality: data is processed securely.</li>
            </ul>

            <h2>3. Data We Collect</h2>
            <p>We collect account information (email, name), payment data, usage data, and cookies.</p>

            <h2>4. Your Rights</h2>
            <p>You have the right to access, rectify, erase, restrict processing, and object to processing of your data. Contact us at <a href="mailto:privacy@webservicers.example" className="text-[var(--ws-brand-mint)] hover:underline">privacy@webservicers.example</a>.</p>

            <h2>5. Cookies</h2>
            <p>We use cookies for authentication, analytics, and preferences. Manage your settings at <Link href="/cookie-settings">/cookie-settings</Link>.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
