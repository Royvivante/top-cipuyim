"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { searchProductsAction } from "@/lib/actions/search";
import { trackSearch } from "@/lib/analytics";
import type { Product } from "@/types/product";

export function SearchOverlay() {
  const isOpen = useUIStore((s) => s.isSearchOpen);
  const closeSearch = useUIStore((s) => s.closeSearch);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [isOpen]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) closeSearch();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, closeSearch]);

  const handleInput = useCallback((value: string) => {
    setQuery(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (value.trim().length >= 2) {
        setIsSearching(true);
        try {
          const found = await searchProductsAction(value, 8);
          setResults(found);
          trackSearch(value, found.length);
        } catch {
          setResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults([]);
      }
    }, 250);
  }, []);

  /** Highlight matching text */
  function highlightMatch(text: string, q: string) {
    if (!q.trim()) return text;
    const terms = q.trim().split(/\s+/).filter(Boolean);
    const regex = new RegExp(`(${terms.map(escapeRegex).join("|")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-brand-orange/30 text-brand-white rounded-sm px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 transition-opacity duration-200",
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
      role="dialog"
      aria-label="חיפוש מוצרים"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={closeSearch}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative max-w-2xl mx-auto mt-20 md:mt-32 px-4">
        {/* Search input */}
        <div className="relative">
          <Search className="absolute top-1/2 right-4 -translate-y-1/2 w-5 h-5 text-text-secondary pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleInput(e.target.value)}
            placeholder="חפש מוצרים, קטגוריות, מותגים..."
            className="w-full rounded-xl py-4 px-5 pr-12 text-base bg-surface-elevated border border-surface-line text-brand-white placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange transition-colors"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="absolute top-1/2 left-4 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary transition-colors"
            aria-label="סגור חיפוש"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results */}
        {query.trim().length >= 2 && (
          <div className="mt-3 rounded-xl border border-surface-line bg-surface-elevated overflow-hidden max-h-[60vh] overflow-y-auto">
            {isSearching ? (
              <div className="p-6 text-center text-text-secondary text-sm">
                מחפש...
              </div>
            ) : results.length === 0 ? (
              <div className="p-6 text-center text-text-secondary text-sm">
                לא נמצאו תוצאות עבור &ldquo;{query}&rdquo;
              </div>
            ) : (
              <ul>
                {results.map((product) => {
                  const effectivePrice = product.salePrice ?? product.price;
                  return (
                    <li key={product.id}>
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-surface-dark transition-colors"
                      >
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-surface-dark shrink-0">
                          <Image
                            src={product.images[0].src}
                            alt={product.images[0].alt}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-brand-white leading-snug truncate">
                            {highlightMatch(product.name, query)}
                          </p>
                          <p className="text-xs text-text-secondary truncate mt-0.5">
                            {highlightMatch(product.shortDescription, query)}
                          </p>
                        </div>
                        <span className="tabular-nums-ltr text-sm font-bold text-brand-orange shrink-0">
                          ₪{effectivePrice.toLocaleString()}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
