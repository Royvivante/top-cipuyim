"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { trackBeginCheckout } from "@/lib/analytics";

export function CartDrawer() {
  const isOpen = useUIStore((s) => s.isCartOpen);
  const closeCart = useUIStore((s) => s.closeCart);
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const totalPrice = useCartStore((s) => s.getTotalPrice());
  const totalItems = useCartStore((s) => s.getTotalItems());
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  // Lock body scroll + close on Escape
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) closeCart();
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, closeCart]);

  // (WhatsApp URL now built in checkout page after order creation)

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-label="עגלת קניות"
        aria-modal="true"
        className={cn(
          "fixed top-0 right-0 bottom-0 z-50 w-[90%] max-w-md bg-brand-black border-l border-surface-line flex flex-col transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-line shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-brand-orange" />
            <span className="font-bold text-brand-white">
              עגלת קניות
            </span>
            {hasHydrated && totalItems > 0 && (
              <span className="text-xs text-text-secondary font-accent text-ltr">
                ({totalItems})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
            aria-label="סגור עגלה"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {!hasHydrated ? (
            <div className="p-8 text-center text-text-secondary text-sm">
              טוען...
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center">
              <ShoppingCart className="w-12 h-12 text-surface-line mx-auto mb-4" />
              <p className="text-text-secondary text-sm mb-4">
                העגלה ריקה
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="inline-flex text-brand-orange hover:text-brand-orange-hover text-sm font-semibold transition-colors"
              >
                לקטלוג המוצרים
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-surface-line">
              {items.map((item) => {
                const unitPrice = item.salePrice ?? item.price;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <li key={item.productId} className="flex gap-3 p-4">
                    {/* Thumb */}
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-surface-dark shrink-0">
                      <Image
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="text-sm font-semibold text-brand-white hover:text-brand-orange line-clamp-2 leading-snug transition-colors"
                      >
                        {item.name}
                      </Link>

                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="w-7 h-7 flex items-center justify-center rounded bg-surface-dark border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 transition-colors"
                            aria-label="הפחת כמות"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-accent text-ltr text-brand-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="w-7 h-7 flex items-center justify-center rounded bg-surface-dark border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 transition-colors"
                            aria-label="הוסף כמות"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Price */}
                        <span className="tabular-nums-ltr text-sm font-bold text-brand-white">
                          ₪{lineTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="self-start w-7 h-7 flex items-center justify-center rounded text-text-secondary hover:text-status-error transition-colors shrink-0"
                      aria-label={`הסר ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {hasHydrated && items.length > 0 && (
          <div className="shrink-0 border-t border-surface-line p-5 space-y-4">
            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">סה״כ</span>
              <span className="tabular-nums-ltr text-xl font-black text-brand-white">
                ₪{totalPrice.toLocaleString()}
              </span>
            </div>

            {/* Checkout */}
            <Link
              href="/checkout"
              onClick={() => {
                closeCart();
                trackBeginCheckout(totalPrice, totalItems);
              }}
              className="w-full flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-bold py-3.5 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              המשך לתשלום
            </Link>

            {/* Clear */}
            <button
              type="button"
              onClick={clearCart}
              className="w-full text-center text-xs text-text-secondary hover:text-status-error transition-colors py-1"
            >
              רוקן עגלה
            </button>
          </div>
        )}
      </div>
    </>
  );
}
