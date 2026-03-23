"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeftRight, Car, Pin } from "lucide-react";
import { GalleryCta } from "./gallery-cta";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";

const SERVICE_LABELS: Record<string, string> = {
  general: "כללי",
  ppf: "PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface GalleryCardProps {
  item: GalleryItem;
  index: number;
  onClick: () => void;
}

export function GalleryCard({ item, index, onClick }: GalleryCardProps) {
  const imageSrc = item.type === "before_after" ? item.afterImageUrl : item.imageUrl;
  const label = SERVICE_LABELS[item.serviceType] ?? item.serviceType;

  return (
    <motion.div
      role="button"
      tabIndex={0}
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(); }}
      className={`group relative overflow-hidden rounded-2xl cursor-pointer text-right w-full border border-white/5 hover:border-white/15 transition-colors duration-300 ${
        item.isFeatured ? "sm:col-span-2 sm:row-span-2" : ""
      }`}
      aria-label={item.title || "פריט גלריה"}
    >
      {/* Image */}
      <div className={`relative w-full overflow-hidden bg-surface-dark ${item.isFeatured ? "aspect-square" : "aspect-[4/3]"}`}>
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={item.title || "פריט גלריה"}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            sizes={
              item.isFeatured
                ? "(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 50vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            }
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-elevated">
            <Car className="w-12 h-12 text-white/10" />
          </div>
        )}

        {/* Pinned indicator */}
        {item.isPinned && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-purple-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-full">
            <Pin className="w-3 h-3" />
          </div>
        )}

        {/* Gradient overlay — always visible on mobile, on hover for desktop */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500" />

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 inset-x-0 p-4 md:translate-y-3 md:group-hover:translate-y-0 transition-transform duration-500 ease-out">
          <div className="space-y-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-400 delay-75">
            {item.title && (
              <h3 className="text-sm font-bold text-white leading-tight line-clamp-2 drop-shadow-lg">
                {item.title}
              </h3>
            )}
            {item.description && (
              <p className="text-xs text-white/70 line-clamp-1 drop-shadow">
                {item.description}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {item.serviceType !== "general" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-orange bg-brand-orange/25 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                  {label}
                </span>
              )}
              {item.type === "before_after" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-300 bg-blue-500/25 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                  <ArrowLeftRight className="w-2.5 h-2.5" />
                  לפני/אחרי
                </span>
              )}
              {item.vehicleInfo && (
                <span className="text-[10px] text-white/50 drop-shadow">
                  {item.vehicleInfo}
                </span>
              )}
            </div>
            <GalleryCta item={item} variant="card" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
