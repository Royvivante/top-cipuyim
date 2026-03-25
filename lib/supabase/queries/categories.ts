import { getSupabase, getImageUrl } from "./helpers";
import type { Category } from "@/types/category";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path: string;
  product_count: number;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: getImageUrl(row.image_path),
    productCount: row.product_count,
  };
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await getSupabase();

  // Use a manual count by joining products, since product_count
  // is derived (not stored) to avoid stale denormalized data.
  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_path")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (catError || !categories) {
    console.error("getCategories error:", catError);
    return [];
  }

  // Fetch product counts per category efficiently using only category_id
  const categoryIds = categories.map((c) => c.id);
  const countMap = new Map<string, number>();

  if (categoryIds.length > 0) {
    // Fetch only the needed category_ids, not all products
    const { data: counts, error: countError } = await supabase
      .from("products")
      .select("category_id")
      .eq("is_deleted", false)
      .in("category_id", categoryIds);

    if (countError) {
      console.error("getCategories count error:", countError);
      return categories.map((cat) =>
        mapCategory({ ...cat, product_count: 0 })
      );
    }

    for (const row of counts ?? []) {
      countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
    }
  }

  return categories.map((cat) =>
    mapCategory({
      ...cat,
      product_count: countMap.get(cat.id) ?? 0,
    })
  );
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | undefined> {
  const cats = await getCategories();
  return cats.find((c) => c.slug === slug);
}
