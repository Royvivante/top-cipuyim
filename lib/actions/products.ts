"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, productSchema } from "@/lib/validations";
import type { ProductInput } from "@/lib/validations";

type ActionResult = { success: true; id: string } | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateProducts() {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/admin/products");
}

// ── Create Product ──

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(productSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check for duplicate slug
  const { data: existing } = await supabase
    .from("products")
    .select("id")
    .eq("slug", data.slug)
    .eq("is_deleted", false)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `Slug "${data.slug}" כבר בשימוש במוצר אחר` };
  }

  const { data: product, error: insertError } = await supabase
    .from("products")
    .insert({
      name: data.name,
      slug: data.slug,
      short_description: data.shortDescription,
      full_description: data.fullDescription,
      price: data.price,
      sale_price: data.salePrice,
      stock: data.stock,
      category_id: data.categoryId,
      brand: data.brand || null,
      requires_installation: data.requiresInstallation,
      delivery_days: data.deliveryDays,
      sku: data.sku,
      tags: data.tags,
      is_best_seller: data.isBestSeller,
      is_new: data.isNew,
      is_visible: data.isVisible,
      sort_order: data.sortOrder,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .select("id")
    .single();

  if (insertError || !product) {
    console.error("createProduct insert error:", insertError);
    return { success: false, error: insertError?.message ?? "שגיאה ביצירת המוצר" };
  }

  // Insert images
  if (data.images.length > 0) {
    const { error: imgError } = await supabase.from("product_images").insert(
      data.images.map((img) => ({
        product_id: product.id,
        src: img.src,
        alt: img.alt,
        sort_order: img.sortOrder,
      }))
    );
    if (imgError) console.error("createProduct images error:", imgError);
  }

  // Insert vehicle compatibility
  if (data.vehicleCompatibility.length > 0) {
    const { error: vcError } = await supabase
      .from("product_vehicle_compatibility")
      .insert(
        data.vehicleCompatibility.map((vc) => ({
          product_id: product.id,
          make_id: vc.makeId,
          model_id: vc.modelId,
          year_from: vc.yearFrom,
          year_to: vc.yearTo,
        }))
      );
    if (vcError) console.error("createProduct compatibility error:", vcError);
  }

  await logAction(supabase, userId, "create", "products", product.id);
  revalidateProducts();
  return { success: true, id: product.id };
}

// ── Update Product ──

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(productSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check for duplicate slug (exclude current product)
  const { data: existing } = await supabase
    .from("products")
    .select("id")
    .eq("slug", data.slug)
    .eq("is_deleted", false)
    .neq("id", id)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `Slug "${data.slug}" כבר בשימוש במוצר אחר` };
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({
      name: data.name,
      slug: data.slug,
      short_description: data.shortDescription,
      full_description: data.fullDescription,
      price: data.price,
      sale_price: data.salePrice,
      stock: data.stock,
      category_id: data.categoryId,
      brand: data.brand || null,
      requires_installation: data.requiresInstallation,
      delivery_days: data.deliveryDays,
      sku: data.sku,
      tags: data.tags,
      is_best_seller: data.isBestSeller,
      is_new: data.isNew,
      is_visible: data.isVisible,
      sort_order: data.sortOrder,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .eq("id", id);

  if (updateError) {
    console.error("updateProduct error:", updateError);
    return { success: false, error: updateError.message };
  }

  // Replace images
  const { error: delImgError } = await supabase
    .from("product_images")
    .delete()
    .eq("product_id", id);
  if (delImgError) console.error("updateProduct delete images error:", delImgError);

  if (data.images.length > 0) {
    const { error: imgError } = await supabase.from("product_images").insert(
      data.images.map((img) => ({
        product_id: id,
        src: img.src,
        alt: img.alt,
        sort_order: img.sortOrder,
      }))
    );
    if (imgError) console.error("updateProduct insert images error:", imgError);
  }

  // Replace vehicle compatibility
  const { error: delVcError } = await supabase
    .from("product_vehicle_compatibility")
    .delete()
    .eq("product_id", id);
  if (delVcError) console.error("updateProduct delete compatibility error:", delVcError);

  if (data.vehicleCompatibility.length > 0) {
    const { error: vcError } = await supabase
      .from("product_vehicle_compatibility")
      .insert(
        data.vehicleCompatibility.map((vc) => ({
          product_id: id,
          make_id: vc.makeId,
          model_id: vc.modelId,
          year_from: vc.yearFrom,
          year_to: vc.yearTo,
        }))
      );
    if (vcError) console.error("updateProduct insert compatibility error:", vcError);
  }

  await logAction(supabase, userId, "update", "products", id);
  revalidateProducts();
  return { success: true, id };
}

// ── Delete Product (Soft Delete) ──

export async function deleteProduct(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("products")
    .update({ is_deleted: true, is_visible: false })
    .eq("id", id);

  if (error) {
    console.error("deleteProduct error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "delete", "products", id);
  revalidateProducts();
  return { success: true };
}

// ── Move Sort Order (up/down) ──

export async function moveProductOrder(
  id: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: items, error: fetchError } = await supabase
    .from("products")
    .select("id, sort_order")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (fetchError || !items) {
    console.error("moveProductOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת המוצרים" };
  }

  const currentIdx = items.findIndex((p) => p.id === id);
  if (currentIdx === -1) return { success: false, error: "מוצר לא נמצא" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= items.length) return { success: true };

  const current = items[currentIdx];
  const swap = items[swapIdx];

  const { error: err1 } = await supabase
    .from("products")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);
  const { error: err2 } = await supabase
    .from("products")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err1 || err2) {
    console.error("moveProductOrder swap error:", err1, err2);
    return { success: false, error: "שגיאה בשינוי הסדר" };
  }

  await logAction(supabase, userId, "reorder", "products", id);
  revalidateProducts();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleProductVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("products")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleProductVisibility error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "products", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateProducts();
  return { success: true };
}
