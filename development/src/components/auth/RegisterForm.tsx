"use client";

/**
 * WebServicers — RegisterForm
 * Client component for registration form + OAuth buttons.
 */

import React, { useState } from "react";
import Link from "next/link";

interface RegisterFormProps {
  redirect: string;
}

const OAUTH_PROVIDERS = [
  { provider: "google", label: "Google", icon: "G" },
  { provider: "github", label: "GitHub", icon: "Cat" },
  { provider: "microsoft", label: "Microsoft", icon: "M" },
];

export default function RegisterForm({ redirect }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });

    setLoading(false);

    if (res.ok) {
      window.location.href = redirect;
    } else {
      const data = await res.json();
      setError(data.error || "Registration failed");
    }
  }

  function handleOAuth(provider: string) {
    const url = new URL(`/api/auth/oauth/${provider}`, window.location.origin);
    url.searchParams.set("redirect", redirect);
    window.location.assign(url.toString());
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="mb-6 p-4 rounded bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 text-[var(--destructive)] text-sm font-mono-label">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
          <p className="text-[10px] text-[var(--ws-text-secondary)]">Must be at least 8 characters</p>
        </div>

        <div id="turnstile-container" className="mb-4" />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-[var(--ws-text-secondary)] text-sm text-center">
        Already have an account?{" "}
        <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-[var(--ws-brand-mint)] hover:underline font-mono-label">
          Sign in
        </Link>
      </p>

      <div className="mt-10">
        <p className="text-[var(--ws-text-secondary)] text-xs mb-4">Or continue with</p>
        <div className="grid grid-cols-3 gap-3">
          {OAUTH_PROVIDERS.map((p) => (
            <button
              key={p.provider}
              onClick={() => handleOAuth(p.provider)}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-[var(--radius-control)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] text-[var(--ws-foreground)] font-mono-label text-xs hover:bg-[var(--secondary)] transition-colors"
            >
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold">
                {p.icon}
              </span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
