import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import type { SectionContext, AIResponse, AIAction } from "@/lib/ai/types";
import { aiResponseSchema } from "@/lib/ai/types";
import { aiRateLimit } from "@/lib/rate-limit";

const anthropic = new Anthropic();

/** Extract JSON from text that may contain markdown fences or surrounding text.
 *  Returns null if no valid JSON can be extracted. */
export function extractJSON(text: string): string | null {
  // Try stripping markdown fences first
  let cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

  // Try to find a JSON object
  if (!cleaned.startsWith("{") && !cleaned.startsWith("[")) {
    // Try object first
    const objStart = cleaned.indexOf("{");
    const objEnd = cleaned.lastIndexOf("}");
    // Try array
    const arrStart = cleaned.indexOf("[");
    const arrEnd = cleaned.lastIndexOf("]");

    const hasObj = objStart !== -1 && objEnd !== -1 && objEnd > objStart;
    const hasArr = arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart;

    if (hasObj && (!hasArr || objStart <= arrStart)) {
      cleaned = cleaned.slice(objStart, objEnd + 1);
    } else if (hasArr) {
      cleaned = cleaned.slice(arrStart, arrEnd + 1);
    } else {
      return null;
    }
  }

  // Validate it's actually parseable
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    return null;
  }
}

/** Normalize AI actions so payload always has the right structure */
export function normalizeAction(raw: Record<string, unknown>): AIAction {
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

  // Rate limit: 10 requests per minute per user
  const rl = aiRateLimit.check(user.id);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "יותר מדי בקשות. נסה שוב בעוד דקה." },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } }
    );
  }

  const { message, sections } = (await req.json()) as {
    message: string;
    sections: SectionContext[];
  };

  if (!message?.trim()) {
    return NextResponse.json({ error: "הודעה ריקה" }, { status: 400 });
  }

  // Limit message length to prevent abuse
  if (message.length > 10000) {
    return NextResponse.json({ error: "ההודעה ארוכה מדי (מקסימום 10,000 תווים)" }, { status: 400 });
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
    const jsonStr = extractJSON(text);

    if (jsonStr) {
      try {
        const raw = JSON.parse(jsonStr) as Record<string, unknown>;

        // Pre-normalize actions before Zod validation
        if (Array.isArray(raw.actions)) {
          raw.actions = (raw.actions as Record<string, unknown>[]).map(normalizeAction);
        }

        const result = aiResponseSchema.safeParse(raw);
        if (result.success) {
          parsed = result.data as AIResponse;
        } else {
          parsed = { message: text, actions: [], parseError: true };
        }
      } catch {
        parsed = { message: text, actions: [], parseError: true };
      }
    } else {
      // No JSON found — return raw text with parse error flag
      parsed = { message: text, actions: [], parseError: true };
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
