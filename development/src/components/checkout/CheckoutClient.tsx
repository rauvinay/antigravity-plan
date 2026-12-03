"use client";

/**
 * WebServicers — CheckoutClient
 * Client component for checkout interactivity (auth, requirements, payment).
 */

import React, { useState } from "react";

interface CartItem {
  id: string;
  product: { id: string; name: string; slug: string; shortDesc?: string | null; requirements?: ProductRequirement[] };
  package: { id: string; name: string; price: number; billingCycle: string };
  billingCycle: string;
  addonIds: string[] | null;
  quantity: number;
  requirementsJson: Record<string, unknown> | null;
}

interface ProductRequirement {
  id: string;
  label: string;
  type: string;
  required: boolean;
}

interface PaymentGateway {
  id: string;
  slug: string;
  name: string;
  isEnabled: boolean;
  isTestMode: boolean;
}

interface UserSession {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface CheckoutClientProps {
  cartItems: CartItem[];
  subtotal: number;
  user: UserSession | null;
  gateways: PaymentGateway[];
}

export default function CheckoutClient({ cartItems, subtotal, user, gateways }: CheckoutClientProps) {
  const [selectedGateway, setSelectedGateway] = useState<string>(gateways[0]?.slug || "");
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [agreeTerms, setAgreeTerms] = useState(false);

  const initialReqState: Record<string, Record<string, string>> = {};
  cartItems.forEach((item) => {
    initialReqState[item.id] = {};
  });
  const [requirements, setRequirements] = useState(() => initialReqState);

  function handleRequirementChange(cartItemId: string, label: string, value: string) {
    setRequirements((prev) => ({
      ...prev,
      [cartItemId]: { ...prev[cartItemId], [label]: value },
    }));
  }

  const total = subtotal;

  const isLoggedIn = !!user;

  return (
    <div className="grid lg:grid-cols-3 gap-12">
      {!isLoggedIn && (
        <div className="lg:col-span-3">
          <div className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] mb-8">
            <h2 className="text-xl font-bold mb-4">Account</h2>
            <p className="text-[var(--ws-text-secondary)] mb-6">
              You need an account to complete this purchase. Log in or create an account below.
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <button
                onClick={() => setAuthMode("login")}
                className={`px-6 py-3 rounded-[var(--radius-control)] font-mono-label text-sm transition-colors ${
                  authMode === "login"
                    ? "bg-[var(--ws-brand-lilac-deep)] text-white"
                    : "border border-[var(--ws-border-container)] text-[var(--ws-foreground)] hover:bg-[var(--secondary)]"
                }`}
              >
                Sign in
              </button>
              <button
                onClick={() => setAuthMode("register")}
                className={`px-6 py-3 rounded-[var(--radius-control)] font-mono-label text-sm transition-colors ${
                  authMode === "register"
                    ? "bg-[var(--ws-brand-lilac-deep)] text-white"
                    : "border border-[var(--ws-border-container)] text-[var(--ws-foreground)] hover:bg-[var(--secondary)]"
                }`}
              >
                Create account
              </button>
            </div>
            {showAuth && authMode === "login" && (
              <div className="mt-6 p-4 rounded bg-[var(--secondary)]/30">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const email = formData.get("email") as string;
                    const password = formData.get("password") as string;
                    const res = await fetch("/api/auth/login", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email, password }),
                    });
                    if (res.ok) {
                      window.location.reload();
                    } else {
                      alert("Login failed");
                    }
                  }}
                >
                  <div className="space-y-3">
                    <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Email</label>
                    <input name="email" type="email" required className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm" />
                    <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Password</label>
                    <input name="password" type="password" required className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm" />
                    <button type="submit" className="w-full py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors">
                      Sign in
                    </button>
                  </div>
                </form>
              </div>
            )}
            {showAuth && authMode === "register" && (
              <div className="mt-6 p-4 rounded bg-[var(--secondary)]/30">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const email = formData.get("email") as string;
                    const password = formData.get("password") as string;
                    const name = formData.get("name") as string;
                    const res = await fetch("/api/auth/register", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email, password, name }),
                    });
                    if (res.ok) {
                      window.location.reload();
                    } else {
                      alert("Registration failed");
                    }
                  }}
                >
                  <div className="space-y-3">
                    <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Full name</label>
                    <input name="name" type="text" required className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm" />
                    <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Email</label>
                    <input name="email" type="email" required className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm" />
                    <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] mb-1">Password</label>
                    <input name="password" type="password" required className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm" />
                    <button type="submit" className="w-full py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm hover:bg-[#4d55c2] transition-colors">
                      Create account
                    </button>
                  </div>
                </form>
              </div>
            )}
            <button
              onClick={() => setShowAuth(!showAuth)}
              className="mt-4 inline-block text-sm font-mono-label text-[var(--ws-brand-lilac-deep)] hover:underline"
            >
              {showAuth ? "Hide form" : "Log in / Register"}
            </button>
          </div>
        </div>
      )}

      <div className={`${isLoggedIn ? "lg:col-span-2" : "lg:col-span-3"} space-y-6`}>
        <h2 className="text-xl font-bold mb-4">Order Items</h2>
        {cartItems.map((item) => (
          <div key={item.id} className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <div className="mb-4">
              <h3 className="font-bold text-base">{item.product.name}</h3>
              <p className="text-sm text-[var(--ws-text-secondary)]">{item.package.name} &bull; {item.package.billingCycle}</p>
            </div>

            {item.product.requirements && item.product.requirements.length > 0 && (
              <div className="mb-6">
                <h4 className="font-mono-label text-xs text-[var(--ws-text-secondary)] uppercase tracking-wider mb-3">Requirements</h4>
                <div className="space-y-3">
                  {item.product.requirements.map((req) => (
                    <div key={req.id} className="flex flex-col gap-2">
                      <label className="text-sm font-mono-label text-[var(--ws-foreground)]">
                        {req.label}{req.required ? " *" : ""}
                      </label>
                      {req.type === "textarea" ? (
                        <textarea
                          value={requirements[item.id]?.[req.label] || ""}
                          onChange={(e) => handleRequirementChange(item.id, req.label, e.target.value)}
                          rows={3}
                          className="w-full h-24 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-2 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                        />
                      ) : (
                        <input
                          type={req.type === "select" ? "text" : req.type}
                          value={requirements[item.id]?.[req.label] || ""}
                          onChange={(e) => handleRequirementChange(item.id, req.label, e.target.value)}
                          className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)]"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <span className="text-lg font-bold">${(item.package.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="lg:col-span-1">
        <div className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] sticky top-24">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>

          <div className="space-y-3 mb-6 text-sm">
            <div className="flex justify-between text-[var(--ws-text-secondary)]">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-[var(--ws-border-container)] pt-4">
            <div className="flex justify-between text-lg font-bold mb-6">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-mono-label text-[var(--ws-text-secondary)] uppercase tracking-wider mb-3">Payment Method</label>
              {gateways.length > 0 ? (
                gateways.map((gw) => (
                  <label
                    key={gw.id}
                    className={`block cursor-pointer ${selectedGateway === gw.slug ? "bg-[var(--ws-brand-lilac-soft)]/30 border-[var(--ws-brand-lilac-deep)]" : "border border-[var(--ws-border-container)]/50 hover:border-[var(--ws-brand-lilac-deep)]/50"} p-3 rounded-[var(--radius-control)] transition-colors`}
                    onClick={() => setSelectedGateway(gw.slug)}
                  >
                    <input
                      type="radio"
                      name="paymentGateway"
                      value={gw.slug}
                      checked={selectedGateway === gw.slug}
                      onChange={() => setSelectedGateway(gw.slug)}
                      className="mr-2"
                    />
                    <span className="font-mono-label text-sm">{gw.name}</span>
                    {gw.isTestMode && (
                      <span className="text-[10px] text-[var(--ws-text-secondary)] uppercase tracking-wider ml-2">test mode</span>
                    )}
                  </label>
                ))
              ) : (
                <p className="text-[var(--ws-text-secondary)] text-xs">No payment gateways configured.</p>
              )}
            </div>

            <div className="flex items-start gap-3 mb-6">
              <input
                id="terms"
                type="checkbox"
                checked={agreeTerms}
                onChange={() => setAgreeTerms(!agreeTerms)}
                className="mt-1 rounded border-[var(--input)] bg-[var(--background)]"
              />
              <label htmlFor="terms" className="text-xs text-[var(--ws-text-secondary)] leading-relaxed">
                I agree to the <a href="/terms" className="text-[var(--ws-brand-mint)] hover:underline">Terms of Service</a> and{" "}
                <a href="/privacy" className="text-[var(--ws-brand-mint)] hover:underline">Privacy Policy</a>.
              </label>
            </div>

            <button
              disabled={!selectedGateway || !agreeTerms}
              className={`w-full py-4 rounded-[var(--radius-control)] font-bold text-sm transition-colors disabled:opacity-50 ${
                selectedGateway && agreeTerms
                  ? "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2]"
                  : "border border-[var(--ws-border-container)] text-[var(--ws-foreground)]"
              }`}
              onClick={() => {
                alert("Order placed! Redirecting to payment...");
              }}
            >
              Place Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
