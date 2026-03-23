"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Category } from "@/types/category";
import { cn } from "@/lib/utils";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { CategoriesContent } from "@/lib/supabase/queries/homepage";

const DEFAULTS = {
  heading: "השירותים שלנו",
  subheading: "פתרונות הגנה ושדרוג לכל סוגי הרכבים",
};

/** Default badges for specific categories — keyed by slug */
const DEFAULT_BADGES: Record<string, { label: string; variant: "popular" | "new" }> = {
  "window-tinting": { label: "הכי נמכר", variant: "popular" },
  "car-wrapping": { label: "חדש", variant: "new" },
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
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

interface CategoriesProps {
  categories: Category[];
  variant?: "grid" | "carousel";
  content?: CategoriesContent | null;
}

export function Categories({ categories, variant = "grid", content }: CategoriesProps) {
  const c = { ...DEFAULTS, ...content };
  const badges = content?.badges ?? DEFAULT_BADGES;
  return (
    <section className="section-spacing bg-surface-darker" aria-labelledby="categories-heading">
      <div className="container-site">
        {/* Section header */}
        <div className="text-center mb-12 md:mb-16">
          <h2 id="categories-heading" className="text-h2 text-brand-white mb-4">
            {c.heading}
          </h2>
          <p className="text-text-secondary text-lg max-w-xl mx-auto">
            {c.subheading}
          </p>
        </div>

        {variant === "carousel" ? (
          /* Carousel variant */
          <div className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 scrollbar-none">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="shrink-0 w-[70vw] sm:w-[45vw] md:w-[30vw] lg:w-[22vw] snap-start"
              >
                <div className="relative">
                  <AdminEditButton href={`/admin/categories/${category.id}`} label={`עריכת ${category.name}`} />
                  <CategoryCard category={category} badges={badges} />
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Grid variant (default) */
          <div
            className={cn(
              "grid gap-4 md:gap-6",
              "grid-cols-2 md:grid-cols-3 lg:grid-cols-3"
            )}
          >
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className={cn(
                  index === 3 && "lg:col-start-1",
                  index === 4 && "lg:col-start-2",
                  categories.length % 2 !== 0 &&
                    index === categories.length - 1 &&
                    "col-span-2 md:col-span-1 max-w-[50%] md:max-w-none mx-auto md:mx-0"
                )}
              >
                <div className="relative">
                  <AdminEditButton href={`/admin/categories/${category.id}`} label={`עריכת ${category.name}`} />
                  <CategoryCard category={category} badges={badges} />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

interface CategoryCardProps {
  category: Category;
  badges: Record<string, { label: string; variant: "popular" | "new" }>;
}

function CategoryCard({ category, badges }: CategoryCardProps) {
  const badge = badges[category.slug];

  return (
    <Link
      href={`/products?categories=${category.slug}`}
      className="group relative block aspect-[4/5] rounded-xl overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-shadow duration-300"
    >
      {/* Image */}
      <Image
        src={category.image}
        alt={category.name}
        fill
        className="object-cover transition-transform duration-500 ease-[var(--ease-smooth)] group-hover:scale-105"
        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 33vw"
      />

      {/* Dark overlay — intensifies on hover */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent transition-colors duration-300 group-hover:from-black/90 group-hover:via-black/40"
        aria-hidden="true"
      />

      {/* Orange accent line at top */}
      <div
        className="absolute top-0 inset-x-0 h-0.5 bg-brand-orange scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-right"
        aria-hidden="true"
      />

      {/* Badge */}
      {badge && (
        <span
          className={cn(
            "absolute top-3 right-3 text-[11px] font-bold px-2.5 py-1 rounded-full leading-none",
            badge.variant === "popular"
              ? "bg-brand-orange text-white"
              : "bg-status-success text-white"
          )}
        >
          {badge.label}
        </span>
      )}

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-4 md:p-5 flex flex-col gap-1.5">
        <h3 className="text-base md:text-lg font-bold text-brand-white leading-tight">
          {category.name}
        </h3>
        <p className="text-xs md:text-sm text-text-secondary line-clamp-2 leading-relaxed">
          {category.description}
        </p>

        {/* CTA row */}
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-orange mt-1 group-hover:gap-2 transition-all duration-200">
          לצפייה במוצרים
          <svg
            className="w-4 h-4 rtl:rotate-180"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
