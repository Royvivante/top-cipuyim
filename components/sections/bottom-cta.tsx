"use client";

import { motion } from "framer-motion";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { BottomCtaContent } from "@/lib/supabase/queries/homepage";

const DEFAULTS = {
  heading: "לא בטוחים מה מתאים לרכב שלכם?",
  subtext: "שלחו הודעה עכשיו — ונחזור אליכם תוך דקות. ללא התחייבות.",
  primaryCta: "שלחו הודעה בוואטסאפ",
  secondaryCta: "או התקשרו",
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface BottomCtaProps {
  phone: string;
  phoneRaw: string;
  variant?: "default" | "split";
  content?: BottomCtaContent | null;
}

export function BottomCta({ phone, phoneRaw, variant = "default", content }: BottomCtaProps) {
  const c = { ...DEFAULTS, ...content };
  const whatsAppUrl = buildWhatsAppUrl();

  const whatsappButton = (
    <a
      href={whatsAppUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-whatsapp hover:bg-whatsapp-hover text-white font-bold px-10 py-4 rounded-xl shadow-[var(--shadow-btn-whatsapp)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.45)] transition-all duration-200 text-lg"
    >
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
      {c.primaryCta}
    </a>
  );

  const phoneButton = (
    <a
      href={`tel:${phoneRaw}`}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-brand-white/20 hover:border-brand-white/40 text-brand-white font-semibold px-8 py-4 rounded-xl backdrop-blur-sm hover:bg-white/5 transition-all duration-200 text-base"
    >
      {c.secondaryCta}
      <span className="font-accent text-ltr">{phone}</span>
    </a>
  );

  return (
    <section className="relative section-spacing overflow-hidden" aria-label="יצירת קשר">
      {/* Background effects */}
      <div className="absolute inset-0 bg-surface-darker" aria-hidden="true" />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 100%, rgba(216,91,46,0.12) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative container-site">
        {variant === "split" ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          >
            <div>
              <h2 className="text-h1 text-brand-white mb-5">
                {c.heading}
              </h2>
              <p className="text-lg md:text-xl text-text-secondary leading-relaxed">
                {c.subtext}
              </p>
            </div>
            <div className="flex flex-col gap-4">
              {whatsappButton}
              {phoneButton}
            </div>
          </motion.div>
        ) : (
          <motion.div
            className="max-w-2xl mx-auto text-center"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          >
            <h2 className="text-h1 text-brand-white mb-5">
              {c.heading}
            </h2>
            <p className="text-lg md:text-xl text-text-secondary mb-10 leading-relaxed">
              {c.subtext}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {whatsappButton}
              {phoneButton}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
