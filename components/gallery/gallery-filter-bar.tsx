"use client";

import { motion } from "framer-motion";
import type { ServiceType } from "@/lib/validations";

interface FilterItem {
  key: ServiceType | "all";
  label: string;
}

const FILTERS: FilterItem[] = [
  { key: "all", label: "הכל" },
  { key: "ppf", label: "PPF" },
  { key: "tinting", label: "חלונות כהים" },
  { key: "ceramic", label: "ציפוי קרמי" },
  { key: "wrapping", label: "ראפינג" },
  { key: "accessories", label: "אביזרים" },
];

interface GalleryFilterBarProps {
  active: ServiceType | "all";
  onChange: (filter: ServiceType | "all") => void;
  availableTypes: Set<string>;
}

export function GalleryFilterBar({ active, onChange, availableTypes }: GalleryFilterBarProps) {
  // Only show filters for types that have items (plus "all")
  const visibleFilters = FILTERS.filter(
    (f) => f.key === "all" || availableTypes.has(f.key)
  );

  if (visibleFilters.length <= 2) return null; // No point showing filter with only "all" + 1

  return (
    <div className="container-site py-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {visibleFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => onChange(filter.key)}
            className="relative px-5 py-2 text-sm font-medium rounded-full transition-colors duration-200"
          >
            {active === filter.key && (
              <motion.div
                layoutId="activeGalleryFilter"
                className="absolute inset-0 bg-brand-orange rounded-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span
              className={`relative z-10 ${
                active === filter.key
                  ? "text-white"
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
