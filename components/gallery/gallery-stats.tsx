"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, animate } from "framer-motion";
import { Camera, Calendar, Star, Award } from "lucide-react";

interface StatItem {
  icon: React.ReactNode;
  value: number;
  suffix: string;
  label: string;
}

const STATS: StatItem[] = [
  { icon: <Camera className="w-5 h-5" />, value: 500, suffix: "+", label: "פרויקטים שהושלמו" },
  { icon: <Calendar className="w-5 h-5" />, value: 8, suffix: "+", label: "שנות ניסיון" },
  { icon: <Star className="w-5 h-5" />, value: 4.9, suffix: "", label: "דירוג ממוצע" },
  { icon: <Award className="w-5 h-5" />, value: 100, suffix: "%", label: "שביעות רצון" },
];

function AnimatedCounter({ value, suffix, inView }: { value: number; suffix: string; inView: boolean }) {
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (!inView) return;
    const isDecimal = value % 1 !== 0;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        setDisplay(isDecimal ? v.toFixed(1) : Math.round(v).toString());
      },
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span className="text-3xl md:text-4xl font-bold text-brand-white font-accent tabular-nums">
      {display}{suffix}
    </span>
  );
}

export function GalleryStats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      className="container-site py-12"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-3xl mx-auto">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="text-center space-y-2 p-4 rounded-2xl bg-white/[0.03] border border-white/5"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-orange/10 text-brand-orange mb-1">
              {stat.icon}
            </div>
            <div>
              <AnimatedCounter value={stat.value} suffix={stat.suffix} inView={inView} />
            </div>
            <p className="text-xs md:text-sm text-text-secondary">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
