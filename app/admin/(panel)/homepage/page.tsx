import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { HomepageListClient } from "./homepage-list-client";

export const metadata = { title: "עמוד הבית" };

export default async function AdminHomepagePage() {
  const supabase = await getSupabase();
  const { data: sections, error } = await supabase
    .from("homepage_sections")
    .select(
      "id, key, title, is_published, is_visible, sort_order, draft_content, updated_at"
    )
    .order("sort_order", { ascending: true });

  if (error) console.error("AdminHomepage error:", error);

  const items = (sections ?? []).map((s) => ({
    id: s.id,
    key: s.key,
    title: s.title,
    is_published: s.is_published,
    is_visible: s.is_visible,
    sort_order: s.sort_order,
    hasDraft: s.draft_content !== null,
    updated_at: s.updated_at,
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת סקשנים" />}

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">סקשנים בעמוד הבית</h2>
        <p className="text-sm text-white/50">
          {items.length} סקשנים — השתמשו בחצים לשנות סדר, לחצו לערוך תוכן
        </p>
      </div>

      <HomepageListClient sections={items} />
    </div>
  );
}
