"use client";

import { motion } from "framer-motion";
import type { ServiceType } from "@/lib/validations";

interface FilterItem {
  key: ServiceType | "all";
  label: string;
}

const DEFAULT_LABELS: Record<string, string> = {
  all: "הכל",
  ppf: "PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface GalleryFilterBarProps {
  active: ServiceType | "all";
  onChange: (filter: ServiceType | "all") => void;
  availableTypes: Set<string>;
  filterLabels?: Record<string, string>;
}

export function GalleryFilterBar({ active, onChange, availableTypes, filterLabels }: GalleryFilterBarProps) {
  const labels = filterLabels ?? DEFAULT_LABELS;
  const FILTERS: FilterItem[] = Object.entries(labels).map(([key, label]) => ({
    key: key as ServiceType | "all",
    label,
  }));

  const visibleFilters = FILTERS.filter(
    (f) => f.key === "all" || availableTypes.has(f.key)
  );

  if (visibleFilters.length <= 2) return null;

  return (
    <div className="container-site py-6">
      <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-white/[0.03] rounded-2xl border border-white/5 max-w-fit mx-auto">
        {visibleFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => onChange(filter.key)}
            className="relative px-5 py-2.5 text-sm font-medium rounded-xl transition-colors duration-200"
          >
            {active === filter.key && (
              <motion.div
                layoutId="activeGalleryFilter"
                className="absolute inset-0 bg-brand-orange rounded-xl shadow-lg shadow-brand-orange/20"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span
              className={`relative z-10 ${
                active === filter.key
                  ? "text-white font-semibold"
                  : "text-text-secondary hover:text-brand-white"
              }`}
            >
              {filter.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
