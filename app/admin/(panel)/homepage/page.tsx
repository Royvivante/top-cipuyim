import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { PageBuilder } from "./page-builder";
import type { CustomSectionTemplate } from "./section-templates";

export const metadata = { title: "בונה עמוד הבית" };

export default async function AdminHomepagePage() {
  const supabase = await getSupabase();

  const [sectionsRes, templatesRes] = await Promise.all([
    supabase
      .from("homepage_sections")
      .select(
        "id, key, section_type, title, content, is_published, is_visible, sort_order, draft_content, updated_at, variant"
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("section_templates")
      .select("id, section_type, label, content, variant")
      .order("created_at", { ascending: false }),
  ]);

  if (sectionsRes.error) console.error("AdminHomepage error:", sectionsRes.error);
  if (templatesRes.error) console.error("AdminHomepage templates error:", templatesRes.error);

  const items = (sectionsRes.data ?? []).map((s) => ({
    id: s.id,
    key: s.key,
    sectionType: s.section_type || s.key,
    title: s.title,
    content: s.content as Record<string, unknown>,
    is_published: s.is_published,
    is_visible: s.is_visible,
    sort_order: s.sort_order,
    hasDraft: s.draft_content !== null,
    updated_at: s.updated_at,
    variant: s.variant ?? null,
  }));

  const customTemplates: CustomSectionTemplate[] = (templatesRes.data ?? []).map((t) => ({
    id: t.id,
    section_type: t.section_type,
    label: t.label,
    content: t.content as Record<string, unknown>,
    variant: t.variant ?? null,
  }));

  return (
    <div className="space-y-6">
      {sectionsRes.error && <AdminError message="שגיאה בטעינת סקשנים" />}
      <PageBuilder sections={items} customTemplates={customTemplates} />
    </div>
  );
}
