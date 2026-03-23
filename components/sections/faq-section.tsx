"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { FaqSectionContent } from "@/lib/supabase/queries/homepage";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const DEFAULTS = {
  heading: "שאלות נפוצות",
  subheading: "לא מצאתם תשובה? דברו איתנו ונשמח לעזור",
  microCta: {
    text: "עדיין יש שאלות? שלחו לנו הודעה ונשמח לעזור",
    buttonLabel: "שלחו הודעה בוואטסאפ",
  },
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface FaqSectionProps {
  items: FaqItem[];
  content?: FaqSectionContent | null;
}

export function FaqSection({ items, content }: FaqSectionProps) {
  const c = { ...DEFAULTS, ...content, microCta: { ...DEFAULTS.microCta, ...content?.microCta } };
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  function toggle(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section className="section-spacing" aria-labelledby="faq-heading">
      <div className="container-site">
        {/* Header */}
        <motion.div
          className="text-center mb-12 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASE_SMOOTH }}
        >
          <h2 id="faq-heading" className="text-h2 text-brand-white mb-3">
            {c.heading}
          </h2>
          <p className="text-text-secondary text-lg">
            {c.subheading}
          </p>
        </motion.div>

        {/* Accordion */}
        <div className="max-w-3xl mx-auto space-y-3">
          {items.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <motion.div
                key={item.id ?? index}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{
                  duration: 0.4,
                  ease: EASE_SMOOTH,
                  delay: index * 0.04,
                }}
                className={cn(
                  "relative rounded-xl border transition-colors duration-200",
                  isOpen
                    ? "border-brand-orange/30 bg-surface-elevated"
                    : "border-surface-line bg-surface-elevated/50 hover:border-surface-line/80"
                )}
              >
                <AdminEditButton href={`/admin/faqs/${item.id}`} label="עריכת שאלה" />
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-right"
                >
                  <span
                    className={cn(
                      "text-sm md:text-base font-semibold transition-colors duration-150",
                      isOpen ? "text-brand-orange" : "text-brand-white"
                    )}
                  >
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 shrink-0 text-text-secondary transition-transform duration-300",
                      isOpen && "rotate-180 text-brand-orange"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-0">
                        <p className="text-sm text-text-secondary leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Micro CTA */}
        <div className="max-w-3xl mx-auto text-center mt-10">
          <p className="text-text-secondary text-sm mb-3">
            {c.microCta.text}
          </p>
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-whatsapp hover:text-whatsapp-hover font-semibold text-sm transition-colors duration-150"
          >
            <MessageCircle className="w-4 h-4" />
            {c.microCta.buttonLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
