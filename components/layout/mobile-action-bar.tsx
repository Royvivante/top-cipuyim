"use client";

import Link from "next/link";
import { ShoppingCart, Phone, MessageCircle } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface MobileActionBarProps {
  phoneRaw: string;
}

export function MobileActionBar({ phoneRaw }: MobileActionBarProps) {
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const hasHydrated = useCartStore((s) => s.hasHydrated);

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-dark pb-safe"
      aria-label="ניווט מהיר"
    >
      <div className="flex items-center justify-around h-14">
        {/* Catalog */}
        <Link
          href="/products"
          className="relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-text-secondary hover:text-brand-orange active:text-brand-orange transition-colors"
          aria-label="לקטלוג המוצרים"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="text-[10px] font-medium">קטלוג</span>
          {hasHydrated && cartCount > 0 && (
            <span className="absolute top-1.5 mr-4 min-w-[16px] h-[16px] flex items-center justify-center rounded-full bg-brand-orange text-white text-[9px] font-bold font-accent leading-none px-0.5">
              {cartCount > 99 ? "99+" : cartCount}
            </span>
          )}
        </Link>

        {/* WhatsApp */}
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-whatsapp hover:text-whatsapp-hover active:text-whatsapp-hover transition-colors"
          aria-label="פתח שיחת וואטסאפ"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-[10px] font-medium">וואטסאפ</span>
        </a>

        {/* Phone */}
        <a
          href={`tel:${phoneRaw}`}
          className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-text-secondary hover:text-brand-orange active:text-brand-orange transition-colors"
          aria-label="התקשר אלינו"
        >
          <Phone className="w-5 h-5" />
          <span className="text-[10px] font-medium">התקשרו</span>
        </a>
      </div>
    </nav>
  );
}
