import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import type { SectionContext, AIResponse } from "@/lib/ai/types";

const anthropic = new Anthropic();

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
      // Strip any accidental markdown fences
      const cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      parsed = JSON.parse(cleaned);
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
