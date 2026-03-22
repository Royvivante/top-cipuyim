import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { CategoryForm } from "../category-form";
import type { CategoryFormData } from "../category-form";

export const metadata = { title: "עריכת קטגוריה" };

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const { data: category, error } = await supabase
    .from("categories")
    .select(
      "id, name, slug, description, image_path, sort_order, is_visible, seo_title, seo_description"
    )
    .eq("id", id)
    .single();

  if (error || !category) {
    if (error) console.error("EditCategory error:", error);
    notFound();
  }

  const initialData: CategoryFormData = {
    name: category.name,
    slug: category.slug,
    description: category.description,
    imagePath: category.image_path,
    sortOrder: category.sort_order,
    isVisible: category.is_visible,
    seoTitle: category.seo_title ?? "",
    seoDescription: category.seo_description ?? "",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">עריכת קטגוריה</h2>
        <p className="text-sm text-white/50">{category.name}</p>
      </div>

      <CategoryForm
        mode="edit"
        categoryId={id}
        initialData={initialData}
      />
    </div>
  );
}
