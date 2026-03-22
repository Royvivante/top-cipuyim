"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { trackAddToCart } from "@/lib/analytics";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  /** Optional class name for the root element */
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.salePrice != null;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-xl border border-surface-line bg-surface-elevated/50 overflow-hidden transition-all duration-300 hover:border-brand-orange/20 hover:shadow-[var(--shadow-card-hover)]",
        className
      )}
    >
      <AdminEditButton href={`/admin/products/${product.id}`} label={`עריכת ${product.name}`} />

      {/* Image area */}
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-surface-dark"
      >
        <Image
          src={product.images[0].src}
          alt={product.images[0].alt}
          fill
          className="object-cover transition-transform duration-500 ease-[var(--ease-smooth)] group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />

        {/* Badges */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          {product.isBestSeller && (
            <span className="bg-brand-orange text-white text-[11px] font-bold px-2.5 py-1 rounded-full leading-none">
              הכי נמכר
            </span>
          )}
          {product.isNew && (
            <span className="bg-status-success text-white text-[11px] font-bold px-2.5 py-1 rounded-full leading-none">
              חדש
            </span>
          )}
          {hasDiscount && (
            <span className="bg-status-error text-white text-[11px] font-bold px-2.5 py-1 rounded-full leading-none">
              {discountPercent}%−
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-surface-line text-brand-white text-[11px] font-bold px-2.5 py-1 rounded-full leading-none">
              אזל מהמלאי
            </span>
          )}
          {product.stock > 0 && product.stock <= 5 && (
            <span className="bg-status-warning text-brand-black text-[11px] font-bold px-2.5 py-1 rounded-full leading-none">
              מלאי אחרון
            </span>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        {/* Brand */}
        {product.brand && (
          <p className="text-[11px] text-text-secondary font-medium uppercase tracking-wider mb-1 font-accent text-ltr">
            {product.brand}
          </p>
        )}

        {/* Name */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-bold text-brand-white leading-snug line-clamp-2 mb-2 group-hover:text-brand-orange transition-colors duration-150">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-3.5 h-3.5",
                  i < Math.round(product.rating)
                    ? "fill-brand-orange text-brand-orange"
                    : "fill-surface-line text-surface-line"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-text-secondary font-accent text-ltr">
            ({product.reviewCount})
          </span>
        </div>

        {/* Spacer pushes price and actions to bottom */}
        <div className="mt-auto" />

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-3">
          <span className="tabular-nums-ltr text-lg font-black text-brand-white">
            ₪{effectivePrice.toLocaleString()}
          </span>
          {hasDiscount && (
            <span className="tabular-nums-ltr text-sm text-text-secondary line-through">
              ₪{product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => {
              if (product.stock === 0) return;
              addItem(product);
              useUIStore.getState().openCart();
              trackAddToCart({
                id: product.id,
                name: product.name,
                price: product.salePrice ?? product.price,
                quantity: 1,
              });
            }}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold py-2.5 rounded-lg transition-all duration-200",
              product.stock === 0
                ? "bg-surface-line text-text-secondary cursor-not-allowed"
                : "bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)]"
            )}
          >
            <ShoppingCart className="w-4 h-4" />
            {product.stock === 0 ? "אזל מהמלאי" : "הוסף לעגלה"}
          </button>
          <Link
            href={`/products/${product.slug}`}
            className="flex items-center justify-center px-3.5 py-2.5 rounded-lg border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 text-sm font-medium transition-all duration-200"
          >
            פרטים
          </Link>
        </div>
      </div>
    </article>
  );
}
