import { getSupabase, getImageUrl } from "./helpers";

interface HomepageSectionRow {
  key: string;
  content: Record<string, unknown>;
  is_published: boolean;
  is_visible: boolean;
}

// ── Fetch all visible + published sections in order ──

export interface HomepageSectionEntry {
  key: string;
  sectionType: string;
  content: Record<string, unknown>;
  variant: string | null;
}

export async function getAllVisibleSections(): Promise<HomepageSectionEntry[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("homepage_sections")
    .select("key, section_type, content, is_published, is_visible, variant")
    .eq("is_published", true)
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });

  if (error || !data) return [];

  return data.map((row) => ({
    key: row.key,
    sectionType: row.section_type || row.key,
    content: (row.content ?? {}) as Record<string, unknown>,
    variant: row.variant ?? null,
  }));
}

/**
 * Returns the published content for a single homepage section by key,
 * or null if not found / not visible / not published.
 */
export async function getHomepageSection(
  key: string
): Promise<Record<string, unknown> | null> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("homepage_sections")
    .select("content, is_published, is_visible")
    .eq("key", key)
    .single();

  if (error || !data) return null;

  const row = data as HomepageSectionRow;
  if (!row.is_published || !row.is_visible) return null;

  return row.content;
}

// ── Typed helpers for specific sections ──

export interface HeroContent {
  headline: string;
  subheadline: string;
  compatibility: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary: { label: string };
  image: { path: string; alt: string };
}

export async function getHeroContent(): Promise<HeroContent | null> {
  const content = await getHomepageSection("hero");
  if (!content) return null;

  const c = content as unknown as HeroContent;
  return {
    ...c,
    image: {
      ...c.image,
      path: c.image.path ? getImageUrl(c.image.path) : "",
    },
  };
}

export interface BeforeAfterPair {
  label: string;
  before: { path: string; alt: string; label: string };
  after: { path: string; alt: string; label: string };
}

export interface BeforeAfterContent {
  heading: string;
  subheading: string;
  cta: string;
  pairs: BeforeAfterPair[];
}

export async function getBeforeAfterContent(): Promise<BeforeAfterContent | null> {
  const content = await getHomepageSection("before_after");
  if (!content) return null;

  const raw = content as Record<string, unknown>;

  // Backward compat: if old format (top-level before/after), wrap into pairs[0]
  let pairs: BeforeAfterPair[];
  if (Array.isArray(raw.pairs)) {
    pairs = raw.pairs as BeforeAfterPair[];
  } else if (raw.before && raw.after) {
    pairs = [
      {
        label: "",
        before: raw.before as BeforeAfterPair["before"],
        after: raw.after as BeforeAfterPair["after"],
      },
    ];
  } else {
    pairs = [];
  }

  // Resolve image URLs for every pair
  const resolvedPairs = pairs.map((pair) => ({
    ...pair,
    before: {
      ...pair.before,
      path: pair.before.path ? getImageUrl(pair.before.path) : "",
    },
    after: {
      ...pair.after,
      path: pair.after.path ? getImageUrl(pair.after.path) : "",
    },
  }));

  return {
    heading: raw.heading as string,
    subheading: raw.subheading as string,
    cta: raw.cta as string,
    pairs: resolvedPairs,
  };
}

// ── Featured Products ──

export interface FeaturedProductsContent {
  heading: string;
  subheading: string;
  ctaAll: string;
}

export async function getFeaturedProductsContent(): Promise<FeaturedProductsContent | null> {
  const content = await getHomepageSection("featured_products");
  return content as unknown as FeaturedProductsContent | null;
}

// ── Testimonials ──

export interface TestimonialsContent {
  heading: string;
  subheading: string;
}

export async function getTestimonialsContent(): Promise<TestimonialsContent | null> {
  const content = await getHomepageSection("testimonials");
  return content as unknown as TestimonialsContent | null;
}

// ── FAQ ──

export interface FaqSectionContent {
  heading: string;
  subheading: string;
  microCta?: { text: string; buttonLabel: string };
}

export async function getFaqContent(): Promise<FaqSectionContent | null> {
  const content = await getHomepageSection("faq");
  return content as unknown as FaqSectionContent | null;
}

// ── Categories ──

export interface CategoriesContent {
  heading: string;
  subheading: string;
  badges?: Record<string, { label: string; variant: "popular" | "new" }>;
}

export async function getCategoriesContent(): Promise<CategoriesContent | null> {
  const content = await getHomepageSection("categories");
  return content as unknown as CategoriesContent | null;
}

// ── Vehicle Selector ──

export interface VehicleSelectorContent {
  heading: string;
  subheading: string;
  cta: string;
  placeholders?: { make: string; model: string; year: string };
}

export async function getVehicleSelectorContent(): Promise<VehicleSelectorContent | null> {
  const content = await getHomepageSection("vehicle_selector");
  return content as unknown as VehicleSelectorContent | null;
}

// ── Bottom CTA ──

export interface BottomCtaContent {
  heading: string;
  subtext: string;
  primaryCta: string;
  secondaryCta: string;
}

export async function getBottomCtaContent(): Promise<BottomCtaContent | null> {
  const content = await getHomepageSection("bottom_cta");
  return content as unknown as BottomCtaContent | null;
}

// ── Why Us ──

export interface WhyUsItem {
  iconName: string;
  stat: string;
  title: string;
  description: string;
}

export interface WhyUsContent {
  heading: string;
  subheading: string;
  items?: WhyUsItem[];
}

export async function getWhyUsContent(): Promise<WhyUsContent | null> {
  const content = await getHomepageSection("why_us");
  return content as unknown as WhyUsContent | null;
}
