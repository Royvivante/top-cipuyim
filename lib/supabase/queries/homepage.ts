import { getSupabase, getImageUrl } from "./helpers";

interface HomepageSectionRow {
  key: string;
  content: Record<string, unknown>;
  is_published: boolean;
  is_visible: boolean;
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
