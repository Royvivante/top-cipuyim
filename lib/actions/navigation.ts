"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, navLinkSchema } from "@/lib/validations";
import type { NavLinkInput } from "@/lib/validations";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidateNavigation() {
  revalidatePath("/", "layout");
  revalidatePath("/admin/navigation");
}

// ── Create Nav Link ──

export async function createNavLink(
  input: NavLinkInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(navLinkSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { data: row, error } = await supabase
    .from("nav_links")
    .insert({
      group_key: data.groupKey,
      label: data.label,
      href: data.href,
      is_external: data.isExternal,
      target: data.isExternal ? "_blank" : "_self",
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .select("id")
    .single();

  if (error || !row) {
    console.error("createNavLink error:", error);
    return { success: false, error: "שגיאה ביצירת קישור" };
  }

  await logAction(supabase, userId, "create", "nav_links", row.id);
  revalidateNavigation();
  return { success: true, id: row.id };
}

// ── Update Nav Link ──

export async function updateNavLink(
  id: string,
  input: NavLinkInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(navLinkSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  const { error } = await supabase
    .from("nav_links")
    .update({
      group_key: data.groupKey,
      label: data.label,
      href: data.href,
      is_external: data.isExternal,
      target: data.isExternal ? "_blank" : "_self",
      sort_order: data.sortOrder,
      is_visible: data.isVisible,
    })
    .eq("id", id);

  if (error) {
    console.error("updateNavLink error:", error);
    return { success: false, error: "שגיאה בעדכון הקישור" };
  }

  await logAction(supabase, userId, "update", "nav_links", id);
  revalidateNavigation();
  return { success: true, id };
}

// ── Delete Nav Link (hard delete — config, not content) ──

export async function deleteNavLink(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase.from("nav_links").delete().eq("id", id);

  if (error) {
    console.error("deleteNavLink error:", error);
    return { success: false, error: "שגיאה במחיקת הקישור" };
  }

  await logAction(supabase, userId, "delete", "nav_links", id);
  revalidateNavigation();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleNavLinkVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("nav_links")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleNavLinkVisibility error:", error);
    return { success: false, error: "שגיאה בעדכון נראות הקישור" };
  }

  await logAction(supabase, userId, "update", "nav_links", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateNavigation();
  return { success: true };
}

// ── Move Nav Link (single up/down within group) ──

export async function moveNavLinkOrder(
  id: string,
  groupKey: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: links, error: fetchError } = await supabase
    .from("nav_links")
    .select("id, sort_order")
    .eq("group_key", groupKey)
    .order("sort_order", { ascending: true });

  if (fetchError || !links) {
    console.error("moveNavLinkOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת הקישורים" };
  }

  const currentIdx = links.findIndex((l) => l.id === id);
  if (currentIdx === -1) return { success: false, error: "קישור לא נמצא" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= links.length) {
    return { success: true };
  }

  const current = links[currentIdx];
  const swap = links[swapIdx];

  const { error: err1 } = await supabase
    .from("nav_links")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);

  if (err1) return { success: false, error: "שגיאה בשינוי הסדר" };

  const { error: err2 } = await supabase
    .from("nav_links")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err2) return { success: false, error: "שגיאה בשינוי הסדר" };

  await logAction(supabase, userId, "reorder", "nav_links", id, {
    direction,
  });
  revalidateNavigation();
  return { success: true };
}
