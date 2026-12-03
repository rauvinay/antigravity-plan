"use client";

/**
 * WebServicers — LoginForm
 * Client component for login form + OAuth buttons.
 */

import React, { useState } from "react";
import Link from "next/link";

interface LoginFormProps {
  redirect: string;
}

const OAUTH_PROVIDERS = [
  { provider: "google", label: "Google", icon: "G" },
  { provider: "github", label: "GitHub", icon: "Cat" },
  { provider: "microsoft", label: "Microsoft", icon: "M" },
];

export default function LoginForm({ redirect }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (res.ok) {
      const data = await res.json();
      if (data.requires2fa) {
        window.location.href = "/auth/2fa?redirect=" + encodeURIComponent(redirect);
      } else {
        window.location.href = redirect;
      }
    } else {
      const data = await res.json();
      setError(data.error || "Login failed");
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
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-10 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
          />
        </div>

        <div id="turnstile-container" className="mb-4" />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-[var(--ws-text-secondary)] text-sm text-center">
        Don&apos;t have an account?{" "}
        <Link href={`/register?redirect=${encodeURIComponent(redirect)}`} className="text-[var(--ws-brand-mint)] hover:underline font-mono-label">
          Create one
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

      <p className="mt-8 text-[var(--ws-text-secondary)] text-xs text-center">
        <Link href="/forgot-password" className="text-[var(--ws-brand-mint)] hover:underline">
          Forgot your password?
        </Link>
      </p>
    </div>
  );
}
