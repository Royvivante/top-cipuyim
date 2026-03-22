"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { ProductImage } from "@/types/product";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? images[0];

  // Keyboard navigation for gallery
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (images.length <= 1) return;
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i + 1) % images.length); // RTL: left = next
      } else if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i - 1 + images.length) % images.length);
      }
    },
    [images.length]
  );

  useEffect(() => {
    // Only bind when gallery is likely focused area (could be scoped further)
    return () => {};
  }, [handleKeyDown]);

  if (images.length === 0) return null;

  return (
    <div className="space-y-3" role="group" aria-label={`גלריית תמונות — ${productName}`}>
      {/* Main image */}
      <div
        className="relative aspect-[4/3] rounded-xl overflow-hidden bg-surface-dark"
        tabIndex={0}
        onKeyDown={(e) => {
          if (images.length <= 1) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActiveIndex((i) => (i + 1) % images.length);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setActiveIndex((i) => (i - 1 + images.length) % images.length);
          }
        }}
        aria-roledescription="carousel"
        aria-label={`תמונה ${activeIndex + 1} מתוך ${images.length}`}
      >
        <Image
          src={activeImage.src}
          alt={activeImage.alt}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="tablist" aria-label="תמונות מוצר">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              onClick={() => setActiveIndex(idx)}
              aria-label={`${productName} — תמונה ${idx + 1}`}
              aria-selected={idx === activeIndex}
              className={cn(
                "relative w-16 h-16 md:w-20 md:h-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all duration-150",
                idx === activeIndex
                  ? "border-brand-orange shadow-[var(--shadow-glow-orange)]"
                  : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover"
                sizes="80px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
