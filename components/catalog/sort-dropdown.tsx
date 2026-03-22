"use client";

import { ChevronDown } from "lucide-react";
import { useFiltersStore, type SortOption } from "@/stores/filters-store";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "relevance", label: "רלוונטיות" },
  { value: "price-asc", label: "מחיר: נמוך לגבוה" },
  { value: "price-desc", label: "מחיר: גבוה לנמוך" },
  { value: "newest", label: "חדש ביותר" },
  { value: "popularity", label: "פופולריות" },
  { value: "rating", label: "דירוג" },
];

export function SortDropdown() {
  const sortBy = useFiltersStore((s) => s.sortBy);
  const setSortBy = useFiltersStore((s) => s.setSortBy);

  return (
    <div className="relative">
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value as SortOption)}
        aria-label="מיון לפי"
        className="appearance-none rounded-lg py-2.5 px-4 pr-9 text-sm font-medium bg-surface-elevated border border-surface-line text-brand-white cursor-pointer hover:border-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange transition-colors duration-150"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute top-1/2 left-3 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
