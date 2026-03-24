import { describe, it, expect } from "vitest";
import { extractJSON, normalizeAction } from "@/app/api/admin/ai/route";
import { aiActionSchema, aiResponseSchema } from "@/lib/ai/types";

describe("extractJSON", () => {
  it("extracts JSON from clean input", () => {
    const input = '{"message": "hello", "actions": []}';
    expect(extractJSON(input)).toBe(input);
  });

  it("extracts JSON from markdown fences", () => {
    const input = '```json\n{"message": "hello"}\n```';
    const result = extractJSON(input);
    expect(result).not.toBeNull();
    expect(JSON.parse(result!)).toEqual({ message: "hello" });
  });

  it("extracts JSON with surrounding text", () => {
    const input = 'Here is my response: {"message": "test"} hope that helps!';
    const result = extractJSON(input);
    expect(result).not.toBeNull();
    expect(JSON.parse(result!)).toEqual({ message: "test" });
  });

  it("handles array JSON", () => {
    const input = 'The result is [1, 2, 3] as expected';
    const result = extractJSON(input);
    expect(result).not.toBeNull();
    expect(JSON.parse(result!)).toEqual([1, 2, 3]);
  });

  it("returns null when text starts with JSON-like char but is not valid JSON", () => {
    const input = '{"a": 1} and [1,2]';
    // Starts with { but full text isn't valid JSON
    expect(extractJSON(input)).toBeNull();
  });

  it("returns null for non-JSON text", () => {
    expect(extractJSON("just some plain text")).toBeNull();
  });

  it("returns null for malformed JSON", () => {
    expect(extractJSON("{broken: json}")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(extractJSON("")).toBeNull();
  });
});

describe("normalizeAction", () => {
  it("normalizes a complete action", () => {
    const action = normalizeAction({
      type: "update_content",
      label: "Update",
      explanation: "Updating content",
      confidence: 0.9,
      payload: { sectionId: "hero", updates: { heading: "New" } },
    });

    expect(action.type).toBe("update_content");
    expect(action.confidence).toBe(0.9);
    expect(action.payload.sectionId).toBe("hero");
  });

  it("defaults missing type to update_content", () => {
    const action = normalizeAction({});
    expect(action.type).toBe("update_content");
  });

  it("uses action field as fallback for type", () => {
    const action = normalizeAction({ action: "add_section" });
    expect(action.type).toBe("add_section");
  });

  it("defaults confidence to 0.7 when missing", () => {
    const action = normalizeAction({});
    expect(action.confidence).toBe(0.7);
  });

  it("moves top-level sectionId into payload", () => {
    const action = normalizeAction({
      type: "update_content",
      sectionId: "hero",
      payload: {},
    });
    expect(action.payload.sectionId).toBe("hero");
  });

  it("converts content to updates for update_content", () => {
    const action = normalizeAction({
      type: "update_content",
      payload: { content: { heading: "New" } },
    });
    expect(action.payload.updates).toEqual({ heading: "New" });
  });

  it("extracts FAQ items from data field", () => {
    const action = normalizeAction({
      type: "add_faq_items",
      data: { items: [{ question: "Q?", answer: "A" }] },
    });
    expect(action.payload.items).toEqual([{ question: "Q?", answer: "A" }]);
  });

  it("uses description as label fallback", () => {
    const action = normalizeAction({ description: "My label" });
    expect(action.label).toBe("My label");
  });
});

describe("aiActionSchema", () => {
  it("validates a complete action", () => {
    const result = aiActionSchema.safeParse({
      type: "update_content",
      label: "Update heading",
      explanation: "Changing the heading",
      confidence: 0.9,
      payload: { sectionId: "hero" },
    });
    expect(result.success).toBe(true);
  });

  it("applies defaults for missing fields", () => {
    const result = aiActionSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe("update_content");
      expect(result.data.confidence).toBe(0.7);
      expect(result.data.label).toBe("");
      expect(result.data.explanation).toBe("");
    }
  });

  it("rejects invalid action type", () => {
    const result = aiActionSchema.safeParse({ type: "invalid_type" });
    expect(result.success).toBe(false);
  });

  it("rejects confidence out of range", () => {
    expect(aiActionSchema.safeParse({ confidence: 1.5 }).success).toBe(false);
    expect(aiActionSchema.safeParse({ confidence: -0.1 }).success).toBe(false);
  });
});

describe("aiResponseSchema", () => {
  it("validates a complete response", () => {
    const result = aiResponseSchema.safeParse({
      message: "Done!",
      actions: [
        {
          type: "update_content",
          label: "test",
          explanation: "test",
          confidence: 0.8,
          payload: {},
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("applies defaults for empty object", () => {
    const result = aiResponseSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.message).toBe("");
      expect(result.data.actions).toEqual([]);
    }
  });

  it("validates with missing actions array", () => {
    const result = aiResponseSchema.safeParse({ message: "Hello" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.actions).toEqual([]);
    }
  });

  it("rejects actions with invalid types", () => {
    const result = aiResponseSchema.safeParse({
      message: "test",
      actions: [{ type: "nonexistent" }],
    });
    expect(result.success).toBe(false);
  });
});
