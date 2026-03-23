import type { AIAction } from "./types";
import {
  saveSectionDraft,
  toggleSectionVisibility,
  addSection,
  reorderSections,
  updateSectionVariant,
} from "@/lib/actions/homepage";
import { addFaqItems } from "@/lib/actions/faqs";

export interface ExecutionResult {
  success: boolean;
  message: string;
}

export async function executeAction(action: AIAction): Promise<ExecutionResult> {
  try {
    switch (action.type) {
      case "update_content": {
        const p = action.payload as Record<string, unknown>;
        const sectionId = (p.sectionId ?? p.section_id) as string;
        const updates = (p.updates ?? p.content ?? {}) as Record<string, unknown>;
        const result = await saveSectionDraft(sectionId, updates);
        return result.success
          ? { success: true, message: "התוכן עודכן בהצלחה (טיוטה)" }
          : { success: false, message: result.error ?? "שגיאה בעדכון" };
      }

      case "add_faq_items": {
        const { items } = action.payload as {
          sectionId: string;
          items: { question: string; answer: string }[];
        };
        const result = await addFaqItems(items);
        return result.success
          ? { success: true, message: `נוספו ${result.count} שאלות בהצלחה` }
          : { success: false, message: result.error ?? "שגיאה בהוספת שאלות" };
      }

      case "add_section": {
        const { sectionType, content } = action.payload as {
          sectionType: string;
          content?: Record<string, unknown>;
        };
        const result = await addSection(
          sectionType,
          content ? { templateContent: content } : undefined
        );
        return result.success
          ? { success: true, message: "סקשן חדש נוסף בהצלחה" }
          : { success: false, message: result.error ?? "שגיאה בהוספת סקשן" };
      }

      case "reorder_sections": {
        const { order } = action.payload as { order: string[] };
        const items = order.map((id, i) => ({ id, sortOrder: i }));
        const result = await reorderSections(items);
        return result.success
          ? { success: true, message: "סדר הסקשנים עודכן" }
          : { success: false, message: result.error ?? "שגיאה בשינוי סדר" };
      }

      case "toggle_visibility": {
        const { sectionId, visible } = action.payload as {
          sectionId: string;
          visible: boolean;
        };
        const result = await toggleSectionVisibility(sectionId, visible);
        return result.success
          ? { success: true, message: visible ? "הסקשן מוצג" : "הסקשן הוסתר" }
          : { success: false, message: result.error ?? "שגיאה" };
      }

      case "update_variant": {
        const { sectionId, variant } = action.payload as {
          sectionId: string;
          variant: string;
        };
        const result = await updateSectionVariant(sectionId, variant);
        return result.success
          ? { success: true, message: `וריאנט עודכן ל-${variant}` }
          : { success: false, message: result.error ?? "שגיאה בעדכון וריאנט" };
      }

      default:
        return { success: false, message: "פעולה לא מוכרת" };
    }
  } catch (error) {
    console.error("Action execution error:", error);
    return { success: false, message: "שגיאה בביצוע הפעולה" };
  }
}
