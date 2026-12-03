"use client";

/**
 * WebServicers — CartClient
 * Client component for cart interactivity (coupons, remove, totals).
 */

import React, { useState } from "react";
import Link from "next/link";

interface CartItem {
  id: string;
  product: { id: string; name: string; slug: string; shortDesc?: string | null };
  package: { id: string; name: string; price: number; billingCycle: string };
  billingCycle: string;
  addonIds: string[] | null;
  quantity: number;
  requirementsJson: Record<string, unknown> | null;
}

interface CartClientProps {
  cartItems: CartItem[];
  subtotal: number;
}

export default function CartClient({ cartItems, subtotal }: CartClientProps) {
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discountAmount: number; discountType: string; discountValue: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  async function applyCoupon() {
    if (!couponCode.trim()) return;
    setCouponError("");
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode.trim(), orderTotal: subtotal }),
    });
    const data = await res.json();
    if (data.valid) {
      setCoupon(data);
      setAppliedDiscount(data.discountAmount);
    } else {
      setCouponError(data.error || "Invalid coupon");
    }
  }

  async function removeItem(id: string) {
    await fetch(`/api/cart?id=${id}`, { method: "DELETE" });
    window.location.reload();
  }

  const total = Math.max(0, subtotal - appliedDiscount);

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-[var(--ws-text-secondary)] mb-6">Your cart is empty.</p>
        <Link href="/services" className="px-6 py-3 bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm rounded-[var(--radius-control)] hover:bg-[#4d55c2] transition-colors">
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-12">
      {/* Cart items */}
      <div className="lg:col-span-2 space-y-6">
        {cartItems.map((item) => (
          <div key={item.id} className="p-6 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)]">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-base">{item.product.name}</h3>
                <p className="text-sm text-[var(--ws-text-secondary)]">{item.package.name} &bull; {item.package.billingCycle}</p>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="text-xs text-[var(--destructive)] hover:underline font-mono-label"
              >
                Remove
              </button>
            </div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { /* decrement */ }}
                  className="w-8 h-8 rounded border border-[var(--ws-border-container)] flex items-center justify-center hover:bg-[var(--secondary)]"
                >
                  &minus;
                </button>
                <span className="font-mono-label text-sm">{item.quantity}</span>
                <button
                  onClick={() => { /* increment */ }}
                  className="w-8 h-8 rounded border border-[var(--ws-border-container)] flex items-center justify-center hover:bg-[var(--secondary)]"
                >
                  &plus;
                </button>
              </div>
              <span className="text-lg font-bold">${(item.package.price * item.quantity).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Order summary */}
      <div className="lg:col-span-1">
        <div className="p-8 rounded-[var(--radius-surface)] border border-[var(--ws-border-container)] bg-[var(--ws-card)] sticky top-24">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>

          <div className="space-y-3 mb-6 text-sm">
            <div className="flex justify-between text-[var(--ws-text-secondary)]">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {coupon && (
              <div className="flex justify-between text-[var(--ws-brand-mint)]">
                <span>Coupon ({coupon.code})</span>
                <span>-${appliedDiscount.toFixed(2)}</span>
              </div>
            )}
            {couponError && (
              <div className="flex justify-between text-[var(--destructive)]">
                <span>Coupon</span>
                <span>{couponError}</span>
              </div>
            )}
          </div>

          <div className="border-t border-[var(--ws-border-container)] pt-4">
            <div className="flex justify-between text-lg font-bold mb-6">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {!coupon && (
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full h-9 rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] mb-2"
                />
                <button
                  onClick={applyCoupon}
                  disabled={!couponCode.trim()}
                  className="w-full py-2 rounded-[var(--radius-control)] bg-[var(--ws-brand-lilac-deep)] text-white font-mono-label text-sm disabled:opacity-50 hover:bg-[#4d55c2] transition-colors"
                >
                  Apply Coupon
                </button>
              </div>
            )}

            <Link
              href="/checkout"
              className="w-full py-4 bg-[var(--ws-brand-lilac-deep)] text-white font-bold rounded-[var(--radius-control)] text-center hover:bg-[#4d55c2] transition-colors block"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
