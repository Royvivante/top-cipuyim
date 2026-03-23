import { getSupabase } from "./helpers";
import type { TypedPageSection, LegacyPageSection } from "@/lib/cms/section-types";

export interface StaticPage {
  id: string;
  title: string;
  slug: string;
  content: { sections: TypedPageSection[] };
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  updatedAt: string;
}

export async function getPublishedPage(
  slug: string
): Promise<StaticPage | null> {
  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("static_pages")
    .select("id, title, slug, content, seo_title, seo_description, is_published, updated_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !data) return null;

  return mapRow(data);
}

export async function getPageById(
  id: string
): Promise<StaticPage | null> {
  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("static_pages")
    .select("id, title, slug, content, seo_title, seo_description, is_published, updated_at")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return mapRow(data);
}

export async function getAllPageSlugs(): Promise<string[]> {
  const supabase = await getSupabase();

  const { data } = await supabase
    .from("static_pages")
    .select("slug")
    .eq("is_published", true);

  return (data ?? []).map((row) => row.slug);
}

// ── Backward-compatible mapper ──
// Old format: { sections: [{ title, content, items, suffix }] }
// New format: { sections: [{ id, type, content: {...} }] }

function mapRow(row: {
  id: string;
  title: string;
  slug: string;
  content: unknown;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  updated_at: string;
}): StaticPage {
  const raw = row.content as Record<string, unknown> | null;
  const rawSections = Array.isArray(raw?.sections) ? raw.sections : [];

  const sections: TypedPageSection[] = rawSections.map(
    (s: Record<string, unknown>, idx: number) => {
      // New format — has `type` field
      if (typeof s.type === "string" && typeof s.id === "string") {
        return s as unknown as TypedPageSection;
      }

      // Legacy format — convert to "text" section
      const legacy = s as unknown as LegacyPageSection;
      return {
        id: `legacy-${idx}`,
        type: "text" as const,
        content: {
          title: legacy.title ?? "",
          content: legacy.content ?? "",
          items: legacy.items ?? [],
          suffix: legacy.suffix ?? "",
        },
      };
    }
  );

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content: { sections },
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}
