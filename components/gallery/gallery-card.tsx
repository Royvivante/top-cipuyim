"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeftRight, Car } from "lucide-react";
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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick(); }}
      className={`group relative overflow-hidden rounded-xl cursor-pointer text-right w-full ${
        item.isFeatured ? "col-span-2 row-span-2" : ""
      }`}
      aria-label={item.title || "פריט גלריה"}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-dark">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={item.title || "פריט גלריה"}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes={
              item.isFeatured
                ? "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 50vw"
                : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
            }
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-surface-elevated">
            <Car className="w-10 h-10 text-white/10" />
          </div>
        )}

        {/* Glassmorphism overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-0 group-hover:opacity-100 md:transition-opacity md:duration-300 max-md:opacity-100" />

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 inset-x-0 p-4 translate-y-2 group-hover:translate-y-0 md:transition-transform md:duration-300 max-md:translate-y-0">
          <div className="backdrop-blur-md bg-black/40 rounded-lg p-3 space-y-1.5 opacity-0 group-hover:opacity-100 md:transition-opacity md:duration-300 max-md:opacity-100">
            {item.title && (
              <h3 className="text-sm font-bold text-white leading-tight line-clamp-2">
                {item.title}
              </h3>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {item.serviceType !== "general" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-orange bg-brand-orange/20 px-2 py-0.5 rounded-full">
                  {label}
                </span>
              )}
              {item.type === "before_after" && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                  <ArrowLeftRight className="w-2.5 h-2.5" />
                  לפני/אחרי
                </span>
              )}
              {item.vehicleInfo && (
                <span className="text-[10px] text-white/60">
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
