"use client";

/**
 * WebServicers — ForgotPasswordForm
 * Client component for forgot password form.
 */

import React, { useState } from "react";
import Link from "next/link";

interface ForgotPasswordFormProps {
  redirect: string;
}

export default function ForgotPasswordForm({ redirect }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setLoading(false);

    if (res.ok) {
      setMessageType("success");
      setMessage("If an account exists for this email, a reset link has been sent.");
    } else {
      setMessageType("error");
      setMessage("Failed to send reset email. Please try again.");
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div className={`p-4 rounded text-sm font-mono-label ${messageType === "success" ? "bg-[var(--ws-brand-mint)]/10 border border-[var(--ws-brand-mint)]/20 text-[var(--ws-brand-mint)]" : "bg-[var(--destructive)]/10 border border-[var(--destructive)]/20 text-[var(--destructive)]"}`}>
          {message}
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

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
        >
          {loading ? "Sending…" : "Send reset link"}
        </button>
      </form>

      <p className="mt-8 text-[var(--ws-text-secondary)] text-sm text-center">
        Remember your password?{" "}
        <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-[var(--ws-brand-mint)] hover:underline font-mono-label">
          Sign in
        </Link>
      </p>
    </div>
  );
}
