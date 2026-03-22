"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import type { Json } from "@/lib/database.types";

const SITE_SETTINGS_ID = "00000000-0000-0000-0000-000000000001";

export async function updateSiteSettings(
  formData: Record<string, unknown>
): Promise<{ success: boolean; error?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Get current settings
  const { data: current, error: fetchError } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (fetchError) {
    console.error("updateSiteSettings fetch error:", fetchError);
    return { success: false, error: "שגיאה בטעינת ההגדרות" };
  }

  // Merge new data over existing
  const merged = {
    ...(current.data as Record<string, unknown>),
    ...formData,
  };

  const { error: updateError } = await supabase
    .from("site_settings")
    .update({ data: merged as Json })
    .eq("id", SITE_SETTINGS_ID);

  if (updateError) {
    console.error("updateSiteSettings update error:", updateError);
    return { success: false, error: "שגיאה בשמירת ההגדרות" };
  }

  await logAction(supabase, userId, "update", "site_settings", SITE_SETTINGS_ID, {
    fields: Object.keys(formData),
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");

  return { success: true };
}
