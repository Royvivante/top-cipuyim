"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/category";
import { useFiltersStore, DEFAULT_PRICE_RANGE } from "@/stores/filters-store";
import { useVehicleStore } from "@/stores/vehicle-store";

interface FilterSidebarProps {
  /** Mobile drawer mode: open/close */
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
}

export function FilterSidebar({ isOpen, onClose, categories }: FilterSidebarProps) {
  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const selectedCategories = useFiltersStore((s) => s.categories);
  const toggleCategory = useFiltersStore((s) => s.toggleCategory);
  const priceRange = useFiltersStore((s) => s.priceRange);
  const setPriceRange = useFiltersStore((s) => s.setPriceRange);
  const activeCount = useFiltersStore((s) => s.getActiveFilterCount());
  const clearAll = useFiltersStore((s) => s.clearAll);
  const vehicleLabel = useVehicleStore((s) => s.displayLabel());
  const clearVehicle = useVehicleStore((s) => s.clearVehicle);
  const hasVehicle = useVehicleStore((s) => s.isComplete());

  const content = (
    <div className="flex flex-col h-full">
      {/* Mobile header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-surface-line lg:hidden shrink-0">
        <span className="font-bold text-brand-white">סינון</span>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
          aria-label="סגור סינון"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-7">
        {/* Active vehicle */}
        {hasVehicle && (
          <div>
            <h3 className="text-xs text-text-secondary font-medium uppercase tracking-widest mb-3">
              רכב נבחר
            </h3>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-brand-orange-subtle px-3 py-2.5">
              <span className="text-sm font-semibold text-brand-orange font-accent text-ltr truncate">
                {vehicleLabel}
              </span>
              <button
                type="button"
                onClick={clearVehicle}
                className="text-xs text-text-secondary hover:text-brand-orange transition-colors shrink-0"
              >
                נקה
              </button>
            </div>
          </div>
        )}

        {/* Categories */}
        <div>
          <h3 className="text-xs text-text-secondary font-medium uppercase tracking-widest mb-3">
            קטגוריות
          </h3>
          <div className="space-y-2">
            {categories.map((cat) => {
              const isChecked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat.slug}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCategory(cat.slug)}
                    className="sr-only peer"
                  />
                  <span
                    className={cn(
                      "w-4.5 h-4.5 rounded border-2 flex items-center justify-center shrink-0 transition-colors duration-150",
                      isChecked
                        ? "bg-brand-orange border-brand-orange"
                        : "border-surface-line group-hover:border-text-secondary"
                    )}
                  >
                    {isChecked && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </span>
                  <span className="text-sm text-text-primary group-hover:text-brand-white transition-colors">
                    {cat.name}
                  </span>
                  <span className="text-xs text-text-secondary mr-auto font-accent text-ltr">
                    ({cat.productCount})
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Price range */}
        <div>
          <h3 className="text-xs text-text-secondary font-medium uppercase tracking-widest mb-3">
            טווח מחירים
          </h3>
          <div className="flex items-center gap-3">
            <PriceInput
              value={priceRange[0]}
              onChange={(v) => setPriceRange([v, priceRange[1]])}
              placeholder="מ-"
            />
            <span className="text-text-secondary text-sm">—</span>
            <PriceInput
              value={priceRange[1]}
              onChange={(v) => setPriceRange([priceRange[0], v])}
              placeholder="עד"
            />
          </div>
          <p className="text-[11px] text-text-secondary mt-2 font-accent text-ltr">
            ₪{DEFAULT_PRICE_RANGE[0].toLocaleString()} – ₪{DEFAULT_PRICE_RANGE[1].toLocaleString()}
          </p>
        </div>
      </div>

      {/* Footer — clear all */}
      {activeCount > 0 && (
        <div className="shrink-0 p-4 border-t border-surface-line">
          <button
            type="button"
            onClick={() => {
              clearAll();
              onClose();
            }}
            className="w-full text-center text-sm font-medium text-text-secondary hover:text-brand-orange transition-colors py-2"
          >
            נקה את כל הסינונים ({activeCount})
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop: static sidebar */}
      <aside className="hidden lg:block w-64 shrink-0" aria-label="סינון מוצרים">
        <div className="sticky top-24 rounded-xl border border-surface-line bg-surface-elevated/50 overflow-hidden">
          {content}
        </div>
      </aside>

      {/* Mobile: drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside
          className={cn(
            "absolute top-0 right-0 bottom-0 w-[85%] max-w-sm bg-brand-black border-l border-surface-line transition-transform duration-300",
            isOpen ? "translate-x-0" : "translate-x-full"
          )}
          aria-label="סינון מוצרים"
        >
          {content}
        </aside>
      </div>
    </>
  );
}

function PriceInput({
  value,
  onChange,
  placeholder,
}: {
  value: number;
  onChange: (v: number) => void;
  placeholder: string;
}) {
  return (
    <div className="relative flex-1">
      <span className="absolute top-1/2 right-3 -translate-y-1/2 text-xs text-text-secondary pointer-events-none">
        ₪
      </span>
      <input
        type="number"
        value={value || ""}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        placeholder={placeholder}
        min={0}
        max={15000}
        className="w-full rounded-lg py-2 px-3 pr-7 text-sm font-accent text-ltr bg-surface-dark border border-surface-line text-brand-white placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange transition-colors"
      />
    </div>
  );
}
