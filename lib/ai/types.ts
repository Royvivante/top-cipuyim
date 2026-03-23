// ── AI Action Types ──

export type AIActionType =
  | "update_content"
  | "add_faq_items"
  | "add_section"
  | "reorder_sections"
  | "toggle_visibility"
  | "update_variant";

export interface AIAction {
  type: AIActionType;
  explanation: string;
  confidence: number; // 0–1
  label: string; // Hebrew display label
  payload: Record<string, unknown>;
}

export interface AIResponse {
  message: string;
  actions: AIAction[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  actions?: AIAction[];
  timestamp: number;
}

export interface SectionContext {
  id: string;
  key: string;
  sectionType: string;
  title: string;
  content: Record<string, unknown>;
  is_published: boolean;
  is_visible: boolean;
  sort_order: number;
  variant: string | null;
}
