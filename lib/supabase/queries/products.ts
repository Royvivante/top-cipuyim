import { unstable_cache } from "next/cache";
import { getSupabase, getImageUrl } from "./helpers";
import { createStaticClient } from "@/lib/supabase/server";
import type { Product, ProductImage } from "@/types/product";
import type { VehicleMatch } from "@/types/vehicle";

// ── Row → UI mappers ──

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

// ── Query functions ──

async function _getProducts(): Promise<Product[]> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getProducts error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

export const getProducts = unstable_cache(_getProducts, ["products-all"], {
  revalidate: 60,
  tags: ["products"],
});

async function _getProductBySlug(slug: string): Promise<Product | undefined> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("getProductBySlug error:", error);
    return undefined;
  }
  if (!data) return undefined;

  return mapProduct(data as unknown as ProductRow);
}

export const getProductBySlug = unstable_cache(
  _getProductBySlug,
  ["product-by-slug"],
  { revalidate: 60, tags: ["products"] }
);

export async function getProductById(
  id: string
): Promise<Product | undefined> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getProductById error:", error);
    return undefined;
  }
  if (!data) return undefined;

  return mapProduct(data as unknown as ProductRow);
}

export async function getProductsByCategory(
  categorySlug: string
): Promise<Product[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("categories.slug", categorySlug);

  if (error) {
    console.error("getProductsByCategory error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

async function _getBestSellers(): Promise<Product[]> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("is_best_seller", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getBestSellers error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

export const getBestSellers = unstable_cache(_getBestSellers, ["products-best-sellers"], {
  revalidate: 60,
  tags: ["products"],
});

export async function getNewProducts(): Promise<Product[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("is_new", true);

  if (error) {
    console.error("getNewProducts error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

export async function getOnSaleProducts(): Promise<Product[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .not("sale_price", "is", null);

  if (error) {
    console.error("getOnSaleProducts error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

export async function getProductsForVehicle(
  make: string,
  model: string,
  year: number
): Promise<Product[]> {
  const supabase = await getSupabase();

  // First find matching product IDs via compatibility table
  const { data: compatRows, error: compatError } = await supabase
    .from("product_vehicle_compatibility")
    .select("product_id, vehicle_makes!inner(name), vehicle_models!inner(name)")
    .eq("vehicle_makes.name", make)
    .eq("vehicle_models.name", model)
    .lte("year_from", year)
    .gte("year_to", year);

  if (compatError || !compatRows) {
    console.error("getProductsForVehicle error:", compatError);
    return [];
  }

  const productIds = [...new Set(compatRows.map((r) => r.product_id))];
  if (productIds.length === 0) return [];

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .in("id", productIds);

  if (error) {
    console.error("getProductsForVehicle fetch error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

/** Same category, excluding the given product, sorted by rating */
export async function getRelatedProducts(
  product: Product,
  limit: number = 4
): Promise<Product[]> {
  const supabase = await getSupabase();

  // Resolve category_id from slug
  const { data: cat } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", product.categorySlug)
    .single();

  if (!cat) return [];

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_deleted", false)
    .eq("category_id", cat.id)
    .neq("id", product.id)
    .order("rating", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getRelatedProducts error:", error);
    return [];
  }

  return (data as unknown as ProductRow[]).map(mapProduct);
}

/** Different category, same vehicle compatibility — cross-sell */
export async function getCrossSellProducts(
  product: Product,
  vehicle: { make: string; model: string; year: number } | null,
  limit: number = 4
): Promise<Product[]> {
  if (!vehicle) return [];

  const vehicleProducts = await getProductsForVehicle(
    vehicle.make,
    vehicle.model,
    vehicle.year
  );

  return vehicleProducts
    .filter(
      (p) =>
        p.id !== product.id && p.categorySlug !== product.categorySlug
    )
    .sort((a, b) => b.purchasesThisMonth - a.purchasesThisMonth)
    .slice(0, limit);
}

/** Server-side weighted search across product fields */
export async function searchProducts(
  query: string,
  limit: number = 10
): Promise<Product[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // Fetch all products and score client-side, same as current implementation.
  // For a small catalog (~20 products) this is efficient and avoids
  // complex full-text-search setup. Can be upgraded to pg_trgm later.
  const all = await getProducts();
  const terms = trimmed.toLowerCase().split(/\s+/);

  const scored = all.map((product) => {
    let score = 0;
    const name = product.name.toLowerCase();
    const tags = product.tags.join(" ").toLowerCase();
    const brand = (product.brand ?? "").toLowerCase();
    const desc = product.shortDescription.toLowerCase();
    const catSlug = product.categorySlug.toLowerCase();

    for (const term of terms) {
      if (name.includes(term)) score += 10;
      if (tags.includes(term)) score += 5;
      if (catSlug.includes(term)) score += 3;
      if (brand.includes(term)) score += 3;
      if (desc.includes(term)) score += 1;
    }

    return { product, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.product);
}

/** Get all product slugs — for generateStaticParams */
export async function getAllProductSlugs(): Promise<string[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("slug")
    .eq("is_deleted", false);

  if (error) {
    console.error("getAllProductSlugs error:", error);
    return [];
  }

  return data.map((row) => row.slug);
}
