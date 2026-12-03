"use client";

/**
 * WebServicers — /reset-password/[token]
 * Reset password using a reset token.
 */

import React, { useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage({ searchParams }: { searchParams: { token?: string | null } }) {
  const token = searchParams.token;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const missingToken = !token;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (missingToken) {
      setError("Invalid or missing reset token.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    setLoading(false);

    if (res.ok) {
      setSuccess(true);
    } else {
      const data = await res.json();
      setError(data.error || "Reset failed");
    }
  }

  if (success) {
    return (
      <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
        <section className="px-6 py-12 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-md text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xl font-bold mx-auto mb-6">
              &#10003;
            </div>
            <h1 className="text-3xl font-bold mb-2">Password reset</h1>
            <p className="text-[var(--ws-text-secondary)] mb-8">Your password has been reset successfully.</p>
            <Link
              href="/login"
              className="px-6 py-3 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors"
            >
              Sign in
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-[var(--ws-background)] text-[var(--ws-foreground)] min-h-svh">
      <section className="px-6 py-12 lg:px-12 lg:py-20">
        <div className="mx-auto max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="inline-block mb-6">
              <span className="w-8 h-8 rounded bg-[var(--ws-brand-mint)] text-[var(--ws-dark-surface)] flex items-center justify-center text-xs font-bold">W</span>
            </Link>
            <h1 className="text-3xl font-bold mb-2">Reset password</h1>
            <p className="text-[var(--ws-text-secondary)]">Enter your new password</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 text-[var(--destructive)] text-sm font-mono-label">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">New password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Confirm password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
            >
              {loading ? "Resetting…" : "Reset password"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
