import { describe, it, expect } from "vitest";
import { calculateDiscount } from "@/lib/utils/order-math";

describe("calculateDiscount", () => {
  describe("percentage discount", () => {
    it("calculates 10% of 200 = 20", () => {
      expect(calculateDiscount("percentage", 10, 200)).toBe(20);
    });

    it("calculates 15% of 99.90 with correct rounding", () => {
      // 99.90 * 15 / 100 = 14.985 → should round to 14.99
      expect(calculateDiscount("percentage", 15, 99.9)).toBe(14.99);
    });

    it("calculates 100% discount", () => {
      expect(calculateDiscount("percentage", 100, 150)).toBe(150);
    });

    it("returns 0 for zero cart total", () => {
      expect(calculateDiscount("percentage", 50, 0)).toBe(0);
    });

    it("handles small percentages", () => {
      expect(calculateDiscount("percentage", 1, 10)).toBe(0.1);
    });
  });

  describe("fixed discount", () => {
    it("returns discount value when less than cart total", () => {
      expect(calculateDiscount("fixed", 30, 200)).toBe(30);
    });

    it("caps discount at cart total when discount exceeds cart", () => {
      expect(calculateDiscount("fixed", 100, 50)).toBe(50);
    });

    it("returns 0 for zero cart total", () => {
      expect(calculateDiscount("fixed", 30, 0)).toBe(0);
    });

    it("returns full cart total when discount equals cart", () => {
      expect(calculateDiscount("fixed", 75, 75)).toBe(75);
    });
  });
});
