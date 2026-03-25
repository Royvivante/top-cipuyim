"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";

type SimpleResult = { success: boolean; error?: string };

// List media with pagination, folder filter, search
export async function listMedia(opts: {
  folder?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: Array<{
    id: string;
    filename: string;
    path: string;
    folder: string;
    alt_text: string;
    mime_type: string;
    file_size: number;
    created_at: string;
  }>;
  total: number;
}> {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return { items: [], total: 0 };

  const page = opts.page ?? 1;
  const limit = opts.limit ?? 24;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("media_library")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (opts.folder) {
    query = query.eq("folder", opts.folder);
  }
  if (opts.search) {
    // Sanitize search input to prevent filter injection
    const sanitized = opts.search.replace(/[%_,().]/g, "");
    if (sanitized.length > 0) {
      query = query.or(`filename.ilike.%${sanitized}%,alt_text.ilike.%${sanitized}%`);
    }
  }

  const { data, count, error } = await query;

  if (error) {
    console.error("listMedia error:", error);
    return { items: [], total: 0 };
  }

  return { items: data ?? [], total: count ?? 0 };
}

// Register media in the library (called after upload)
export async function registerMedia(input: {
  filename: string;
  path: string;
  folder: string;
  alt_text?: string;
  mime_type?: string;
  file_size?: number;
}): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase.from("media_library").insert({
    filename: input.filename,
    path: input.path,
    folder: input.folder,
    alt_text: input.alt_text ?? "",
    mime_type: input.mime_type ?? "",
    file_size: input.file_size ?? 0,
    uploaded_by: userId,
  });

  if (error) {
    console.error("registerMedia error:", error);
    return { success: false, error: "שגיאה ברישום המדיה" };
  }

  await logAction(supabase, userId, "create", "media_library", null, {
    filename: input.filename,
    folder: input.folder,
  });
  revalidatePath("/admin/media");
  return { success: true };
}

// Delete media from library + storage
export async function deleteMedia(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Get path first
  const { data: media, error: fetchError } = await supabase
    .from("media_library")
    .select("path, filename")
    .eq("id", id)
    .single();

  if (fetchError || !media) {
    return { success: false, error: "מדיה לא נמצאה" };
  }

  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from("images")
    .remove([media.path]);
  if (storageError) {
    console.error("deleteMedia storage error:", storageError);
  }

  // Delete from DB
  const { error } = await supabase
    .from("media_library")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("deleteMedia error:", error);
    return { success: false, error: "שגיאה במחיקת המדיה" };
  }

  await logAction(supabase, userId, "delete", "media_library", id, {
    filename: media.filename,
  });
  revalidatePath("/admin/media");
  return { success: true };
}

// Bulk delete
export async function bulkDeleteMedia(ids: string[]): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Get paths
  const { data: items, error: fetchError } = await supabase
    .from("media_library")
    .select("id, path")
    .in("id", ids);

  if (fetchError || !items) {
    return { success: false, error: "שגיאה בטעינת מדיה" };
  }

  // Delete from storage
  const paths = items.map((i) => i.path);
  if (paths.length > 0) {
    await supabase.storage.from("images").remove(paths);
  }

  // Delete from DB
  const { error } = await supabase
    .from("media_library")
    .delete()
    .in("id", ids);

  if (error) {
    console.error("bulkDeleteMedia error:", error);
    return { success: false, error: "שגיאה במחיקת קבצי מדיה" };
  }

  await logAction(supabase, userId, "delete", "media_library", null, {
    count: ids.length,
  });
  revalidatePath("/admin/media");
  return { success: true };
}

// Update alt text
export async function updateMediaAlt(id: string, altText: string): Promise<SimpleResult> {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("media_library")
    .update({ alt_text: altText })
    .eq("id", id);

  if (error) {
    return { success: false, error: "שגיאה בעדכון טקסט חלופי" };
  }
  return { success: true };
}
