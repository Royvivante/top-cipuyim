"use client";

import { useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, ArrowLeftRight } from "lucide-react";
import { GalleryBeforeAfter } from "./gallery-before-after";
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

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null;
  const item = activeIndex !== null ? items[activeIndex] : null;
  const dirRef = useRef<1 | -1>(1);
  const swipeStartX = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    if (activeIndex === null) return;
    dirRef.current = -1;
    onNavigate(activeIndex > 0 ? activeIndex - 1 : items.length - 1);
  }, [activeIndex, items.length, onNavigate]);

  const goNext = useCallback(() => {
    if (activeIndex === null) return;
    dirRef.current = 1;
    onNavigate(activeIndex < items.length - 1 ? activeIndex + 1 : 0);
  }, [activeIndex, items.length, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      // RTL: ArrowLeft = next, ArrowRight = prev
      if (e.key === "ArrowLeft") goNext();
      if (e.key === "ArrowRight") goPrev();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose, goNext, goPrev]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - swipeStartX.current;
    if (Math.abs(deltaX) > 60) {
      // RTL: swipe left (deltaX < 0) = next, swipe right = prev
      if (deltaX < 0) goNext();
      else goPrev();
    }
    swipeStartX.current = null;
  };

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 left-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="סגור"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Counter */}
          <div className="absolute top-4 right-4 z-20 text-white/60 text-sm font-accent">
            {(activeIndex ?? 0) + 1} / {items.length}
          </div>

          {/* Navigation arrows */}
          {items.length > 1 && (
            <>
              <button
                onClick={goNext}
                className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="הבא"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={goPrev}
                className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="הקודם"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Content */}
          <div
            className="relative z-10 w-full max-w-4xl mx-4 md:mx-8"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: dirRef.current * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dirRef.current * -60 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                {item.type === "before_after" ? (
                  <GalleryBeforeAfter
                    beforeUrl={item.beforeImageUrl}
                    afterUrl={item.afterImageUrl}
                    beforeLabel={item.beforeLabel}
                    afterLabel={item.afterLabel}
                  />
                ) : (
                  <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.title || "גלריה"}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1024px) 95vw, 900px"
                      priority
                    />
                  </div>
                )}

                {/* Info bar */}
                <div className="flex items-center justify-between gap-4 px-1">
                  <div className="space-y-1">
                    {item.title && (
                      <h3 className="text-lg font-bold text-white">{item.title}</h3>
                    )}
                    {item.description && (
                      <p className="text-sm text-white/60 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.serviceType !== "general" && (
                      <span className="text-xs font-bold text-brand-orange bg-brand-orange/15 px-3 py-1 rounded-full">
                        {SERVICE_LABELS[item.serviceType]}
                      </span>
                    )}
                    {item.type === "before_after" && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 bg-blue-500/15 px-3 py-1 rounded-full">
                        <ArrowLeftRight className="w-3 h-3" />
                        לפני/אחרי
                      </span>
                    )}
                    {item.vehicleInfo && (
                      <span className="text-xs text-white/40">{item.vehicleInfo}</span>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <GalleryCta item={item} variant="lightbox" />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
