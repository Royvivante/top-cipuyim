"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { createOrder } from "@/lib/actions/orders";

export function CheckoutClient() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const totalPrice = useCartStore((s) => s.getTotalPrice());
  const totalItems = useCartStore((s) => s.getTotalItems());
  const clearCart = useCartStore((s) => s.clearCart);
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; outOfStockItems?: string[] } | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Prevent double-submit
    if (submittedRef.current || submitting) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError(null);

    const cartItems = items.map((item) => ({
      productId: item.productId,
      name: item.name,
      sku: item.sku,
      price: item.salePrice ?? item.price,
      quantity: item.quantity,
    }));

    const result = await createOrder(
      { customerName: name, customerPhone: phone, customerNotes: notes },
      cartItems
    );

    if (result.success) {
      // Store order data in sessionStorage for the success page
      sessionStorage.setItem(
        "lastOrder",
        JSON.stringify({
          orderNumber: result.orderNumber,
          whatsAppUrl: result.whatsAppUrl,
          total: totalPrice,
          itemCount: totalItems,
          customerName: name,
        })
      );

      clearCart();
      router.push(`/order-success?order=${encodeURIComponent(result.orderNumber)}`);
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
              className="w-full flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  שולח הזמנה...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  שלח הזמנה בוואטסאפ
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

            <div className="border-t border-surface-line pt-4 flex items-center justify-between">
              <span className="text-sm text-text-secondary">סה״כ</span>
              <span className="tabular-nums-ltr text-xl font-black text-brand-white">
                ₪{totalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
