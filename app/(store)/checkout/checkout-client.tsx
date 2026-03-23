"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShoppingCart, AlertTriangle, ArrowRight, Loader2, Lock, Tag, X } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { createOrder } from "@/lib/actions/orders";
import { validateCoupon } from "@/lib/actions/coupons";
import { trackPaymentRedirected } from "@/lib/analytics";

export function CheckoutClient() {
  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore((s) => s.getTotalPrice());
  const discountedTotal = useCartStore((s) => s.getDiscountedTotal());
  const totalItems = useCartStore((s) => s.getTotalItems());
  const clearCart = useCartStore((s) => s.clearCart);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const couponCode = useCartStore((s) => s.couponCode);
  const discountAmount = useCartStore((s) => s.discountAmount);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const searchParams = useSearchParams();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; outOfStockItems?: string[] } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  // Coupon input state
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // UTM params
  const [utmSource] = useState(() => searchParams.get("utm_source") ?? "");
  const [utmMedium] = useState(() => searchParams.get("utm_medium") ?? "");
  const [utmCampaign] = useState(() => searchParams.get("utm_campaign") ?? "");

  // Anti-duplicate: prevent double-submit
  const submittedRef = useRef(false);

  if (!hasHydrated) {
    return (
      <div className="container-site py-16 text-center text-text-secondary">
        טוען...
      </div>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <div className="container-site py-16 text-center">
        <ShoppingCart className="w-16 h-16 text-surface-line mx-auto mb-4" />
        <h1 className="text-h2 text-brand-white mb-4">העגלה ריקה</h1>
        <Link
          href="/products"
          className="inline-flex text-brand-orange hover:text-brand-orange-hover font-semibold transition-colors"
        >
          לקטלוג המוצרים
        </Link>
      </div>
    );
  }

  async function handleApplyCoupon() {
    const code = couponInput.trim();
    if (!code) return;

    setCouponLoading(true);
    setCouponError(null);

    const result = await validateCoupon(code, totalPrice);

    if (result.valid) {
      applyCoupon(code, result.discountAmount);
      setCouponInput("");
    } else {
      setCouponError(result.error);
    }

    setCouponLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Prevent double-submit
    if (submittedRef.current || submitting) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);

    // Send only productId + quantity (prices fetched server-side)
    const cartItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const result = await createOrder(
      { customerName: name, customerPhone: phone, customerNotes: notes, customerEmail: email },
      cartItems,
      couponCode || undefined,
      discountAmount || undefined,
      utmSource || undefined,
      utmMedium || undefined,
      utmCampaign || undefined
    );

    if (result.success) {
      trackPaymentRedirected(result.orderNumber, discountedTotal);
      clearCart();
      // Full redirect to payment page
      window.location.href = result.redirectUrl;
    } else {
      // Allow retry on error
      submittedRef.current = false;
      setSubmitting(false);
      setError({
        message: result.error,
        outOfStockItems: "outOfStockItems" in result ? result.outOfStockItems : undefined,
      });
    }
  }

  return (
    <div className="container-site py-8 md:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-secondary mb-8" aria-label="ניווט">
        <Link href="/" className="hover:text-brand-white transition-colors">
          דף הבית
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-text-primary">השלמת הזמנה</span>
      </nav>

      <h1 className="text-h2 text-brand-white mb-8">השלמת הזמנה</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
        {/* Form — 3 cols */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error display */}
            {error && (
              <div className="bg-status-error/10 border border-status-error/20 rounded-lg p-4">
                <div className="flex items-center gap-2 text-status-error font-medium mb-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error.message}</span>
                </div>
                {error.outOfStockItems && error.outOfStockItems.length > 0 && (
                  <ul className="list-disc list-inside text-sm text-status-error/80 space-y-1 mr-6">
                    {error.outOfStockItems.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Name */}
            <div>
              <label htmlFor="customerName" className="block text-sm font-medium text-brand-white mb-2">
                שם מלא <span className="text-status-error">*</span>
              </label>
              <input
                id="customerName"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ישראל ישראלי"
                disabled={submitting}
                className="w-full bg-surface-dark border border-surface-line rounded-lg px-4 py-3 text-brand-white placeholder:text-text-secondary/50 focus:outline-none focus:border-brand-orange transition-colors disabled:opacity-50"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="customerPhone" className="block text-sm font-medium text-brand-white mb-2">
                טלפון <span className="text-status-error">*</span>
              </label>
              <input
                id="customerPhone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="050-7255522"
                dir="ltr"
                disabled={submitting}
                className="w-full bg-surface-dark border border-surface-line rounded-lg px-4 py-3 text-brand-white placeholder:text-text-secondary/50 focus:outline-none focus:border-brand-orange transition-colors font-accent text-ltr disabled:opacity-50"
              />
            </div>

            {/* Email (optional) */}
            <div>
              <label htmlFor="customerEmail" className="block text-sm font-medium text-brand-white mb-2">
                אימייל (אופציונלי)
              </label>
              <input
                id="customerEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                dir="ltr"
                disabled={submitting}
                className="w-full bg-surface-dark border border-surface-line rounded-lg px-4 py-3 text-brand-white placeholder:text-text-secondary/50 focus:outline-none focus:border-brand-orange transition-colors font-accent text-ltr disabled:opacity-50"
              />
              <p className="text-xs text-text-secondary/60 mt-1">לקבלת עדכונים על ההזמנה</p>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="customerNotes" className="block text-sm font-medium text-brand-white mb-2">
                הערות (אופציונלי)
              </label>
              <textarea
                id="customerNotes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="הערות למשלוח, כתובת, וכו׳..."
                rows={3}
                disabled={submitting}
                className="w-full bg-surface-dark border border-surface-line rounded-lg px-4 py-3 text-brand-white placeholder:text-text-secondary/50 focus:outline-none focus:border-brand-orange transition-colors resize-none disabled:opacity-50"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-lg shadow-lg transition-all duration-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  מעבד...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  המשך לתשלום
                </>
              )}
            </button>

            {/* Back to shopping */}
            <div className="text-center">
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-brand-orange transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                המשך קניות
              </Link>
            </div>
          </form>
        </div>

        {/* Order Summary — 2 cols */}
        <div className="lg:col-span-2">
          <div className="bg-surface-elevated/50 border border-surface-line rounded-xl p-5 sticky top-24">
            <h2 className="text-lg font-bold text-brand-white mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-brand-orange" />
              סיכום הזמנה
              <span className="text-sm font-normal text-text-secondary font-accent text-ltr">
                ({totalItems})
              </span>
            </h2>

            <ul className="divide-y divide-surface-line mb-4">
              {items.map((item) => {
                const unitPrice = item.salePrice ?? item.price;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <li key={item.productId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-surface-dark shrink-0">
                      <Image
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-brand-white line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {item.quantity} x ₪{unitPrice.toLocaleString()}
                      </p>
                    </div>
                    <span className="tabular-nums-ltr text-sm font-bold text-brand-white shrink-0 self-center">
                      ₪{lineTotal.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Coupon input */}
            <div className="border-t border-surface-line pt-4 space-y-3">
              {couponCode ? (
                <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-green-400">
                    <Tag className="w-4 h-4" />
                    <span>קופון: <span className="font-bold">{couponCode}</span></span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-green-400/60 hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="קוד קופון"
                      dir="ltr"
                      className="flex-1 bg-surface-dark border border-surface-line rounded-lg px-3 py-2 text-sm text-brand-white placeholder:text-text-secondary/50 focus:outline-none focus:border-brand-orange transition-colors font-accent"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                      className="bg-brand-orange/10 hover:bg-brand-orange/20 text-brand-orange text-sm font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-40"
                    >
                      {couponLoading ? "..." : "החל"}
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-status-error mt-1">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="border-t border-surface-line pt-4 space-y-2">
              {couponCode && discountAmount > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">סכום ביניים</span>
                    <span className="tabular-nums-ltr text-sm text-text-secondary">
                      ₪{totalPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-green-400">
                    <span className="text-sm">הנחה ({couponCode})</span>
                    <span className="tabular-nums-ltr text-sm font-bold">
                      -₪{discountAmount.toLocaleString()}
                    </span>
                  </div>
                </>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-secondary">סה״כ</span>
                <span className="tabular-nums-ltr text-xl font-black text-brand-white">
                  ₪{discountedTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
