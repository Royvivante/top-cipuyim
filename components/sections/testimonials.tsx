"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Quote, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { Testimonial } from "@/types/testimonial";

const SECTION_CONTENT = {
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
}

export function Testimonials({ testimonials }: TestimonialsProps) {
  return (
    <section className="section-spacing bg-surface-darker" aria-labelledby="testimonials-heading">
      <div className="container-site">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="testimonials-heading" className="text-h2 text-brand-white mb-3">
            {SECTION_CONTENT.heading}
          </h2>
          <p className="text-text-secondary text-lg">
            {SECTION_CONTENT.subheading}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.id}
              custom={index}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="group relative flex flex-col rounded-xl border border-surface-line bg-surface-elevated/50 p-6 transition-all duration-300 hover:border-brand-orange/20 hover:shadow-[var(--shadow-card-hover)]"
            >
              <AdminEditButton href={`/admin/testimonials/${testimonial.id}`} label={`עריכת המלצה של ${testimonial.name}`} />

              {/* Quote icon */}
              <Quote
                className="w-8 h-8 text-brand-orange/20 mb-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />

              {/* Text */}
              <blockquote className="text-sm text-text-primary leading-relaxed mb-5 flex-1">
                &ldquo;{testimonial.text}&rdquo;
              </blockquote>

              {/* Footer */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-surface-line">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Avatar */}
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

                {/* Stars */}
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
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
