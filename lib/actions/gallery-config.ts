"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { SERVICE_TYPES } from "@/lib/validations";
import type { GalleryPageConfig } from "@/lib/supabase/queries/gallery-config";

type ActionResult = { success: boolean; error?: string };

function revalidateGalleryPaths() {
  revalidatePath("/gallery");
  revalidatePath("/admin/gallery-page");
  for (const st of SERVICE_TYPES) {
    if (st !== "general") {
      revalidatePath(`/gallery/${st}`);
    }
  }
}

export async function updateGalleryPageConfig(
  config: GalleryPageConfig
): Promise<ActionResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("gallery_page_config")
    .update({
      content: config,
      updated_at: new Date().toISOString(),
    })
    .not("id", "is", null); // update the single row

  if (error) {
    console.error("updateGalleryPageConfig error:", error);
    return { success: false, error: "שגיאה בעדכון הגדרות הגלריה" };
  }

  await logAction(supabase, userId, "update", "gallery_page_config");
  revalidateGalleryPaths();
  return { success: true };
}
