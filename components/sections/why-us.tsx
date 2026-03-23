"use client";

import { motion } from "framer-motion";
import {
  Shield, Award, Clock, Crosshair,
  Star, Heart, Zap, CheckCircle, ThumbsUp, Truck, Settings, Users,
  Phone, MapPin, Wrench, Eye, Sparkles, TrendingUp, Target, Gem,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { WhyUsContent } from "@/lib/supabase/queries/homepage";

/** Map of icon name strings to Lucide components for dynamic resolution */
const ICON_MAP: Record<string, LucideIcon> = {
  Shield, Award, Clock, Crosshair,
  Star, Heart, Zap, CheckCircle, ThumbsUp, Truck, Settings, Users,
  Phone, MapPin, Wrench, Eye, Sparkles, TrendingUp, Target, Gem,
};

interface WhyUsItemResolved {
  icon: LucideIcon;
  stat: string;
  title: string;
  description: string;
}

const DEFAULT_ITEMS: WhyUsItemResolved[] = [
  {
    icon: Clock,
    stat: "12+",
    title: "שנות ניסיון בשטח",
    description:
      "מעל עשור בפתח תקווה והמרכז. אלפי התקנות על טויוטה, מיצובישי, פורד ועוד — אנחנו מכירים כל רכב.",
  },
  {
    icon: Shield,
    stat: "100%",
    title: "אחריות מלאה",
    description:
      "אחריות על חומרים ועבודה בכל התקנה. משהו לא בסדר? אנחנו מטפלים — בלי שאלות.",
  },
  {
    icon: Award,
    stat: "4.9",
    title: "דירוג ב-Google",
    description:
      "למעלה מ-5,000 לקוחות מרוצים עם דירוג 4.9 כוכבים. בדקו בעצמכם ב-Google.",
  },
  {
    icon: Crosshair,
    stat: "מדויק",
    title: "חיתוך לפי רכב",
    description:
      "כל ציפוי נחתך במדויק לדגם הרכב שלכם — ללא קיצורי דרך, ללא שאריות, התאמה מושלמת.",
  },
];

const DEFAULTS = {
  heading: "למה TOP ציפויים?",
  subheading: "אלפי לקוחות מרכז הארץ כבר סומכים עלינו",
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
      delay: i * 0.1,
    },
  }),
};

interface WhyUsProps {
  variant?: "grid" | "list";
  content?: WhyUsContent | null;
}

export function WhyUs({ variant = "grid", content }: WhyUsProps) {
  const c = { ...DEFAULTS, ...content };

  // Resolve items: use DB items with icon lookup, or fall back to hardcoded
  const items: WhyUsItemResolved[] = content?.items?.length
    ? content.items.map((item) => ({
        icon: ICON_MAP[item.iconName] ?? Star,
        stat: item.stat,
        title: item.title,
        description: item.description,
      }))
    : DEFAULT_ITEMS;
  return (
    <section className="section-spacing" aria-labelledby="why-us-heading">
      <div className="container-site">
        {/* Section header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="why-us-heading" className="text-h2 text-brand-white mb-4">
            {c.heading}
          </h2>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            {c.subheading}
          </p>
        </div>

        {variant === "list" ? (
          /* List variant — vertical full-width */
          <div className="max-w-3xl mx-auto space-y-4">
            {items.map((item, index) => (
              <motion.article
                key={item.title}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="group flex items-start gap-5 rounded-xl border border-surface-line bg-surface-elevated/50 p-5 md:p-6 transition-all duration-300 hover:border-brand-orange/30 hover:shadow-[var(--shadow-glow-orange)] hover:bg-surface-elevated"
              >
                <div className="shrink-0 w-14 h-14 rounded-full bg-brand-orange-subtle flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-orange-muted">
                  <item.icon className="w-6 h-6 text-brand-orange" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-accent text-ltr text-xl font-black text-brand-white">
                      {item.stat}
                    </span>
                    <h3 className="text-base font-bold text-brand-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          /* Grid variant (default) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {items.map((item, index) => (
              <motion.article
                key={item.title}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="group relative rounded-xl border border-surface-line bg-surface-elevated/50 p-6 md:p-7 text-center transition-all duration-300 hover:border-brand-orange/30 hover:shadow-[var(--shadow-glow-orange)] hover:bg-surface-elevated"
              >
                <div className="mx-auto mb-5 w-14 h-14 rounded-full bg-brand-orange-subtle flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-orange-muted">
                  <item.icon className="w-6 h-6 text-brand-orange" strokeWidth={1.8} />
                </div>
                <p className="font-accent text-ltr text-2xl md:text-3xl font-black text-brand-white mb-1">
                  {item.stat}
                </p>
                <h3 className="text-base font-bold text-brand-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {item.description}
                </p>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
