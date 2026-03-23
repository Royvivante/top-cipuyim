"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface GalleryHeroProps {
  badge?: string;
  title?: string;
  subtitle?: string;
}

export function GalleryHero({
  badge = "הפורטפוליו שלנו",
  title = "העבודות שלנו",
  subtitle = "כל פרויקט הוא יצירה — PPF, חלונות כהים, ציפוי קרמי וראפינג ברמה הגבוהה ביותר",
}: GalleryHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative h-[55vh] min-h-[380px] max-h-[550px] overflow-hidden flex items-center justify-center"
    >
      {/* Parallax background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-brand-black via-surface-dark to-brand-black"
        style={{ y: bgY }}
      >
        {/* Decorative grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(rgba(216,91,46,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(216,91,46,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-orange/8 rounded-full blur-[150px]" />
      </motion.div>

      {/* Content */}
      <motion.div className="relative z-10 text-center px-4" style={{ opacity }}>
        <motion.span
          className="inline-block bg-brand-orange/15 text-brand-orange text-sm font-bold px-5 py-2 rounded-full mb-6 border border-brand-orange/20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {badge}
        </motion.span>

        <motion.h1
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-white mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {title}
        </motion.h1>

        <motion.p
          className="text-text-secondary text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          {subtitle}
        </motion.p>
      </motion.div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-brand-black to-transparent" />
    </section>
  );
}
