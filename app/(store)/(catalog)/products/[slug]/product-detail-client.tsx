"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Star, ShoppingCart, Truck, Shield, Check, PackageX } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useUIStore } from "@/stores/ui-store";
import { useVehicleStore } from "@/stores/vehicle-store";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackViewItem, trackAddToCart } from "@/lib/analytics";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { ProductCard } from "@/components/ui/product-card";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { Product } from "@/types/product";

interface Props {
  product: Product;
  relatedProducts: Product[];
  upsellProducts?: Product[];
}

export function ProductDetailClient({ product, relatedProducts, upsellProducts = [] }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const vehicleLabel = useVehicleStore((s) => s.displayLabel());
  const hasVehicle = useVehicleStore((s) => s.isComplete());
  const selectedMake = useVehicleStore((s) => s.selectedMake);
  const selectedModel = useVehicleStore((s) => s.selectedModel);
  const selectedYear = useVehicleStore((s) => s.selectedYear);

  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount = product.salePrice != null;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.salePrice!) / product.price) * 100)
    : 0;

  // Check vehicle compatibility
  const isVehicleCompatible =
    hasVehicle &&
    product.vehicleCompatibility.some(
      (v) =>
        v.make === selectedMake &&
        v.model === selectedModel &&
        selectedYear! >= v.yearFrom &&
        selectedYear! <= v.yearTo
    );

  // Track product view
  useEffect(() => {
    trackViewItem({
      id: product.id,
      name: product.name,
      price: effectivePrice,
      category: product.categorySlug,
    });
  }, [product.id, product.name, effectivePrice, product.categorySlug]);

  const whatsAppUrl = buildWhatsAppUrl({
    type: "product",
    productName: product.name,
    sku: product.sku,
    vehicleLabel: hasVehicle ? vehicleLabel : undefined,
  });

  return (
    <div className="relative container-site py-8 md:py-12">
      <AdminEditButton href={`/admin/products/${product.id}`} label={`עריכת ${product.name}`} />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-secondary mb-6" aria-label="ניווט">
        <Link href="/" className="hover:text-brand-white transition-colors">
          דף הבית
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/products" className="hover:text-brand-white transition-colors">
          קטלוג
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-text-primary truncate">{product.name}</span>
      </nav>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
        {/* Gallery */}
        <ProductGallery images={product.images} productName={product.name} />

        {/* Info */}
        <div>
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            {product.isBestSeller && (
              <span className="bg-brand-orange text-white text-xs font-bold px-2.5 py-1 rounded-full">
                הכי נמכר
              </span>
            )}
            {product.isNew && (
              <span className="bg-status-success text-white text-xs font-bold px-2.5 py-1 rounded-full">
                חדש
              </span>
            )}
            {hasDiscount && (
              <span className="bg-status-error text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {discountPercent}% הנחה
              </span>
            )}
          </div>

          {/* Brand */}
          {product.brand && (
            <p className="text-xs text-text-secondary font-accent text-ltr uppercase tracking-wider mb-1">
              {product.brand}
            </p>
          )}

          {/* Name */}
          <h1 className="text-h2 text-brand-white mb-4">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-4 h-4",
                    i < Math.round(product.rating)
                      ? "fill-brand-orange text-brand-orange"
                      : "fill-surface-line text-surface-line"
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-text-secondary font-accent text-ltr">
              {product.rating} ({product.reviewCount} ביקורות)
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="tabular-nums-ltr text-3xl font-black text-brand-white">
              ₪{effectivePrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="tabular-nums-ltr text-lg text-text-secondary line-through">
                ₪{product.price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="text-text-secondary leading-relaxed mb-4">
            {product.shortDescription}
          </p>

          {/* Stock indicator */}
          {product.stock === 0 ? (
            <div className="flex items-center gap-2 text-status-error text-sm font-medium mb-6">
              <PackageX className="w-4 h-4 shrink-0" />
              <span>אזל מהמלאי</span>
            </div>
          ) : product.stock <= 5 ? (
            <div className="flex items-center gap-2 text-status-warning text-sm font-medium mb-6">
              <Check className="w-4 h-4 shrink-0" />
              <span>מלאי אחרון — נותרו {product.stock} יחידות</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-status-success text-sm font-medium mb-6">
              <Check className="w-4 h-4 shrink-0" />
              <span>במלאי</span>
            </div>
          )}

          {/* Vehicle compatibility notice */}
          {hasVehicle && (
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-3 mb-6 text-sm font-medium",
                isVehicleCompatible
                  ? "bg-status-success/10 text-status-success border border-status-success/20"
                  : "bg-status-error/10 text-status-error border border-status-error/20"
              )}
            >
              {isVehicleCompatible ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>
                    מתאים ל-
                    <span className="font-accent text-ltr">{vehicleLabel}</span>
                  </span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 shrink-0" />
                  <span>
                    לא מתאים ל-
                    <span className="font-accent text-ltr">{vehicleLabel}</span>
                  </span>
                </>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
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
                  price: effectivePrice,
                  quantity: 1,
                });
              }}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 font-bold py-3.5 rounded-lg transition-all duration-200",
                product.stock === 0
                  ? "bg-surface-line text-text-secondary cursor-not-allowed"
                  : "bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)]"
              )}
            >
              <ShoppingCart className="w-5 h-5" />
              {product.stock === 0 ? "אזל מהמלאי" : "הוסף לעגלה"}
            </button>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold py-3.5 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              שאלו אותנו
            </a>
          </div>

          {/* Meta info */}
          <div className="space-y-3 border-t border-surface-line pt-5">
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Truck className="w-4 h-4 shrink-0" />
              <span>
                {product.requiresInstallation
                  ? `התקנה מקצועית — ${product.deliveryDays} ימי עסקים`
                  : `משלוח תוך ${product.deliveryDays} ימי עסקים`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-text-secondary">
              <Shield className="w-4 h-4 shrink-0" />
              <span>אחריות מלאה על חומרים ועבודה</span>
            </div>
            <div className="text-xs text-text-secondary">
              מק״ט: <span className="font-accent text-ltr">{product.sku}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full description */}
      <div className="mb-16">
        <h2 className="text-h3 text-brand-white mb-4">תיאור מלא</h2>
        <p className="text-text-secondary leading-relaxed max-w-3xl">
          {product.fullDescription}
        </p>
      </div>

      {/* Compatibility table */}
      {product.vehicleCompatibility.length > 0 && (
        <div className="mb-16">
          <h2 className="text-h3 text-brand-white mb-4">תאימות לרכבים</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-line text-text-secondary">
                  <th className="text-right py-3 px-4 font-medium">יצרן</th>
                  <th className="text-right py-3 px-4 font-medium">דגם</th>
                  <th className="text-right py-3 px-4 font-medium">שנים</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-line">
                {product.vehicleCompatibility.map((v, i) => (
                  <tr key={i} className="hover:bg-surface-elevated/50 transition-colors">
                    <td className="py-2.5 px-4 text-brand-white font-accent text-ltr">
                      {v.make}
                    </td>
                    <td className="py-2.5 px-4 text-brand-white font-accent text-ltr">
                      {v.model}
                    </td>
                    <td className="py-2.5 px-4 text-text-secondary font-accent text-ltr">
                      {v.yearFrom}–{v.yearTo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upsell products */}
      {upsellProducts.length > 0 && (
        <div className="mb-16">
          <h2 className="text-h3 text-brand-white mb-6">אולי יעניין אותך גם</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {upsellProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-h3 text-brand-white mb-6">מוצרים דומים</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
