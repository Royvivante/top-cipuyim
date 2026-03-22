"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { BeforeAfterContent, BeforeAfterPair } from "@/lib/supabase/queries/homepage";

/** Hardcoded fallback — used only when DB content is unavailable */
const FALLBACK: BeforeAfterContent = {
  heading: "לפני ואחרי",
  subheading: "ראו את ההבדל האמיתי — לפני ואחרי התקנה",
  cta: "רוצים תוצאה כזו? דברו איתנו",
  pairs: [
    {
      label: "חלונות כהים",
      before: {
        path: "/images/gallery/before-after-before.jpg",
        alt: "רכב לפני התקנת חלונות כהים",
        label: "לפני",
      },
      after: {
        path: "/images/gallery/before-after-after.jpg",
        alt: "רכב אחרי התקנת חלונות כהים וציפוי קרמי",
        label: "אחרי",
      },
    },
  ],
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface BeforeAfterProps {
  content?: BeforeAfterContent | null;
}

export function BeforeAfter({ content }: BeforeAfterProps) {
  const c = content ?? FALLBACK;
  const pairs = c.pairs.length > 0 ? c.pairs : FALLBACK.pairs;
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultiple = pairs.length > 1;

  const goPrev = useCallback(() => {
    setActiveIndex((i) => (i > 0 ? i - 1 : pairs.length - 1));
  }, [pairs.length]);

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i < pairs.length - 1 ? i + 1 : 0));
  }, [pairs.length]);

  const whatsAppUrl = buildWhatsAppUrl({
    type: "gallery",
    galleryVehicle: "חלונות כהים וציפוי קרמי",
  });

  const activePair = pairs[activeIndex] ?? pairs[0];

  return (
    <section
      className="section-spacing bg-surface-darker"
      aria-labelledby="before-after-heading"
    >
      <div className="container-site">
        {/* Header */}
        <motion.div
          className="text-center mb-10 md:mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        >
          <h2 id="before-after-heading" className="text-h2 text-brand-white mb-3">
            {c.heading}
          </h2>
          <p className="text-text-secondary text-lg">
            {c.subheading}
          </p>
        </motion.div>

        {/* Slider area */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          className="max-w-4xl mx-auto"
        >
          {/* Service label */}
          {activePair.label && (
            <div className="text-center mb-4">
              <span className="inline-block bg-brand-orange/15 text-brand-orange text-sm font-bold px-4 py-1.5 rounded-full">
                {activePair.label}
              </span>
            </div>
          )}

          {/* Carousel wrapper with arrows */}
          <div className="relative">
            {/* Left arrow (next in RTL) */}
            {hasMultiple && (
              <button
                type="button"
                onClick={goNext}
                className="absolute -left-4 md:-left-14 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/70 transition-all"
                aria-label="הזוג הבא"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Right arrow (prev in RTL) */}
            {hasMultiple && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute -right-4 md:-right-14 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/70 transition-all"
                aria-label="הזוג הקודם"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Slider */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
              >
                <Slider pair={activePair} onSwipeLeft={goNext} onSwipeRight={goPrev} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dot indicators */}
          {hasMultiple && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {pairs.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    i === activeIndex
                      ? "bg-brand-orange scale-125"
                      : "bg-white/25 hover:bg-white/40"
                  }`}
                  aria-label={`זוג ${i + 1}`}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center mt-10"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ duration: 0.5, ease: EASE_SMOOTH, delay: 0.15 }}
        >
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold px-8 py-3.5 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200 text-base"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            {c.cta}
          </a>
        </motion.div>
      </div>
    </section>
  );
}

// ── Individual Slider (before/after comparison) ──

interface SliderProps {
  pair: BeforeAfterPair;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

function Slider({ pair, onSwipeLeft, onSwipeRight }: SliderProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const swipeStartX = useRef<number | null>(null);

  const updatePosition = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, rawPercent)));
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      isDragging.current = true;
      swipeStartX.current = e.clientX;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      updatePosition(e.clientX);
    },
    [updatePosition]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      updatePosition(e.clientX);
    },
    [updatePosition]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (isDragging.current && swipeStartX.current !== null) {
        const deltaX = e.clientX - swipeStartX.current;
        // Only detect as swipe if the slider handle didn't move much
        // (i.e. user dragged horizontally without moving the slider divider much)
        const el = containerRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const startPercent =
            ((swipeStartX.current - rect.left) / rect.width) * 100;
          const endPercent =
            ((e.clientX - rect.left) / rect.width) * 100;
          const percentDelta = Math.abs(endPercent - startPercent);
          // If the pointer moved > 50px total but the slider position only changed slightly,
          // it's a navigation swipe, not a slider drag
          if (Math.abs(deltaX) > 50 && percentDelta < 15) {
            // RTL: swipe left (deltaX < 0) → next, swipe right → prev
            if (deltaX < 0) onSwipeLeft();
            else onSwipeRight();
          }
        }
      }
      isDragging.current = false;
      swipeStartX.current = null;
    },
    [onSwipeLeft, onSwipeRight]
  );

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/9] rounded-xl overflow-hidden cursor-col-resize select-none shadow-[var(--shadow-card-elevated)]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        isDragging.current = false;
        swipeStartX.current = null;
      }}
      role="slider"
      aria-label="השוואה לפני ואחרי"
      aria-valuenow={Math.round(position)}
      aria-valuemin={0}
      aria-valuemax={100}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPosition((p) => Math.max(2, p - 2));
        if (e.key === "ArrowRight") setPosition((p) => Math.min(98, p + 2));
      }}
    >
      {/* After image (full width, underneath) */}
      <Image
        src={pair.after.path}
        alt={pair.after.alt}
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 896px"
      />

      {/* Before image (clipped from the right in LTR coordinates) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      >
        <Image
          src={pair.before.path}
          alt={pair.before.alt}
          fill
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 896px"
        />
      </div>

      {/* Divider line */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white/80 z-10"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        {/* Handle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center">
          <svg
            className="w-5 h-5 text-brand-black"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3m8-6l3 3-3 3" />
          </svg>
        </div>
      </div>

      {/* Labels */}
      <span className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">
        {pair.before.label}
      </span>
      <span className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full z-10">
        {pair.after.label}
      </span>
    </div>
  );
}
