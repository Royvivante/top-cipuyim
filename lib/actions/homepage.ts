"use server";

import { revalidatePath } from "next/cache";
import { verifyAdmin, logAction } from "./helpers";
import type { Json } from "@/lib/database.types";

type SimpleResult = { success: boolean; error?: string };

function revalidateHomepage() {
  revalidatePath("/");
  revalidatePath("/admin/homepage");
}

// ── Section type defaults ──

const SECTION_TYPE_TITLES: Record<string, string> = {
  hero: "באנר ראשי",
  vehicle_selector: "בורר רכבים",
  categories: "קטגוריות",
  before_after: "לפני ואחרי",
  featured_products: "מוצרים מובילים",
  testimonials: "ביקורות לקוחות",
  faq: "שאלות נפוצות",
  why_us: "למה אנחנו",
  bottom_cta: "קריאה לפעולה תחתונה",
};

const SECTION_TYPE_DEFAULTS: Record<string, Record<string, unknown>> = {
  hero: {
    headline: "",
    subheadline: "",
    compatibility: "",
    ctaPrimary: { label: "", href: "" },
    ctaSecondary: { label: "" },
    image: { path: "", alt: "" },
  },
  vehicle_selector: {
    heading: "מצא מוצרים לרכב שלך",
    subheading: "בחר יצרן, דגם ושנה — ונמצא את המוצרים שמתאימים בדיוק",
    cta: "הצג מוצרים שמתאימים לרכב שלך",
    placeholders: { make: "יצרן", model: "דגם", year: "שנה" },
  },
  categories: {
    heading: "השירותים שלנו",
    subheading: "פתרונות הגנה ושדרוג לכל סוגי הרכבים",
    badges: {},
  },
  before_after: {
    heading: "",
    subheading: "",
    cta: "",
    pairs: [],
  },
  featured_products: {
    heading: "המוצרים הנמכרים ביותר",
    subheading: "נבחרו על ידי אלפי לקוחות בדיוק כמוך",
    ctaAll: "לכל המוצרים",
  },
  testimonials: {
    heading: "לקוחות שכבר שדרגו — ולא חזרו אחורה",
    subheading: "דירוג ממוצע של 4.9 כוכבים מתוך 5,000+ לקוחות",
  },
  faq: {
    heading: "שאלות נפוצות",
    subheading: "לא מצאתם תשובה? דברו איתנו ונשמח לעזור",
    microCta: { text: "", buttonLabel: "" },
  },
  why_us: {
    heading: "למה TOP ציפויים?",
    subheading: "אלפי לקוחות מרכז הארץ כבר סומכים עלינו",
    items: [],
  },
  bottom_cta: {
    heading: "לא בטוחים מה מתאים לרכב שלכם?",
    subtext: "שלחו הודעה עכשיו — ונחזור אליכם תוך דקות. ללא התחייבות.",
    primaryCta: "שלחו הודעה בוואטסאפ",
    secondaryCta: "או התקשרו",
  },
};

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
    return { success: false, error: "שגיאה בשמירת הטיוטה" };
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
    return { success: false, error: "שגיאה בפרסום הסקשן" };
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
    return { success: false, error: "שגיאה בביטול הטיוטה" };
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
    return { success: false, error: "שגיאה בעדכון נראות הסקשן" };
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
    return { success: false, error: "שגיאה בעדכון סטטוס הפרסום" };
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

// ── Reorder Sections (batch — for drag-and-drop) ──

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
      return { success: false, error: "שגיאה בשינוי סדר הסקשנים" };
    }
  }

  await logAction(supabase, userId, "reorder", "homepage_sections", null, {
    count: items.length,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Add Section ──

export async function addSection(
  sectionType: string,
  options?: {
    templateContent?: Record<string, unknown>;
    variant?: string;
    templateId?: string;
  }
): Promise<SimpleResult & { key?: string }> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const title = SECTION_TYPE_TITLES[sectionType] || sectionType;
  const contentToUse =
    options?.templateContent ?? SECTION_TYPE_DEFAULTS[sectionType] ?? {};
  const newKey = `${sectionType}_${Date.now()}`;

  // Get max sort_order
  const { data: allSections } = await supabase
    .from("homepage_sections")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);

  const maxOrder = allSections?.[0]?.sort_order ?? 0;

  const { error } = await supabase.from("homepage_sections").insert({
    key: newKey,
    section_type: sectionType,
    title,
    content: contentToUse as Json,
    draft_content: null,
    is_published: false,
    is_visible: true,
    sort_order: maxOrder + 1,
    variant: options?.variant ?? null,
  });

  if (error) {
    console.error("addSection error:", error);
    return { success: false, error: "שגיאה בהוספת סקשן" };
  }

  await logAction(supabase, userId, "create", "homepage_sections", null, {
    action: "add_section",
    section_type: sectionType,
    key: newKey,
    template: options?.templateId ?? null,
  });
  revalidateHomepage();
  return { success: true, key: newKey };
}

// ── Delete Section ──

export async function deleteSection(id: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("homepage_sections")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("deleteSection error:", error);
    return { success: false, error: "שגיאה במחיקת הסקשן" };
  }

  await logAction(supabase, userId, "delete", "homepage_sections", id);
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
  const sectionType = section.section_type || section.key;
  const newKey = `${sectionType}_copy_${Date.now()}`;

  const { error } = await supabase.from("homepage_sections").insert({
    key: newKey,
    section_type: sectionType,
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
    return { success: false, error: "שגיאה בשכפול הסקשן" };
  }

  await logAction(supabase, userId, "create", "homepage_sections", null, {
    action: "duplicate",
    source_id: id,
    new_key: newKey,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Update Section Variant ──

export async function updateSectionVariant(
  id: string,
  variant: string | null
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("homepage_sections")
    .update({ variant })
    .eq("id", id);

  if (error) {
    console.error("updateSectionVariant error:", error);
    return { success: false, error: "שגיאה בעדכון וריאנט הסקשן" };
  }

  await logAction(supabase, userId, "update", "homepage_sections", id, {
    field: "variant",
    value: variant,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Bulk Publish Sections ──

export async function bulkPublishSections(
  ids: string[]
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  for (const id of ids) {
    const { data: section, error: fetchError } = await supabase
      .from("homepage_sections")
      .select("draft_content, content")
      .eq("id", id)
      .single();

    if (fetchError || !section) continue;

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
      console.error("bulkPublishSections error:", error);
      return { success: false, error: "שגיאה בפרסום הסקשנים" };
    }
  }

  await logAction(supabase, userId, "publish", "homepage_sections", null, {
    action: "bulk_publish",
    count: ids.length,
  });
  revalidateHomepage();
  return { success: true };
}

// ── Save Section as Custom Template ──

export async function saveAsTemplate(
  sectionId: string,
  label: string
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  if (!label || label.trim().length === 0) {
    return { success: false, error: "שם התבנית לא יכול להיות ריק" };
  }

  const { data: section, error: fetchError } = await supabase
    .from("homepage_sections")
    .select("section_type, content, variant")
    .eq("id", sectionId)
    .single();

  if (fetchError || !section) {
    console.error("saveAsTemplate fetch error:", fetchError);
    return { success: false, error: "סקשן לא נמצא" };
  }

  const { error } = await supabase.from("section_templates").insert({
    section_type: section.section_type,
    label: label.trim(),
    content: section.content,
    variant: section.variant,
    created_by: userId,
  });

  if (error) {
    console.error("saveAsTemplate error:", error);
    return { success: false, error: "שגיאה בשמירת התבנית" };
  }

  await logAction(supabase, userId, "create", "section_templates", null, {
    action: "save_as_template",
    source_section_id: sectionId,
    label: label.trim(),
  });
  revalidateHomepage();
  return { success: true };
}

// ── Delete Custom Template ──

export async function deleteCustomTemplate(
  templateId: string
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("section_templates")
    .delete()
    .eq("id", templateId);

  if (error) {
    console.error("deleteCustomTemplate error:", error);
    return { success: false, error: "שגיאה במחיקת התבנית" };
  }

  await logAction(supabase, userId, "delete", "section_templates", templateId);
  revalidateHomepage();
  return { success: true };
}

// ── Move Section (single up/down — legacy, kept for compatibility) ──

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

  if (err1) return { success: false, error: "שגיאה בשינוי סדר הסקשנים" };

  const { error: err2 } = await supabase
    .from("homepage_sections")
    .update({ sort_order: current.sort_order })
    .eq("id", swap.id);

  if (err2) return { success: false, error: "שגיאה בשינוי סדר הסקשנים" };

  await logAction(supabase, userId, "reorder", "homepage_sections", id, {
    direction,
  });
  revalidateHomepage();
  return { success: true };
}
