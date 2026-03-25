import { describe, it, expect } from "vitest";
import { galleryItemSchema, SERVICE_TYPES } from "@/lib/validations";

describe("galleryItemSchema", () => {
  describe("single type", () => {
    it("accepts valid single item with imagePath", () => {
      const result = galleryItemSchema.safeParse({
        type: "single",
        imagePath: "/images/test.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(true);
    });

    it("rejects single item without imagePath", () => {
      const result = galleryItemSchema.safeParse({
        type: "single",
        imagePath: "",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("before_after type", () => {
    it("accepts valid before/after item", () => {
      const result = galleryItemSchema.safeParse({
        type: "before_after",
        beforeImagePath: "/images/before.jpg",
        afterImagePath: "/images/after.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(true);
    });

    it("rejects before_after without beforeImagePath", () => {
      const result = galleryItemSchema.safeParse({
        type: "before_after",
        beforeImagePath: "",
        afterImagePath: "/images/after.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(false);
    });

    it("rejects before_after without afterImagePath", () => {
      const result = galleryItemSchema.safeParse({
        type: "before_after",
        beforeImagePath: "/images/before.jpg",
        afterImagePath: "",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("defaults", () => {
    it("applies default labels for before/after", () => {
      const result = galleryItemSchema.safeParse({
        type: "before_after",
        beforeImagePath: "/images/before.jpg",
        afterImagePath: "/images/after.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.beforeLabel).toBe("לפני");
        expect(result.data.afterLabel).toBe("אחרי");
      }
    });

    it("defaults serviceType to general", () => {
      const result = galleryItemSchema.safeParse({
        type: "single",
        imagePath: "/images/test.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.serviceType).toBe("general");
      }
    });

    it("defaults isFeatured and isPinned to false", () => {
      const result = galleryItemSchema.safeParse({
        type: "single",
        imagePath: "/images/test.jpg",
        sortOrder: 0,
        isVisible: true,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.isFeatured).toBe(false);
        expect(result.data.isPinned).toBe(false);
      }
    });
  });

  describe("serviceType enum", () => {
    it("accepts all valid service types", () => {
      for (const serviceType of SERVICE_TYPES) {
        const result = galleryItemSchema.safeParse({
          type: "single",
          imagePath: "/images/test.jpg",
          sortOrder: 0,
          isVisible: true,
          serviceType,
        });
        expect(result.success).toBe(true);
      }
    });

    it("rejects invalid service type", () => {
      const result = galleryItemSchema.safeParse({
        type: "single",
        imagePath: "/images/test.jpg",
        sortOrder: 0,
        isVisible: true,
        serviceType: "invalid_type",
      });
      expect(result.success).toBe(false);
    });
  });
});
