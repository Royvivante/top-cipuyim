import { z } from "zod";

// ── AI Action Types ──

export const AI_ACTION_TYPES = [
  "update_content",
  "add_faq_items",
  "add_section",
  "reorder_sections",
  "toggle_visibility",
  "update_variant",
] as const;

export type AIActionType = (typeof AI_ACTION_TYPES)[number];

export const aiActionSchema = z.object({
  type: z.enum(AI_ACTION_TYPES).default("update_content"),
  label: z.string().default(""),
  explanation: z.string().default(""),
  confidence: z.number().min(0).max(1).default(0.7),
  payload: z.record(z.string(), z.unknown()).default({}),
});

export const aiResponseSchema = z.object({
  message: z.string().default(""),
  actions: z.array(aiActionSchema).default([]),
});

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
  parseError?: boolean;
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
