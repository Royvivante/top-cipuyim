import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { SectionEditor } from "./section-editor";

export const metadata = { title: "עריכת סקשן" };

const ALLOWED_KEYS = [
  "hero",
  "vehicle_selector",
  "categories",
  "before_after",
  "featured_products",
  "testimonials",
  "faq",
  "why_us",
  "bottom_cta",
];

export default async function EditSectionPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;

  // Guard: only allow known section keys
  if (!ALLOWED_KEYS.includes(key)) {
    notFound();
  }

  const supabase = await getSupabase();

  const { data: section, error } = await supabase
    .from("homepage_sections")
    .select("id, key, title, content, draft_content, is_published, is_visible")
    .eq("key", key)
    .single();

  if (error || !section) {
    if (error) console.error("EditSection error:", error);
    notFound();
  }

  // Edit draft if exists, otherwise start from published content
  const editableContent = (section.draft_content ?? section.content) as Record<
    string,
    unknown
  >;
  const publishedContent = section.content as Record<string, unknown>;
  const hasDraft = section.draft_content !== null;

  return (
    <SectionEditor
      section={{
        id: section.id,
        key: section.key,
        title: section.title,
        isPublished: section.is_published,
        isVisible: section.is_visible,
        hasDraft,
      }}
      editableContent={editableContent}
      publishedContent={publishedContent}
    />
  );
}
