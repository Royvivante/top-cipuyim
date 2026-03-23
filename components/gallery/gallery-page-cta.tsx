"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

interface GalleryPageCtaProps {
  heading: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
}

export function GalleryPageCta({
  heading,
  text,
  buttonLabel,
  buttonHref,
}: GalleryPageCtaProps) {
  if (!heading && !text) return null;

  return (
    <motion.section
      className="container-site pb-20"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-brand-orange/10 via-brand-black to-brand-black border border-brand-orange/15 text-center px-6 py-14 md:py-20">
        {/* Decorative glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-brand-orange/5 rounded-full blur-[120px]" />

        <div className="relative z-10 max-w-xl mx-auto">
          {heading && (
            <h2 className="text-2xl md:text-3xl font-bold text-brand-white mb-3">
              {heading}
            </h2>
          )}
          {text && (
            <p className="text-text-secondary text-lg mb-8">{text}</p>
          )}
          {buttonLabel && buttonHref && (
            <a
              href={buttonHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-7 py-3.5 rounded-xl transition-colors shadow-lg shadow-brand-orange/20"
            >
              <MessageCircle className="w-5 h-5" />
              {buttonLabel}
            </a>
          )}
        </div>
      </div>
    </motion.section>
  );
}
