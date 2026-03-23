import { getSupabase } from "./helpers";

export interface StaticPage {
  id: string;
  title: string;
  slug: string;
  content: { sections: PageSectionData[] };
  seoTitle: string | null;
  seoDescription: string | null;
  isPublished: boolean;
  updatedAt: string;
}

export interface PageSectionData {
  title?: string;
  content?: string;
  items?: string[];
  suffix?: string;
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
  const sections = Array.isArray(raw?.sections) ? raw.sections : [];

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    content: { sections: sections as PageSectionData[] },
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    isPublished: row.is_published,
    updatedAt: row.updated_at,
  };
}
