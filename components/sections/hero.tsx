"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { HeroContent } from "@/lib/supabase/queries/homepage";

/** Hardcoded fallback — used only when DB content is unavailable */
const FALLBACK: HeroContent = {
  headline: "הרכב שלך מגיע\nלהגנה ברמה אחרת.",
  subheadline:
    "חלונות כהים, ציפויי PPF וקרמיקה, עיטוף רכב ואביזרי 4x4 — התקנה מקצועית עם אחריות מלאה.",
  compatibility: "מתאים לרכבי סדאן, SUV, טנדרים ו-4x4",
  ctaPrimary: { label: "לקטלוג", href: "/products" },
  ctaSecondary: { label: "קבלו ייעוץ מהיר בוואטסאפ" },
  image: {
    path: "/images/hero/hero-main.jpg",
    alt: "רכב מצופה בציפוי קרמי פרימיום — TOP ציפויים",
  },
};

interface HeroProps {
  content?: HeroContent | null;
  variant?: "default" | "centered" | "split";
}

export function Hero({ content, variant = "default" }: HeroProps) {
  const c = content ?? FALLBACK;
  const whatsAppUrl = buildWhatsAppUrl();

  if (variant === "split") {
    return (
      <section
        className="relative min-h-[80svh] flex items-center overflow-hidden"
        aria-label="באנר ראשי"
      >
        <div className="absolute inset-0 bg-surface-darker" aria-hidden="true" />
        <div className="relative z-10 container-site">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            {/* Text — appears on right in RTL */}
            <div>
              <motion.h1
                className="text-hero text-brand-white whitespace-pre-line mb-6"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                {c.headline}
              </motion.h1>
              <motion.p
                className="text-lg md:text-xl text-text-secondary max-w-lg mb-4 leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
              >
                {c.subheadline}
              </motion.p>
              <motion.p
                className="text-sm text-brand-orange font-medium mb-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.25 }}
              >
                {c.compatibility}
              </motion.p>
              <motion.div
                className="flex flex-wrap gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              >
                <Link
                  href={c.ctaPrimary.href}
                  className="bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white font-semibold px-8 py-3.5 rounded-lg shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)] transition-all duration-200 text-base"
                >
                  {c.ctaPrimary.label}
                </Link>
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-brand-white/20 hover:border-brand-white/40 text-brand-white font-semibold px-8 py-3.5 rounded-lg backdrop-blur-sm hover:bg-white/5 transition-all duration-200 text-base"
                >
                  {c.ctaSecondary.label}
                </a>
              </motion.div>
            </div>
            {/* Image */}
            <motion.div
              className="relative aspect-[4/3] rounded-2xl overflow-hidden"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
            >
              <Image
                src={c.image.path}
                alt={c.image.alt}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                quality={85}
              />
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  const isCentered = variant === "centered";

  return (
    <section
      className="relative min-h-[100svh] flex items-end md:items-center overflow-hidden"
      aria-label="באנר ראשי"
    >
      {/* Background image */}
      <Image
        src={c.image.path}
        alt={c.image.alt}
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
        quality={85}
      />

      {/* Gradient overlays */}
      <div className={cn("absolute inset-0 gradient-hero-overlay", isCentered && "bg-black/50")} aria-hidden="true" />
      {!isCentered && <div className="absolute inset-0 gradient-hero-radial" aria-hidden="true" />}

      {/* Content */}
      <div className={cn("relative z-10 container-site pb-24 md:pb-0 pt-32 md:pt-0", isCentered && "flex flex-col items-center text-center")}>
        <div className={cn("max-w-2xl", isCentered && "mx-auto")}>
          <motion.h1
            className="text-hero text-brand-white whitespace-pre-line mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            {c.headline}
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-text-secondary max-w-lg mb-4 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.15,
            }}
          >
            {c.subheadline}
          </motion.p>

          <motion.p
            className="text-sm text-brand-orange font-medium mb-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            {c.compatibility}
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.3,
            }}
          >
            {/* Primary CTA */}
            <Link
              href={c.ctaPrimary.href}
              className="bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white font-semibold px-8 py-3.5 rounded-lg shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)] transition-all duration-200 text-base"
            >
              {c.ctaPrimary.label}
            </Link>

            {/* Secondary CTA */}
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-brand-white/20 hover:border-brand-white/40 text-brand-white font-semibold px-8 py-3.5 rounded-lg backdrop-blur-sm hover:bg-white/5 transition-all duration-200 text-base"
            >
              {c.ctaSecondary.label}
            </a>
          </motion.div>
        </div>
      </div>

      {/* Scroll hint */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 hidden md:block"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        aria-hidden="true"
      >
        <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
          <motion.div
            className="w-1 h-2.5 rounded-full bg-white/40"
            animate={{ y: [0, 8, 0] }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </motion.div>
    </section>
  );
}
