import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { CategoriesListClient } from "./categories-list-client";

export const metadata = { title: "קטגוריות" };

export default async function AdminCategoriesPage() {
  const supabase = await getSupabase();

  const [categoriesRes, countsRes] = await Promise.allSettled([
    supabase
      .from("categories")
      .select(
        "id, name, slug, description, image_path, sort_order, is_visible, seo_title, seo_description"
      )
      .eq("is_deleted", false)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("category_id")
      .eq("is_deleted", false),
  ]);

  const catError =
    categoriesRes.status === "rejected"
      ? true
      : categoriesRes.value.error ?? false;
  if (catError) console.error("AdminCategories error:", catError);

  const rawCategories =
    categoriesRes.status === "fulfilled"
      ? categoriesRes.value.data ?? []
      : [];
  const productRows =
    countsRes.status === "fulfilled" ? countsRes.value.data ?? [] : [];

  // Build product count map
  const countMap = new Map<string, number>();
  for (const row of productRows) {
    countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
  }

  const items = rawCategories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat.id) ?? 0,
  }));

  return (
    <div className="space-y-6">
      {catError && <AdminError message="שגיאה בטעינת הקטגוריות" />}

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">קטגוריות</h2>
        <p className="text-sm text-white/50">ניהול קטגוריות הקטלוג</p>
      </div>

      <CategoriesListClient categories={items} />
    </div>
  );
}
