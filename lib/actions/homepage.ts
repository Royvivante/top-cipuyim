"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import type { Json } from "@/lib/database.types";

type SimpleResult = { success: boolean; error?: string };

function revalidateHomepage() {
  revalidatePath("/");
  revalidatePath("/admin/homepage");
}

// ── Save Draft ──

export async function saveSectionDraft(
  id: string,
  draftContent: Record<string, unknown>
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  if (!draftContent || Object.keys(draftContent).length === 0) {
    return { success: false, error: "תוכן הסקשן לא יכול להיות ריק" };
  }

  const { error } = await supabase
    .from("homepage_sections")
    .update({ draft_content: draftContent as Json })
    .eq("id", id);

  if (error) {
    console.error("saveSectionDraft error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "homepage_sections", id, {
    action: "save_draft",
  });
  revalidateHomepage();
  return { success: true };
}

// ── Publish Section ──

export async function publishSection(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: section, error: fetchError } = await supabase
    .from("homepage_sections")
    .select("draft_content, content")
    .eq("id", id)
    .single();

  if (fetchError || !section) {
    console.error("publishSection fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת הסקשן" };
  }

  const newContent = section.draft_content ?? section.content;

  const { error } = await supabase
    .from("homepage_sections")
    .update({
      content: newContent,
      draft_content: null,
      is_published: true,
    })
    .eq("id", id);

  if (error) {
    console.error("publishSection error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "publish", "homepage_sections", id);
  revalidateHomepage();
  return { success: true };
}

// ── Discard Draft ──

export async function discardDraft(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("homepage_sections")
    .update({ draft_content: null })
    .eq("id", id);

  if (error) {
    console.error("discardDraft error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "homepage_sections", id, {
    action: "discard_draft",
  });
  revalidateHomepage();
  return { success: true };
}

// ── Toggle Visibility ──

export async function toggleSectionVisibility(
  id: string,
  isVisible: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("homepage_sections")
    .update({ is_visible: isVisible })
    .eq("id", id);

  if (error) {
    console.error("toggleSectionVisibility error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update", "homepage_sections", id, {
    field: "is_visible",
    value: isVisible,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Toggle Published ──

export async function toggleSectionPublished(
  id: string,
  isPublished: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("homepage_sections")
    .update({ is_published: isPublished })
    .eq("id", id);

  if (error) {
    console.error("toggleSectionPublished error:", error);
    return { success: false, error: error.message };
  }

  await logAction(
    supabase,
    userId,
    isPublished ? "publish" : "unpublish",
    "homepage_sections",
    id
  );
  revalidateHomepage();
  return { success: true };
}

// ── Reorder Sections ──

export async function reorderSections(
  items: { id: string; sortOrder: number }[]
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  for (const item of items) {
    const { error } = await supabase
      .from("homepage_sections")
      .update({ sort_order: item.sortOrder })
      .eq("id", item.id);

    if (error) {
      console.error("reorderSections error:", error);
      return { success: false, error: error.message };
    }
  }

  await logAction(supabase, userId, "reorder", "homepage_sections", null, {
    count: items.length,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Duplicate Section ──

export async function duplicateSection(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: section, error: fetchError } = await supabase
    .from("homepage_sections")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !section) {
    console.error("duplicateSection fetch error:", fetchError);
    return { success: false, error: "סקשן לא נמצא" };
  }

  // Get max sort_order
  const { data: allSections } = await supabase
    .from("homepage_sections")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);

  const maxOrder = allSections?.[0]?.sort_order ?? 0;
  const newKey = `${section.key}_copy_${Date.now()}`;

  const { error } = await supabase.from("homepage_sections").insert({
    key: newKey,
    title: `${section.title} (עותק)`,
    content: section.content,
    draft_content: null,
    is_published: false,
    is_visible: false,
    sort_order: maxOrder + 1,
    duplicated_from: id,
  });

  if (error) {
    console.error("duplicateSection error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "create", "homepage_sections", null, {
    action: "duplicate",
    source_id: id,
    new_key: newKey,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Move Section (single up/down) ──

export async function moveSectionOrder(
  id: string,
  direction: "up" | "down"
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: sections, error: fetchError } = await supabase
    .from("homepage_sections")
    .select("id, sort_order")
    .order("sort_order", { ascending: true });

  if (fetchError || !sections) {
    console.error("moveSectionOrder fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת הסקשנים" };
  }

  const currentIdx = sections.findIndex((s) => s.id === id);
  if (currentIdx === -1) return { success: false, error: "סקשן לא נמצא" };

  const swapIdx = direction === "up" ? currentIdx - 1 : currentIdx + 1;
  if (swapIdx < 0 || swapIdx >= sections.length) {
    return { success: true };
  }

  const current = sections[currentIdx];
  const swap = sections[swapIdx];

  const { error: err1 } = await supabase
    .from("homepage_sections")
    .update({ sort_order: swap.sort_order })
    .eq("id", current.id);

  if (err1) return { success: false, error: err1.message };

  const { error: err2 } = await supabase
    .from("homepage_sections")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err2) return { success: false, error: err2.message };

  await logAction(supabase, userId, "reorder", "homepage_sections", id, {
    direction,
  });
  revalidateHomepage();
  return { success: true };
}
