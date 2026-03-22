import { create } from "zustand";

export type SortOption =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "popularity"
  | "rating";

export const DEFAULT_PRICE_RANGE: [number, number] = [0, 15000];

const VALID_SORT_OPTIONS = new Set<string>([
  "relevance",
  "price-asc",
  "price-desc",
  "newest",
  "popularity",
  "rating",
]);

interface FiltersState {
  categories: string[];
  priceRange: [number, number];
  tags: string[];
  ratingMin: number | null;
  searchQuery: string;
  searchQueryRaw: string;
  sortBy: SortOption;

  // Actions
  setCategories: (slugs: string[]) => void;
  toggleCategory: (slug: string) => void;
  setPriceRange: (range: [number, number]) => void;
  setTags: (tags: string[]) => void;
  toggleTag: (tag: string) => void;
  setRatingMin: (rating: number | null) => void;
  setSearchQuery: (query: string) => void;
  setSearchQueryRaw: (query: string) => void;
  setSortBy: (sort: SortOption) => void;
  clearAll: () => void;
  getActiveFilterCount: () => number;

  // URL sync helpers — wire to Next.js router later
  toSearchParams: () => Record<string, string>;
  fromSearchParams: (params: Record<string, string | undefined>) => void;
}

const INITIAL_STATE = {
  categories: [] as string[],
  priceRange: DEFAULT_PRICE_RANGE,
  tags: [] as string[],
  ratingMin: null as number | null,
  searchQuery: "",
  searchQueryRaw: "",
  sortBy: "relevance" as SortOption,
};

// ── Parsing helpers with safe fallbacks ──────────────────────────

function parsePrice(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(num, DEFAULT_PRICE_RANGE[1]);
}

function parseRating(value: string | undefined): number | null {
  if (!value) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1 || num > 5) return null;
  return num;
}

function parseSortOption(value: string | undefined): SortOption {
  if (value && VALID_SORT_OPTIONS.has(value)) return value as SortOption;
  return "relevance";
}

function parseCategorySlugs(value: string | undefined): string[] {
  if (!value) return [];
  return value.split(",").filter(Boolean);
}

// ── Store ────────────────────────────────────────────────────────

export const useFiltersStore = create<FiltersState>()((set, get) => ({
  ...INITIAL_STATE,

  setCategories: (slugs) => set({ categories: slugs }),

  toggleCategory: (slug) => {
    set((state) => ({
      categories: state.categories.includes(slug)
        ? state.categories.filter((s) => s !== slug)
        : [...state.categories, slug],
    }));
  },

  setPriceRange: (range) => {
    const min = Math.max(DEFAULT_PRICE_RANGE[0], Math.min(range[0], range[1]));
    const max = Math.min(DEFAULT_PRICE_RANGE[1], Math.max(range[0], range[1]));
    set({ priceRange: [min, max] });
  },

  setTags: (tags) => set({ tags }),

  toggleTag: (tag) =>
    set((state) => ({
      tags: state.tags.includes(tag)
        ? state.tags.filter((t) => t !== tag)
        : [...state.tags, tag],
    })),

  setRatingMin: (rating) => set({ ratingMin: rating }),

  /** Debounced value — used for actual filtering + URL sync */
  setSearchQuery: (query) => set({ searchQuery: query }),

  /** Raw keystroke value — used for input display. Debounce into setSearchQuery. */
  setSearchQueryRaw: (query) => set({ searchQueryRaw: query }),

  setSortBy: (sort) => set({ sortBy: sort }),

  clearAll: () => set({ ...INITIAL_STATE }),

  getActiveFilterCount: () => {
    const { categories, priceRange, tags, ratingMin, searchQuery } = get();
    let count = 0;
    if (categories.length > 0) count += categories.length;
    if (
      priceRange[0] !== DEFAULT_PRICE_RANGE[0] ||
      priceRange[1] !== DEFAULT_PRICE_RANGE[1]
    )
      count++;
    if (tags.length > 0) count += tags.length;
    if (ratingMin !== null) count++;
    if (searchQuery.trim()) count++;
    return count;
  },

  toSearchParams: () => {
    const { categories, priceRange, tags, ratingMin, searchQuery, sortBy } =
      get();
    const params: Record<string, string> = {};

    if (categories.length > 0) params.categories = categories.join(",");
    if (priceRange[0] !== DEFAULT_PRICE_RANGE[0])
      params.priceMin = String(priceRange[0]);
    if (priceRange[1] !== DEFAULT_PRICE_RANGE[1])
      params.priceMax = String(priceRange[1]);
    if (tags.length > 0) params.tags = tags.join(",");
    if (ratingMin !== null) params.rating = String(ratingMin);
    if (searchQuery.trim()) params.q = searchQuery.trim();
    if (sortBy !== "relevance") params.sort = sortBy;

    return params;
  },

  fromSearchParams: (params) => {
    const priceMin = parsePrice(params.priceMin, DEFAULT_PRICE_RANGE[0]);
    const priceMax = parsePrice(params.priceMax, DEFAULT_PRICE_RANGE[1]);
    const query = params.q?.trim() ?? "";

    set({
      categories: parseCategorySlugs(params.categories),
      priceRange: [Math.min(priceMin, priceMax), Math.max(priceMin, priceMax)],
      tags: params.tags?.split(",").filter(Boolean) ?? [],
      ratingMin: parseRating(params.rating),
      searchQuery: query,
      searchQueryRaw: query,
      sortBy: parseSortOption(params.sort),
    });
  },
}));
