import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { NavigationEditorClient } from "./navigation-editor-client";

export const metadata = { title: "ניווט" };

export default async function AdminNavigationPage() {
  const supabase = await getSupabase();

  const { data: links, error } = await supabase
    .from("nav_links")
    .select(
      "id, group_key, label, href, is_external, target, sort_order, is_visible"
    )
    .order("sort_order", { ascending: true });

  if (error) console.error("AdminNavigation error:", error);

  const items = (links ?? []).map((l) => ({
    id: l.id,
    groupKey: l.group_key as "header" | "info" | "legal",
    label: l.label,
    href: l.href,
    isExternal: l.is_external,
    target: l.target,
    sortOrder: l.sort_order,
    isVisible: l.is_visible,
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת קישורי ניווט" />}
      <div>
        <h2 className="text-xl font-bold text-white">ניווט</h2>
        <p className="text-sm text-white/50">
          נהלו את קישורי הניווט — ניווט עליון, מידע ומשפטי
        </p>
      </div>
      <NavigationEditorClient links={items} />
    </div>
  );
}
