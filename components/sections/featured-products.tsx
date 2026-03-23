"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/ui/product-card";

import type { FeaturedProductsContent } from "@/lib/supabase/queries/homepage";

const DEFAULTS = {
  heading: "המוצרים הנמכרים ביותר",
  subheading: "נבחרו על ידי אלפי לקוחות בדיוק כמוך",
  ctaAll: "לכל המוצרים",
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

interface FeaturedProductsProps {
  products: Product[];
  variant?: "grid" | "carousel";
  content?: FeaturedProductsContent | null;
}

export function FeaturedProducts({ products, variant = "grid", content }: FeaturedProductsProps) {
  const c = { ...DEFAULTS, ...content };
  const featuredProducts = products.slice(0, 6);
  return (
    <section className="section-spacing" aria-labelledby="featured-heading">
      <div className="container-site">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-14">
          <div>
            <h2 id="featured-heading" className="text-h2 text-brand-white mb-2">
              {c.heading}
            </h2>
            <p className="text-text-secondary text-lg">
              {c.subheading}
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 inline-flex items-center gap-1.5 text-brand-orange hover:text-brand-orange-hover font-semibold text-sm transition-colors duration-150"
          >
            {c.ctaAll}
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
          </Link>
        </div>

        {variant === "carousel" ? (
          /* Carousel variant */
          <div className="flex gap-5 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 scrollbar-none">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="shrink-0 w-[75vw] sm:w-[45vw] lg:w-[30vw] snap-start"
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          /* Grid variant (default) */
          <div className="product-grid">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
