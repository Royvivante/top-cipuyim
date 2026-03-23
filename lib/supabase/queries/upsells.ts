import { getSupabase, getImageUrl } from "./helpers";
import type { Product, ProductImage } from "@/types/product";
import type { VehicleMatch } from "@/types/vehicle";

const PRODUCT_SELECT = `
  *,
  categories!inner ( slug ),
  product_images ( src, alt, sort_order ),
  product_vehicle_compatibility (
    year_from,
    year_to,
    vehicle_makes ( name ),
    vehicle_models ( name )
  )
` as const;

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  price: number;
  sale_price: number | null;
  stock: number;
  category_id: string;
  brand: string | null;
  requires_installation: boolean;
  delivery_days: string;
  sku: string;
  tags: string[];
  is_best_seller: boolean;
  is_new: boolean;
  rating: number;
  review_count: number;
  purchases_this_month: number;
  categories: { slug: string } | null;
  product_images: { src: string; alt: string; sort_order: number }[];
  product_vehicle_compatibility: {
    year_from: number;
    year_to: number;
    vehicle_makes: { name: string } | null;
    vehicle_models: { name: string } | null;
  }[];
}

function mapProduct(row: ProductRow): Product {
  const images: ProductImage[] = (row.product_images ?? [])
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({
      src: getImageUrl(img.src),
      alt: img.alt,
    }));

  const vehicleCompatibility: VehicleMatch[] = (
    row.product_vehicle_compatibility ?? []
  ).map((vc) => ({
    make: vc.vehicle_makes?.name ?? "",
    model: vc.vehicle_models?.name ?? "",
    yearFrom: vc.year_from,
    yearTo: vc.year_to,
  }));

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    price: Number(row.price),
    ...(row.sale_price != null ? { salePrice: Number(row.sale_price) } : {}),
    stock: row.stock,
    categorySlug: row.categories?.slug ?? "",
    images,
    brand: row.brand ?? undefined,
    vehicleCompatibility,
    requiresInstallation: row.requires_installation,
    deliveryDays: row.delivery_days,
    sku: row.sku,
    tags: row.tags,
    isBestSeller: row.is_best_seller,
    isNew: row.is_new,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    purchasesThisMonth: row.purchases_this_month,
  };
}

export async function getProductUpsells(productId: string): Promise<Product[]> {
  const supabase = await getSupabase();

  const { data: upsellRows, error: upsellError } = await supabase
    .from("product_upsells")
    .select("upsell_product_id")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (upsellError || !upsellRows || upsellRows.length === 0) return [];

  const ids = upsellRows.map((r) => r.upsell_product_id);

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .in("id", ids);

  if (error || !data) return [];

  // Preserve sort order from upsell config
  const mapped = (data as unknown as ProductRow[]).map(mapProduct);
  return ids
    .map((id) => mapped.find((p) => p.id === id))
    .filter((p): p is Product => p != null);
}

export async function setProductUpsells(
  productId: string,
  upsellProductIds: string[]
): Promise<{ success: boolean; error?: string }> {
  const supabase = await getSupabase();

  // Delete existing
  const { error: deleteError } = await supabase
    .from("product_upsells")
    .delete()
    .eq("product_id", productId);

  if (deleteError) {
    return { success: false, error: deleteError.message };
  }

  if (upsellProductIds.length === 0) return { success: true };

  // Insert new
  const { error: insertError } = await supabase
    .from("product_upsells")
    .insert(
      upsellProductIds.map((id, i) => ({
        product_id: productId,
        upsell_product_id: id,
        sort_order: i,
      }))
    );

  if (insertError) {
    return { success: false, error: insertError.message };
  }

  return { success: true };
}

/** Get upsells for multiple products (for checkout cross-sell strip) */
export async function getCartUpsells(productIds: string[], limit = 4): Promise<Product[]> {
  const supabase = await getSupabase();

  const { data: upsellRows } = await supabase
    .from("product_upsells")
    .select("upsell_product_id")
    .in("product_id", productIds);

  if (!upsellRows || upsellRows.length === 0) return [];

  // Unique IDs, excluding items already in cart
  const ids = [...new Set(upsellRows.map((r) => r.upsell_product_id))]
    .filter((id) => !productIds.includes(id))
    .slice(0, limit);

  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .in("id", ids)
    .gt("stock", 0);

  if (error || !data) return [];

  return (data as unknown as ProductRow[]).map(mapProduct);
}
