import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogClient } from "./catalog-client";
import { getProducts } from "@/lib/supabase/queries/products";
import { getCategories } from "@/lib/supabase/queries/categories";

export const metadata: Metadata = {
  title: "קטלוג מוצרים",
  description:
    "חלונות כהים, ציפויי PPF, ציפויי קרמיקה, ריפודים ואביזרים לרכב. סינון לפי רכב, קטגוריה ומחיר.",
  alternates: {
    canonical: "https://www.top-cipuyim.co.il/products",
  },
};

export default async function CatalogPage() {
  const results = await Promise.allSettled([
    getProducts(),
    getCategories(),
  ]);

  const products = results[0].status === "fulfilled" ? results[0].value : [];
  const categories = results[1].status === "fulfilled" ? results[1].value : [];

  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`CatalogPage query ${i} error:`, r.reason);
  });

  return (
    <Suspense
      fallback={
        <div className="container-site py-8 md:py-12">
          <div className="mb-8">
            <div className="h-10 w-48 bg-surface-elevated rounded animate-pulse" />
            <div className="h-5 w-24 bg-surface-elevated rounded animate-pulse mt-2" />
          </div>
          <div className="grid gap-4 md:gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="aspect-[4/5] bg-surface-elevated rounded-xl animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <CatalogClient products={products} categories={categories} />
    </Suspense>
  );
}
