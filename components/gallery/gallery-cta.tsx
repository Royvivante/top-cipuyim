"use client";

import { MessageCircle, FileText } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";

const SERVICE_LABELS: Record<string, string> = {
  general: "שירותי ציפוי",
  ppf: "ציפוי PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface GalleryCtaProps {
  item: GalleryItem;
  variant: "card" | "lightbox";
}

export function GalleryCta({ item, variant }: GalleryCtaProps) {
  const serviceLabel = SERVICE_LABELS[item.serviceType] || "שירותי ציפוי";

  const whatsappUrl = buildWhatsAppUrl({
    type: "gallery",
    galleryVehicle: item.vehicleInfo || undefined,
    galleryServiceLabel: serviceLabel,
  });

  const quoteUrl = buildWhatsAppUrl({
    type: "gallery_quote",
    galleryVehicle: item.vehicleInfo || undefined,
    galleryServiceLabel: serviceLabel,
  });

  if (variant === "card") {
    return (
      <div className="flex items-center gap-1.5 mt-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors"
        >
          <MessageCircle className="w-3 h-3" />
          WhatsApp
        </a>
        <a
          href={quoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 bg-brand-orange hover:bg-brand-orange-hover text-white text-[10px] font-bold px-2.5 py-1 rounded-full transition-colors"
        >
          <FileText className="w-3 h-3" />
          הצעת מחיר
        </a>
      </div>
    );
  }

  // lightbox variant
  return (
    <div className="bg-white/5 backdrop-blur-md rounded-xl p-4 mt-3">
      <p className="text-sm text-white/70 mb-3 text-center">
        מעוניינים ב{serviceLabel}?
      </p>
      <div className="flex items-center justify-center gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          שלחו הודעה
        </a>
        <a
          href={quoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
        >
          <FileText className="w-4 h-4" />
          הצעת מחיר
        </a>
      </div>
    </div>
  );
}
