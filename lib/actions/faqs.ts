"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, faqSchema } from "@/lib/validations";
import type { FaqInput } from "@/lib/validations";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateFaqs() {
  revalidatePath("/");
  revalidatePath("/admin/faqs");
}

// ── Create FAQ ──

export async function createFaq(input: FaqInput): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(faqSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { data: row, error } = await supabase
    .from("faqs")
    .insert({
      question: data.question,
      answer: data.answer,
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .select("id")
    .single();

  if (error || !row) {
    console.error("createFaq error:", error);
    return { success: false, error: error?.message ?? "שגיאה ביצירת שאלה" };
  }

  await logAction(supabase, userId, "create", "faqs", row.id);
  revalidateFaqs();
  return { success: true, id: row.id };
}

// ── Update FAQ ──

export async function updateFaq(
  id: string,
  input: FaqInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(faqSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { error } = await supabase
    .from("faqs")
    .update({
      question: data.question,
      answer: data.answer,
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .eq("id", id);

  if (error) {
    console.error("updateFaq error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "faqs", id);
  revalidateFaqs();
  return { success: true, id };
}

// ── Delete FAQ (Soft Delete) ──

export async function deleteFaq(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("faqs")
    .update({ is_deleted: true, is_visible: false })
    .eq("id", id);

  if (error) {
    console.error("deleteFaq error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "delete", "faqs", id);
  revalidateFaqs();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleFaqVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("faqs")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleFaqVisibility error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "faqs", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateFaqs();
  return { success: true };
}

// ── Move FAQ (single up/down) ──

export async function moveFaqOrder(
  id: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: faqs, error: fetchError } = await supabase
    .from("faqs")
    .select("id, sort_order")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (fetchError || !faqs) {
    console.error("moveFaqOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת השאלות" };
  }

  const currentIdx = faqs.findIndex((f) => f.id === id);
  if (currentIdx === -1) return { success: false, error: "שאלה לא נמצאה" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= faqs.length) {
    return { success: true };
  }

  const current = faqs[currentIdx];
  const swap = faqs[swapIdx];

  const { error: err1 } = await supabase
    .from("faqs")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);

  if (err1) return { success: false, error: err1.message };

  const { error: err2 } = await supabase
    .from("faqs")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err2) return { success: false, error: err2.message };

  await logAction(supabase, userId, "reorder", "faqs", id, { direction });
  revalidateFaqs();
  return { success: true };
}
