"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Quote, User, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { Testimonial } from "@/types/testimonial";
import type { TestimonialsContent } from "@/lib/supabase/queries/homepage";

const DEFAULTS = {
  heading: "לקוחות שכבר שדרגו — ולא חזרו אחורה",
  subheading: "דירוג ממוצע של 4.9 כוכבים מתוך 5,000+ לקוחות",
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: EASE_SMOOTH,
      delay: i * 0.08,
    },
  }),
};

interface TestimonialsProps {
  testimonials: Testimonial[];
  variant?: "cards" | "carousel" | "large-quote";
  content?: TestimonialsContent | null;
}

export function Testimonials({ testimonials, variant = "cards", content }: TestimonialsProps) {
  const c = { ...DEFAULTS, ...content };
  return (
    <section className="section-spacing bg-surface-darker" aria-labelledby="testimonials-heading">
      <div className="container-site">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="testimonials-heading" className="text-h2 text-brand-white mb-3">
            {c.heading}
          </h2>
          <p className="text-text-secondary text-lg">
            {c.subheading}
          </p>
        </div>

        {variant === "carousel" ? (
          <div className="flex gap-5 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 scrollbar-none">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="shrink-0 w-[80vw] sm:w-[50vw] lg:w-[33vw] snap-start"
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
        ) : variant === "large-quote" ? (
          <LargeQuoteView testimonials={testimonials} />
        ) : (
          /* Cards grid (default) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="group relative flex flex-col rounded-xl border border-surface-line bg-surface-elevated/50 p-6 transition-all duration-300 hover:border-brand-orange/20 hover:shadow-[var(--shadow-card-hover)] h-full">
      <AdminEditButton href={`/admin/testimonials/${testimonial.id}`} label={`עריכת המלצה של ${testimonial.name}`} />

      <Quote
        className="w-8 h-8 text-brand-orange/20 mb-4 shrink-0"
        strokeWidth={1.5}
        aria-hidden="true"
      />

      <blockquote className="text-sm text-text-primary leading-relaxed mb-5 flex-1">
        &ldquo;{testimonial.text}&rdquo;
      </blockquote>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-surface-line">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full shrink-0 overflow-hidden bg-surface-dark flex items-center justify-center">
            {testimonial.avatar ? (
              <Image
                src={testimonial.avatar}
                alt={testimonial.name}
                width={36}
                height={36}
                className="object-cover w-full h-full"
              />
            ) : (
              <User className="w-4 h-4 text-text-secondary" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-brand-white truncate">
              {testimonial.name}
            </p>
            <p className="text-xs text-text-secondary font-accent text-ltr truncate">
              {testimonial.vehicleMake} {testimonial.vehicleModel} {testimonial.vehicleYear}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0" aria-label={`דירוג ${testimonial.rating} מתוך 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={cn(
                "w-3.5 h-3.5",
                i < testimonial.rating
                  ? "fill-brand-orange text-brand-orange"
                  : "fill-surface-line text-surface-line"
              )}
            />
          ))}
        </div>
      </div>
    </article>
  );
}

function LargeQuoteView({ testimonials }: { testimonials: Testimonial[] }) {
  const [current, setCurrent] = useState(0);
  if (testimonials.length === 0) return null;
  const t = testimonials[current];

  return (
    <div className="max-w-3xl mx-auto text-center">
      <motion.div
        key={t.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_SMOOTH }}
      >
        <Quote className="w-12 h-12 text-brand-orange/30 mx-auto mb-6" strokeWidth={1.5} aria-hidden="true" />
        <blockquote className="text-xl md:text-2xl text-text-primary leading-relaxed mb-8 font-medium">
          &ldquo;{t.text}&rdquo;
        </blockquote>
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-dark flex items-center justify-center">
            {t.avatar ? (
              <Image src={t.avatar} alt={t.name} width={40} height={40} className="object-cover w-full h-full" />
            ) : (
              <User className="w-5 h-5 text-text-secondary" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-brand-white">{t.name}</p>
            <p className="text-xs text-text-secondary font-accent text-ltr">
              {t.vehicleMake} {t.vehicleModel} {t.vehicleYear}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-0.5 mb-8" aria-label={`דירוג ${t.rating} מתוך 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={cn(
                "w-4 h-4",
                i < t.rating ? "fill-brand-orange text-brand-orange" : "fill-surface-line text-surface-line"
              )}
            />
          ))}
        </div>
      </motion.div>

      {testimonials.length > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setCurrent((p) => (p - 1 + testimonials.length) % testimonials.length)}
            className="p-2 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors"
            aria-label="הקודם"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <span className="text-xs text-white/40 tabular-nums-ltr">
            {current + 1} / {testimonials.length}
          </span>
          <button
            type="button"
            onClick={() => setCurrent((p) => (p + 1) % testimonials.length)}
            className="p-2 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors"
            aria-label="הבא"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
