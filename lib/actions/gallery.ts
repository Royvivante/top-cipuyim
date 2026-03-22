"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, galleryItemSchema } from "@/lib/validations";
import type { GalleryItemInput } from "@/lib/validations";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateGallery() {
  revalidatePath("/");
  revalidatePath("/admin/gallery");
}

// ── Create Gallery Item ──

export async function createGalleryItem(
  input: GalleryItemInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(galleryItemSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { data: row, error } = await supabase
    .from("gallery_items")
    .insert({
      type: data.type,
      title: data.title,
      description: data.description,
      image_path: data.imagePath || "",
      before_image_path: data.beforeImagePath || null,
      after_image_path: data.afterImagePath || null,
      before_label: data.beforeLabel || "לפני",
      after_label: data.afterLabel || "אחרי",
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .select("id")
    .single();

  if (error || !row) {
    console.error("createGalleryItem error:", error);
    return {
      success: false,
      error: error?.message ?? "שגיאה ביצירת פריט גלריה",
    };
  }

  await logAction(supabase, userId, "create", "gallery_items", row.id);
  revalidateGallery();
  return { success: true, id: row.id };
}

// ── Update Gallery Item ──

export async function updateGalleryItem(
  id: string,
  input: GalleryItemInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(galleryItemSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { error } = await supabase
    .from("gallery_items")
    .update({
      type: data.type,
      title: data.title,
      description: data.description,
      image_path: data.imagePath || "",
      before_image_path: data.beforeImagePath || null,
      after_image_path: data.afterImagePath || null,
      before_label: data.beforeLabel || "לפני",
      after_label: data.afterLabel || "אחרי",
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .eq("id", id);

  if (error) {
    console.error("updateGalleryItem error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "gallery_items", id);
  revalidateGallery();
  return { success: true, id };
}

// ── Delete Gallery Item (Soft Delete) ──

export async function deleteGalleryItem(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("gallery_items")
    .update({ is_deleted: true, is_visible: false })
    .eq("id", id);

  if (error) {
    console.error("deleteGalleryItem error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "delete", "gallery_items", id);
  revalidateGallery();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleGalleryItemVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("gallery_items")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleGalleryItemVisibility error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "gallery_items", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateGallery();
  return { success: true };
}

// ── Move Gallery Item (single up/down) ──

export async function moveGalleryItemOrder(
  id: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: items, error: fetchError } = await supabase
    .from("gallery_items")
    .select("id, sort_order")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (fetchError || !items) {
    console.error("moveGalleryItemOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת פריטי הגלריה" };
  }

  const currentIdx = items.findIndex((i) => i.id === id);
  if (currentIdx === -1) return { success: false, error: "פריט לא נמצא" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= items.length) {
    return { success: true };
  }

  const current = items[currentIdx];
  const swap = items[swapIdx];

  const { error: err1 } = await supabase
    .from("gallery_items")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);

  if (err1) return { success: false, error: err1.message };

  const { error: err2 } = await supabase
    .from("gallery_items")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err2) return { success: false, error: err2.message };

  await logAction(supabase, userId, "reorder", "gallery_items", id, {
    direction,
  });
  revalidateGallery();
  return { success: true };
}
