import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../../components/admin-error";
import { ProductForm } from "../product-form";
import type { ProductFormData } from "../product-form";

export const metadata = { title: "עריכת מוצר" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const [productRes, categoriesRes, makesRes, modelsRes] =
    await Promise.allSettled([
      supabase
        .from("products")
        .select(
          `
          *,
          product_images ( id, src, alt, sort_order ),
          product_vehicle_compatibility ( id, make_id, model_id, year_from, year_to )
        `
        )
        .eq("id", id)
        .single(),
      supabase
        .from("categories")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("vehicle_makes")
        .select("id, name")
        .order("sort_order", { ascending: true }),
      supabase
        .from("vehicle_models")
        .select("id, make_id, name, year_from, year_to")
        .order("name", { ascending: true }),
    ]);

  if (
    productRes.status === "rejected" ||
    productRes.value.error ||
    !productRes.value.data
  ) {
    if (productRes.status === "fulfilled") {
      console.error("EditProduct error:", productRes.value.error);
    }
    notFound();
  }

  const product = productRes.value.data;
  const categories =
    categoriesRes.status === "fulfilled" ? categoriesRes.value.data ?? [] : [];
  const vehicleMakes =
    makesRes.status === "fulfilled" ? makesRes.value.data ?? [] : [];
  const vehicleModels =
    modelsRes.status === "fulfilled" ? modelsRes.value.data ?? [] : [];

  // Map DB row to form data
  const images = (
    (product.product_images as { src: string; alt: string; sort_order: number }[]) ?? []
  )
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img, i) => ({
      src: img.src,
      alt: img.alt,
      sortOrder: i,
    }));

  const vehicleCompatibility = (
    (product.product_vehicle_compatibility as {
      make_id: string;
      model_id: string;
      year_from: number;
      year_to: number;
    }[]) ?? []
  ).map((vc) => ({
    makeId: vc.make_id,
    modelId: vc.model_id,
    yearFrom: vc.year_from,
    yearTo: vc.year_to,
  }));

  const initialData: ProductFormData = {
    name: product.name,
    slug: product.slug,
    shortDescription: product.short_description,
    fullDescription: product.full_description,
    price: product.price,
    salePrice: product.sale_price,
    stock: product.stock,
    categoryId: product.category_id,
    brand: product.brand ?? "",
    requiresInstallation: product.requires_installation,
    deliveryDays: product.delivery_days,
    sku: product.sku,
    tags: product.tags,
    isBestSeller: product.is_best_seller,
    isNew: product.is_new,
    isVisible: product.is_visible,
    sortOrder: product.sort_order ?? 0,
    seoTitle: product.seo_title ?? "",
    seoDescription: product.seo_description ?? "",
    images,
    vehicleCompatibility,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">עריכת מוצר</h2>
        <p className="text-sm text-white/50">{product.name}</p>
      </div>

      <ProductForm
        mode="edit"
        productId={id}
        initialData={initialData}
        categories={categories}
        vehicleMakes={vehicleMakes}
        vehicleModels={vehicleModels}
      />
    </div>
  );
}
