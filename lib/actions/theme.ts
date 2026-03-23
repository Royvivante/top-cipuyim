"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import type { ThemeConfig } from "@/lib/theme/types";
import type { Json } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

const SITE_SETTINGS_ID = "00000000-0000-0000-0000-000000000001";

/** Deep-merge defaults into a partial theme config from DB */
function mergeWithDefaults(partial: Record<string, unknown> | null): ThemeConfig {
  if (!partial) return DEFAULT_THEME;

  return {
    colors: { ...DEFAULT_THEME.colors, ...(partial.colors as Record<string, unknown> ?? {}) } as ThemeConfig["colors"],
    typography: { ...DEFAULT_THEME.typography, ...(partial.typography as Record<string, unknown> ?? {}) } as ThemeConfig["typography"],
    components: { ...DEFAULT_THEME.components, ...(partial.components as Record<string, unknown> ?? {}) } as ThemeConfig["components"],
    layout: { ...DEFAULT_THEME.layout, ...(partial.layout as Record<string, unknown> ?? {}) } as ThemeConfig["layout"],
    sectionVariants: { ...DEFAULT_THEME.sectionVariants, ...(partial.sectionVariants as Record<string, unknown> ?? {}) } as ThemeConfig["sectionVariants"],
  };
}

/** Read published theme config (used by layout for SSR). Returns null if no custom theme. */
export async function getThemeConfig(): Promise<ThemeConfig | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("data")
      .eq("id", SITE_SETTINGS_ID)
      .single();

    if (error || !data) return null;

    const d = data.data as Record<string, unknown>;
    const themeRaw = d.theme as Record<string, unknown> | undefined;
    if (!themeRaw) return null;

    return mergeWithDefaults(themeRaw);
  } catch {
    return null;
  }
}

/** Read draft theme config (admin design editor). Returns null if no draft. */
export async function getDraftTheme(): Promise<ThemeConfig | null> {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) {
    console.error("getDraftTheme auth error:", authError);
    return null;
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (error || !data) return null;

  const d = data.data as Record<string, unknown>;
  const draftRaw = d.draftTheme as Record<string, unknown> | undefined;
  if (!draftRaw) return null;

  return mergeWithDefaults(draftRaw);
}

/** Save theme as draft (does NOT apply to live site) */
export async function saveThemeDraft(
  theme: ThemeConfig
): Promise<{ success: boolean; error?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError ?? "אין הרשאות" };

  const { data: current, error: fetchError } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (fetchError) return { success: false, error: "שגיאה בטעינת ההגדרות" };

  const merged = {
    ...(current.data as Record<string, unknown>),
    draftTheme: theme,
  };

  const { error: updateError } = await supabase
    .from("site_settings")
    .update({ data: merged as unknown as Json })
    .eq("id", SITE_SETTINGS_ID);

  if (updateError) return { success: false, error: "שגיאה בשמירת הטיוטה" };

  await logAction(supabase, userId, "save_draft_theme", "site_settings", SITE_SETTINGS_ID);

  return { success: true };
}

/** Publish theme (applies to live site) and clear draft */
export async function publishTheme(
  theme: ThemeConfig
): Promise<{ success: boolean; error?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError ?? "אין הרשאות" };

  const { data: current, error: fetchError } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (fetchError) return { success: false, error: "שגיאה בטעינת ההגדרות" };

  const currentData = current.data as Record<string, unknown>;
  // Remove draftTheme, set theme
  const { draftTheme: _, ...rest } = currentData;
  const merged = { ...rest, theme };

  const { error: updateError } = await supabase
    .from("site_settings")
    .update({ data: merged as unknown as Json })
    .eq("id", SITE_SETTINGS_ID);

  if (updateError) return { success: false, error: "שגיאה בפרסום הנושא" };

  await logAction(supabase, userId, "publish_theme", "site_settings", SITE_SETTINGS_ID);

  revalidatePath("/", "layout");
  revalidatePath("/admin/design");

  return { success: true };
}

/** Reset to defaults — removes both theme and draftTheme */
export async function resetTheme(): Promise<{ success: boolean; error?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError ?? "אין הרשאות" };

  const { data: current, error: fetchError } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (fetchError) return { success: false, error: "שגיאה בטעינת ההגדרות" };

  const currentData = current.data as Record<string, unknown>;
  const { theme: _t, draftTheme: _d, ...rest } = currentData;

  const { error: updateError } = await supabase
    .from("site_settings")
    .update({ data: rest as unknown as Json })
    .eq("id", SITE_SETTINGS_ID);

  if (updateError) return { success: false, error: "שגיאה באיפוס הנושא" };

  await logAction(supabase, userId, "reset_theme", "site_settings", SITE_SETTINGS_ID);

  revalidatePath("/", "layout");
  revalidatePath("/admin/design");

  return { success: true };
}
