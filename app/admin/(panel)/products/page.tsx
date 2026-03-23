import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { ProductsListClient } from "./products-list-client";

export const metadata = { title: "מוצרים" };

export default async function AdminProductsPage() {
  const supabase = await getSupabase();
  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, price, sale_price, stock, is_best_seller, is_new, is_visible, created_at, sort_order, category_id, categories(name)"
    )
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) console.error("AdminProducts error:", error);

  const items = (products ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    sale_price: p.sale_price,
    stock: p.stock,
    is_best_seller: p.is_best_seller,
    is_new: p.is_new,
    is_visible: p.is_visible,
    created_at: p.created_at,
    sort_order: p.sort_order ?? 0,
    categoryName: (p.categories as { name: string } | null)?.name ?? "",
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת המוצרים" />}

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">מוצרים</h2>
        <p className="text-sm text-white/50">ניהול קטלוג המוצרים</p>
      </div>

      <ProductsListClient products={items} />
    </div>
  );
}
