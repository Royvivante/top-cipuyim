"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { validate, staticPageSchema } from "@/lib/validations";
import type { StaticPageInput } from "@/lib/validations";
import type { Json } from "@/lib/database.types";

type ActionResult =
  | { success: true; id: string }
  | { success: false; error: string };
type SimpleResult = { success: boolean; error?: string };

function revalidatePages(slug?: string) {
  revalidatePath("/admin/pages");
  if (slug) revalidatePath(`/${slug}`);
}

// ── Create Page ──

export async function createPage(input: StaticPageInput): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(staticPageSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check slug uniqueness
  const { data: existing } = await supabase
    .from("static_pages")
    .select("id")
    .eq("slug", data.slug)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `הסלאג "${data.slug}" כבר תפוס` };
  }

  const { data: row, error } = await supabase
    .from("static_pages")
    .insert({
      title: data.title,
      slug: data.slug,
      content: data.content as unknown as Json,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
      is_published: data.isPublished,
    })
    .select("id")
    .single();

  if (error || !row) {
    console.error("createPage error:", error);
    return { success: false, error: "שגיאה ביצירת דף" };
  }

  await logAction(supabase, userId, "create", "static_pages", row.id);
  revalidatePages(data.slug);
  return { success: true, id: row.id };
}

// ── Update Page ──

export async function updatePage(
  id: string,
  input: StaticPageInput
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const parsed = validate(staticPageSchema, input);
  if (!parsed.success) return { success: false, error: parsed.error };
  const data = parsed.data;

  // Check slug uniqueness (exclude self)
  const { data: existing } = await supabase
    .from("static_pages")
    .select("id")
    .eq("slug", data.slug)
    .neq("id", id)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `הסלאג "${data.slug}" כבר תפוס` };
  }

  // Get old slug for revalidation
  const { data: oldRow } = await supabase
    .from("static_pages")
    .select("slug")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("static_pages")
    .update({
      title: data.title,
      slug: data.slug,
      content: data.content as unknown as Json,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
      is_published: data.isPublished,
    })
    .eq("id", id);

  if (error) {
    console.error("updatePage error:", error);
    return { success: false, error: "שגיאה בעדכון הדף" };
  }

  await logAction(supabase, userId, "update", "static_pages", id);
  revalidatePages(data.slug);
  if (oldRow?.slug && oldRow.slug !== data.slug) {
    revalidatePath(`/${oldRow.slug}`);
  }
  return { success: true, id };
}

// ── Delete Page ──

export async function deletePage(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Get slug for revalidation
  const { data: row } = await supabase
    .from("static_pages")
    .select("slug")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("static_pages")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("deletePage error:", error);
    return { success: false, error: "שגיאה במחיקת הדף" };
  }

  await logAction(supabase, userId, "delete", "static_pages", id);
  revalidatePages(row?.slug);
  return { success: true };
}

// ── Toggle Publish ──

export async function togglePagePublish(
  id: string,
  isPublished: boolean
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: row } = await supabase
    .from("static_pages")
    .select("slug")
    .eq("id", id)
    .single();

  const { error } = await supabase
    .from("static_pages")
    .update({ is_published: isPublished })
    .eq("id", id);

  if (error) {
    console.error("togglePagePublish error:", error);
    return { success: false, error: "שגיאה בעדכון סטטוס הפרסום" };
  }

  await logAction(supabase, userId, "update", "static_pages", id, {
    field: "is_published",
    value: isPublished,
  });
  revalidatePages(row?.slug);
  return { success: true };
}
