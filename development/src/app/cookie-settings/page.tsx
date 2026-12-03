"use client";

/**
 * WebServicers — /cookie-settings
 * Persisted cookie preferences. Stores choices in localStorage.
 */

import React, { useState } from "react";
import Link from "next/link";

export default function CookieSettingsPage() {
  const [essential, setEssential] = useState(true);
  const [saved, setSaved] = useState(false);

  const savedPrefs = typeof window !== "undefined" ? localStorage.getItem("ws_cookie_prefs") : null;
  const prefs = savedPrefs ? JSON.parse(savedPrefs) : {};
  const [analytics, setAnalytics] = useState(prefs.analytics ?? false);
  const [marketing, setMarketing] = useState(prefs.marketing ?? false);

  function savePrefs() {
    const prefs = { essential, analytics, marketing };
    if (typeof window !== "undefined") {
      localStorage.setItem("ws_cookie_prefs", JSON.stringify(prefs));
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-16">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Cookie Settings</h1>
            <p className="text-[var(--ws-text-secondary)]">Manage your cookie preferences.</p>
          </div>

          {saved && (
            <div className="mb-6 p-4 rounded bg-[var(--ws-brand-mint)]/10 border border-[var(--ws-brand-mint)]/20 text-[var(--ws-brand-mint)] text-sm font-mono-label">
              Preferences saved successfully.
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); savePrefs(); }} className="space-y-6 p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="essential"
                  type="checkbox"
                  checked={essential}
                  onChange={() => setEssential(!essential)}
                  disabled
                  className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
                />
                <div>
                  <label htmlFor="essential" className="font-bold text-sm">Essential cookies</label>
                  <p className="text-[var(--ws-text-secondary)] text-sm">Required for site functionality and authentication. Cannot be disabled.</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="analytics"
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
                />
                <div>
                  <label htmlFor="analytics" className="font-bold text-sm">Analytics cookies</label>
                  <p className="text-[var(--ws-text-secondary)] text-sm">Help us understand how visitors interact with our site.</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <input
                  id="marketing"
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
                />
                <div>
                  <label htmlFor="marketing" className="font-bold text-sm">Marketing cookies</label>
                  <p className="text-[var(--ws-text-secondary)] text-sm">Used to deliver relevant promotions and service recommendations.</p>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-bold text-sm hover:bg-[#4d55c2] transition-colors">
              Save Preferences
            </button>
          </form>

          <p className="mt-8 text-center">
            <Link href="/privacy" className="text-[var(--ws-brand-mint)] hover:underline text-sm font-mono-label">
              View Privacy Policy
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
