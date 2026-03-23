"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView, animate } from "framer-motion";
import { Camera, Calendar, Star, Award } from "lucide-react";

export interface StatConfig {
  value: number;
  suffix: string;
  label: string;
  icon: string;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  camera: <Camera className="w-5 h-5" />,
  calendar: <Calendar className="w-5 h-5" />,
  star: <Star className="w-5 h-5" />,
  award: <Award className="w-5 h-5" />,
};

const DEFAULT_STATS: StatConfig[] = [
  { value: 500, suffix: "+", label: "פרויקטים שהושלמו", icon: "camera" },
  { value: 8, suffix: "+", label: "שנות ניסיון", icon: "calendar" },
  { value: 4.9, suffix: "", label: "דירוג ממוצע", icon: "star" },
  { value: 100, suffix: "%", label: "שביעות רצון", icon: "award" },
];

interface GalleryStatsProps {
  stats?: StatConfig[];
}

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

export function GalleryStats({ stats = DEFAULT_STATS }: GalleryStatsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  if (stats.length === 0) return null;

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
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="text-center space-y-2 p-4 rounded-2xl bg-white/[0.03] border border-white/5"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-orange/10 text-brand-orange mb-1">
              {ICON_MAP[stat.icon] || <Star className="w-5 h-5" />}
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
