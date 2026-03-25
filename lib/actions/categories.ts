"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, categorySchema } from "@/lib/validations";
import type { CategoryInput } from "@/lib/validations";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateCategories() {
  revalidatePath("/", "layout");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
}

// ── Create Category ──

export async function createCategory(
  input: CategoryInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(categorySchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check for duplicate slug
  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", data.slug)
    .eq("is_deleted", false)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: `Slug "${data.slug}" כבר בשימוש בקטגוריה אחרת`,
    };
  }

  const { data: category, error: insertError } = await supabase
    .from("categories")
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description,
      image_path: data.imagePath,
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .select("id")
    .single();

  if (insertError || !category) {
    console.error("createCategory insert error:", insertError);
    return {
      success: false,
      error: "שגיאה ביצירת הקטגוריה",
    };
  }

  await logAction(supabase, userId, "create", "categories", category.id);
  revalidateCategories();
  return { success: true, id: category.id };
}

// ── Update Category ──

export async function updateCategory(
  id: string,
  input: CategoryInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(categorySchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check for duplicate slug (exclude current category)
  const { data: existing } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", data.slug)
    .eq("is_deleted", false)
    .neq("id", id)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: `Slug "${data.slug}" כבר בשימוש בקטגוריה אחרת`,
    };
  }

  const { error: updateError } = await supabase
    .from("categories")
    .update({
      name: data.name,
      slug: data.slug,
      description: data.description,
      image_path: data.imagePath,
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .eq("id", id);

  if (updateError) {
    console.error("updateCategory error:", updateError);
    return { success: false, error: "שגיאה בעדכון הקטגוריה" };
  }

  await logAction(supabase, userId, "update", "categories", id);
  revalidateCategories();
  return { success: true, id };
}

// ── Delete Category (Soft Delete) ──

export async function deleteCategory(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Check if any active products use this category
  const { count, error: countError } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id)
    .eq("is_deleted", false);

  if (countError) {
    console.error("deleteCategory count error:", countError);
    return { success: false, error: "שגיאה בבדיקת מוצרים משויכים" };
  }

  if (count && count > 0) {
    return {
      success: false,
      error: `לא ניתן למחוק — ${count} מוצרים משויכים לקטגוריה זו. העבירו אותם לקטגוריה אחרת לפני המחיקה.`,
    };
  }

  const { error } = await supabase
    .from("categories")
    .update({ is_deleted: true, is_visible: false })
    .eq("id", id);

  if (error) {
    console.error("deleteCategory error:", error);
    return { success: false, error: "שגיאה במחיקת הקטגוריה" };
  }

  await logAction(supabase, userId, "delete", "categories", id);
  revalidateCategories();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleCategoryVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("categories")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleCategoryVisibility error:", error);
    return { success: false, error: "שגיאה בעדכון נראות הקטגוריה" };
  }

  await logAction(supabase, userId, "update", "categories", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateCategories();
  return { success: true };
}

// ── Move Sort Order (up/down) ──

export async function moveCategoryOrder(
  id: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: cats, error: fetchError } = await supabase
    .from("categories")
    .select("id, sort_order")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (fetchError || !cats) {
    console.error("moveCategoryOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת הקטגוריות" };
  }

  const currentIdx = cats.findIndex((c) => c.id === id);
  if (currentIdx === -1) return { success: false, error: "קטגוריה לא נמצאה" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= cats.length) return { success: true };

  const current = cats[currentIdx];
  const swap = cats[swapIdx];

  const { error: err1 } = await supabase
    .from("categories")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);
  const { error: err2 } = await supabase
    .from("categories")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err1 || err2) {
    console.error("moveCategoryOrder swap error:", err1, err2);
    return { success: false, error: "שגיאה בשינוי הסדר" };
  }

  await logAction(supabase, userId, "reorder", "categories", id);
  revalidateCategories();
  return { success: true };
}

// ── Update Sort Order ──

export async function updateCategorySortOrder(
  id: string,
  sortOrder: number
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("categories")
    .update({ sort_order: sortOrder })
    .eq("id", id);

  if (error) {
    console.error("updateCategorySortOrder error:", error);
    return { success: false, error: "שגיאה בעדכון סדר הקטגוריה" };
  }

  await logAction(supabase, userId, "reorder", "categories", id, {
    sort_order: sortOrder,
  });
  revalidateCategories();
  return { success: true };
}

// ── Batch Reorder ──

export async function reorderCategories(
  items: { id: string; sortOrder: number }[]
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  for (const item of items) {
    const { error } = await supabase
      .from("categories")
      .update({ sort_order: item.sortOrder })
      .eq("id", item.id);

    if (error) {
      console.error("reorderCategories error:", error);
      return { success: false, error: "שגיאה בשינוי סדר הקטגוריות" };
    }
  }

  await logAction(supabase, userId, "reorder", "categories", null, {
    count: items.length,
  });
  revalidateCategories();
  return { success: true };
}
