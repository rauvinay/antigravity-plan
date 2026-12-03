/**
 * WebServicers — /cookies
 * Cookie Policy.
 */

import Link from "next/link";

export default function CookiesPage() {
  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Cookie Policy</h1>
            <p className="text-[var(--ws-text-secondary)]">Last updated: November 2026</p>
          </div>

          <div className="prose prose-invert max-w-none">
            <h2>1. What Are Cookies</h2>
            <p>Cookies are small text files stored on your device when you visit our website.</p>

            <h2>2. Cookies We Use</h2>
            <ul className="list-disc pl-6 my-4">
              <li><strong>Session cookies (ws_session):</strong> Required for authentication.</li>
              <li><strong>Cart cookies (ws_cart_guest):</strong> For guest shopping carts.</li>
              <li><strong>Preference cookies:</strong> For cookie settings and UI preferences.</li>
              <li><strong>Analytics cookies:</strong> For anonymous usage statistics.</li>
            </ul>

            <h2>3. Managing Cookies</h2>
            <p>You can manage your cookie preferences at <Link href="/cookie-settings">/cookie-settings</Link> or through your browser settings.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
