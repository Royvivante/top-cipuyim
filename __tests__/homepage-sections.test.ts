import { describe, it, expect } from "vitest";
import { homepageDraftSchema } from "@/lib/validations";
import { PAGE_SECTION_TYPES, getDefaultContent } from "@/lib/cms/section-types";

describe("homepageDraftSchema", () => {
  it("accepts a valid draft object", () => {
    const result = homepageDraftSchema.safeParse({ title: "Hello", content: "World" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty object", () => {
    const result = homepageDraftSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("accepts an object with unknown keys", () => {
    const result = homepageDraftSchema.safeParse({ foo: "bar", baz: 123 });
    expect(result.success).toBe(true);
  });
});

describe("PAGE_SECTION_TYPES", () => {
  it("has 8 section types", () => {
    expect(PAGE_SECTION_TYPES).toHaveLength(8);
  });

  it("includes all expected types", () => {
    const expected = ["text", "hero", "image", "cta", "faq", "testimonials", "gallery", "two_columns"];
    for (const type of expected) {
      expect(PAGE_SECTION_TYPES).toContain(type);
    }
  });
});

describe("getDefaultContent", () => {
  it("returns defaults for every section type", () => {
    for (const type of PAGE_SECTION_TYPES) {
      const defaults = getDefaultContent(type);
      expect(defaults).toBeDefined();
      expect(typeof defaults).toBe("object");
    }
  });

  it("text section has required keys", () => {
    const d = getDefaultContent("text");
    expect(d).toHaveProperty("title");
    expect(d).toHaveProperty("content");
    expect(d).toHaveProperty("items");
    expect(d).toHaveProperty("suffix");
  });

  it("hero section has required keys", () => {
    const d = getDefaultContent("hero");
    expect(d).toHaveProperty("heading");
    expect(d).toHaveProperty("subheading");
    expect(d).toHaveProperty("ctaText");
    expect(d).toHaveProperty("ctaHref");
  });

  it("cta section defaults variant to primary", () => {
    const d = getDefaultContent("cta");
    expect(d.variant).toBe("primary");
  });

  it("gallery section defaults columns to 3", () => {
    const d = getDefaultContent("gallery");
    expect(d.columns).toBe(3);
  });

  it("faq section has empty items array", () => {
    const d = getDefaultContent("faq");
    expect(d.items).toEqual([]);
  });

  it("two_columns section has both sides", () => {
    const d = getDefaultContent("two_columns");
    expect(d).toHaveProperty("rightTitle");
    expect(d).toHaveProperty("rightContent");
    expect(d).toHaveProperty("leftTitle");
    expect(d).toHaveProperty("leftContent");
  });
});
