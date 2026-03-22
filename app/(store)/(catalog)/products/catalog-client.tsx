"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useFiltersStore,
  DEFAULT_PRICE_RANGE,
} from "@/stores/filters-store";
import { useVehicleStore } from "@/stores/vehicle-store";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import { ProductCard } from "@/components/ui/product-card";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { SortDropdown } from "@/components/catalog/sort-dropdown";

interface CatalogClientProps {
  products: Product[];
  categories: Category[];
}

export function CatalogClient({ products, categories }: CatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);

  // ── Filters store ──────────────────────────
  const selectedCategories = useFiltersStore((s) => s.categories);
  const priceRange = useFiltersStore((s) => s.priceRange);
  const searchQuery = useFiltersStore((s) => s.searchQuery);
  const sortBy = useFiltersStore((s) => s.sortBy);
  const fromSearchParams = useFiltersStore((s) => s.fromSearchParams);
  const toSearchParams = useFiltersStore((s) => s.toSearchParams);

  // ── Vehicle store ──────────────────────────
  const selectedMake = useVehicleStore((s) => s.selectedMake);
  const selectedModel = useVehicleStore((s) => s.selectedModel);
  const selectedYear = useVehicleStore((s) => s.selectedYear);
  const hasVehicle = useVehicleStore((s) => s.isComplete());

  // Check if URL has vehicle params (from vehicle selector)
  const fromVehicle = searchParams.get("from") === "vehicle";

  // ── Sync URL → Store on mount ──────────────
  useEffect(() => {
    const params: Record<string, string | undefined> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    fromSearchParams(params);

    // If coming from vehicle selector, set vehicle from URL
    if (fromVehicle) {
      const make = searchParams.get("make");
      const model = searchParams.get("model");
      const year = searchParams.get("year");
      if (make && model && year) {
        useVehicleStore.getState().setVehicle(make, model, Number(year));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync Store → URL on filter change ──────
  const syncUrl = useCallback(() => {
    const filterParams = toSearchParams();
    const allParams = new URLSearchParams(filterParams);

    // Include vehicle params if set
    if (hasVehicle && selectedMake && selectedModel && selectedYear) {
      allParams.set("make", selectedMake);
      allParams.set("model", selectedModel);
      allParams.set("year", String(selectedYear));
    }

    const qs = allParams.toString();
    router.replace(`/products${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [toSearchParams, hasVehicle, selectedMake, selectedModel, selectedYear, router]);

  useEffect(() => {
    syncUrl();
  }, [syncUrl, selectedCategories, priceRange, searchQuery, sortBy]);

  // ── Filter + sort products ─────────────────
  const filtered = useMemo(() => {
    let list: Product[];

    // Start with vehicle-filtered list or all products
    if (hasVehicle && selectedMake && selectedModel && selectedYear) {
      list = products.filter((p) =>
        p.vehicleCompatibility.some(
          (v) =>
            v.make === selectedMake &&
            v.model === selectedModel &&
            selectedYear >= v.yearFrom &&
            selectedYear <= v.yearTo
        )
      );
    } else {
      list = [...products];
    }

    // Category filter
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.categorySlug));
    }

    // Price filter
    if (
      priceRange[0] !== DEFAULT_PRICE_RANGE[0] ||
      priceRange[1] !== DEFAULT_PRICE_RANGE[1]
    ) {
      list = list.filter((p) => {
        const price = p.salePrice ?? p.price;
        return price >= priceRange[0] && price <= priceRange[1];
      });
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q)) ||
          (p.brand ?? "").toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
        break;
      case "price-desc":
        list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
        break;
      case "newest":
        list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case "popularity":
        list.sort((a, b) => b.purchasesThisMonth - a.purchasesThisMonth);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // relevance — best sellers first, then by purchases
        list.sort(
          (a, b) =>
            (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) ||
            b.purchasesThisMonth - a.purchasesThisMonth
        );
    }

    return list;
  }, [
    selectedCategories,
    priceRange,
    searchQuery,
    sortBy,
    hasVehicle,
    selectedMake,
    selectedModel,
    selectedYear,
  ]);

  return (
    <div className="container-site py-8 md:py-12">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-h1 text-brand-white mb-2">קטלוג מוצרים</h1>
        <p className="text-text-secondary">
          {filtered.length} מוצרים
          {hasVehicle && selectedMake && (
            <span className="font-accent text-ltr">
              {" "}
              — {selectedMake} {selectedModel} {selectedYear}
            </span>
          )}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-lg border border-surface-line text-sm font-medium text-text-secondary hover:text-brand-white hover:border-brand-white/30 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4" />
          סינון
        </button>
        <div className="mr-auto">
          <SortDropdown />
        </div>
      </div>

      {/* Main area */}
      <div className="flex gap-8">
        <FilterSidebar isOpen={filterOpen} onClose={() => setFilterOpen(false)} categories={categories} />

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-text-secondary text-lg mb-2">
                לא נמצאו מוצרים
              </p>
              <p className="text-text-secondary text-sm">
                נסו לשנות את הסינון או לחפש מוצר אחר
              </p>
            </div>
          ) : (
            <div
              className={cn(
                "grid gap-4 md:gap-5",
                "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
              )}
            >
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
