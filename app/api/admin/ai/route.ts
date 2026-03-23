import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import type { SectionContext, AIResponse, AIAction } from "@/lib/ai/types";

const anthropic = new Anthropic();

/** Extract JSON from text that may contain markdown fences or surrounding text */
function extractJSON(text: string): string {
  // Try stripping markdown fences first
  let cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

  // If that doesn't start with {, find the first { and last }
  if (!cleaned.startsWith("{")) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      cleaned = cleaned.slice(start, end + 1);
    }
  }

  return cleaned;
}

/** Normalize AI actions so payload always has the right structure */
function normalizeAction(raw: Record<string, unknown>): AIAction {
  const type = (raw.type ?? raw.action ?? "update_content") as AIAction["type"];
  const label = (raw.label ?? raw.description ?? "") as string;
  const explanation = (raw.explanation ?? "") as string;
  const confidence = typeof raw.confidence === "number" ? raw.confidence : 0.7;

  let payload = (raw.payload ?? {}) as Record<string, unknown>;

  // Normalize: sectionId might be at top level instead of in payload
  if (raw.sectionId && !payload.sectionId) {
    payload = { ...payload, sectionId: raw.sectionId };
  }

  // For update_content: "content" -> "updates" if needed
  if (type === "update_content" && payload.content && !payload.updates) {
    payload = { ...payload, updates: payload.content };
  }

  // For add_faq_items: ensure items is in payload
  if ((type === "add_faq_items" || (raw.action === "generate_faq")) && raw.data) {
    const data = raw.data as Record<string, unknown>;
    if (data.items) payload = { ...payload, items: data.items };
  }

  return { type, label, explanation, confidence, payload };
}

export async function POST(req: Request) {
  // Verify admin
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.app_metadata?.role !== "admin") {
    return NextResponse.json({ error: "אין הרשאות" }, { status: 401 });
  }

  const { message, sections } = (await req.json()) as {
    message: string;
    sections: SectionContext[];
  };

  if (!message?.trim()) {
    return NextResponse.json({ error: "הודעה ריקה" }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "מפתח API של Anthropic לא מוגדר" },
      { status: 500 }
    );
  }

  try {
    const systemPrompt = buildSystemPrompt(sections);

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: "user", content: message }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    // Parse the JSON response
    let parsed: AIResponse;
    try {
      const cleaned = extractJSON(text);
      const raw = JSON.parse(cleaned) as Record<string, unknown>;

      parsed = {
        message: (raw.message ?? "") as string,
        actions: Array.isArray(raw.actions)
          ? (raw.actions as Record<string, unknown>[]).map(normalizeAction)
          : [],
      };
    } catch {
      // If parsing fails, return the raw text as a message with no actions
      parsed = { message: text, actions: [] };
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("AI API error:", error);
    return NextResponse.json(
      { error: "שגיאה בשרת AI" },
      { status: 500 }
    );
  }
}
