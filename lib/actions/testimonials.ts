"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, testimonialSchema } from "@/lib/validations";
import type { TestimonialInput } from "@/lib/validations";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateTestimonials() {
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}

// ── Create Testimonial ──

export async function createTestimonial(
  input: TestimonialInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(testimonialSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { data: row, error } = await supabase
    .from("testimonials")
    .insert({
      name: data.name,
      vehicle_make: data.vehicleMake,
      vehicle_model: data.vehicleModel,
      vehicle_year: data.vehicleYear,
      service: data.service,
      rating: data.rating,
      text: data.text,
      is_approved: data.isApproved,
      sort_order: data.sortOrder,
      avatar_path: data.avatarPath || null,
      vehicle_image_path: data.vehicleImagePath || null,
    })
    .select("id")
    .single();

  if (error || !row) {
    console.error("createTestimonial error:", error);
    return { success: false, error: "שגיאה ביצירת המלצה" };
  }

  await logAction(supabase, userId, "create", "testimonials", row.id);
  revalidateTestimonials();
  return { success: true, id: row.id };
}

// ── Update Testimonial ──

export async function updateTestimonial(
  id: string,
  input: TestimonialInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(testimonialSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { error } = await supabase
    .from("testimonials")
    .update({
      name: data.name,
      vehicle_make: data.vehicleMake,
      vehicle_model: data.vehicleModel,
      vehicle_year: data.vehicleYear,
      service: data.service,
      rating: data.rating,
      text: data.text,
      is_approved: data.isApproved,
      sort_order: data.sortOrder,
      avatar_path: data.avatarPath || null,
      vehicle_image_path: data.vehicleImagePath || null,
    })
    .eq("id", id);

  if (error) {
    console.error("updateTestimonial error:", error);
    return { success: false, error: "שגיאה בעדכון ההמלצה" };
  }

  await logAction(supabase, userId, "update", "testimonials", id);
  revalidateTestimonials();
  return { success: true, id };
}

// ── Delete Testimonial (Soft Delete) ──

export async function deleteTestimonial(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("testimonials")
    .update({ is_deleted: true, is_approved: false })
    .eq("id", id);

  if (error) {
    console.error("deleteTestimonial error:", error);
    return { success: false, error: "שגיאה במחיקת ההמלצה" };
  }

  await logAction(supabase, userId, "delete", "testimonials", id);
  revalidateTestimonials();
  return { success: true };
}

// ── Toggle Approval ──

export async function toggleTestimonialApproval(
  id: string,
  isApproved: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("testimonials")
    .update({ is_approved: isApproved })
    .eq("id", id);

  if (error) {
    console.error("toggleTestimonialApproval error:", error);
    return { success: false, error: "שגיאה בעדכון אישור ההמלצה" };
  }

  await logAction(
    supabase,
    userId,
    isApproved ? "approve" : "reject",
    "testimonials",
    id
  );
  revalidateTestimonials();
  return { success: true };
}

// ── Reorder ──

export async function reorderTestimonials(
  items: { id: string; sortOrder: number }[]
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  for (const item of items) {
    const { error } = await supabase
      .from("testimonials")
      .update({ sort_order: item.sortOrder })
      .eq("id", item.id);

    if (error) {
      console.error("reorderTestimonials error:", error);
      return { success: false, error: "שגיאה בשינוי סדר ההמלצות" };
    }
  }

  await logAction(supabase, userId, "reorder", "testimonials", null, {
    count: items.length,
  });
  revalidateTestimonials();
  return { success: true };
}
