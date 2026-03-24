import { describe, it, expect } from "vitest";
import { checkoutSchema, orderStatusSchema, paymentStatusSchema } from "@/lib/validations";
import { calculateOrderTotals } from "@/lib/utils/order-math";

describe("checkoutSchema", () => {
  it("accepts valid input", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "050-1234567",
      customerNotes: "",
      customerEmail: "test@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("accepts input without email", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "050-1234567",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short name", () => {
    const result = checkoutSchema.safeParse({
      customerName: "א",
      customerPhone: "050-1234567",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid phone format", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "12345",
    });
    expect(result.success).toBe(false);
  });

  it("accepts phone without dash", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "0501234567",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "050-1234567",
      customerEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("allows empty string email", () => {
    const result = checkoutSchema.safeParse({
      customerName: "ישראל ישראלי",
      customerPhone: "050-1234567",
      customerEmail: "",
    });
    expect(result.success).toBe(true);
  });
});

describe("calculateOrderTotals", () => {
  const products = [
    { id: "p1", name: "Product A", sku: "SKU-A", price: 100, sale_price: null },
    { id: "p2", name: "Product B", sku: "SKU-B", price: 200, sale_price: 150 },
  ];

  it("calculates subtotal using sale_price when available", () => {
    const result = calculateOrderTotals(products, [
      { productId: "p1", quantity: 1 },
      { productId: "p2", quantity: 2 },
    ]);

    expect(result.orderItems[0].price).toBe(100); // no sale_price → use price
    expect(result.orderItems[1].price).toBe(150); // sale_price used
    expect(result.subtotal).toBe(100 + 150 * 2); // 400
    expect(result.itemCount).toBe(3);
    expect(result.total).toBe(400);
  });

  it("applies discount capped at subtotal", () => {
    const result = calculateOrderTotals(
      products,
      [{ productId: "p1", quantity: 1 }],
      500 // discount > subtotal
    );

    expect(result.subtotal).toBe(100);
    expect(result.validDiscount).toBe(100); // capped at subtotal
    expect(result.total).toBe(0);
  });

  it("handles zero discount", () => {
    const result = calculateOrderTotals(
      products,
      [{ productId: "p1", quantity: 2 }],
      0
    );

    expect(result.validDiscount).toBe(0);
    expect(result.total).toBe(200);
  });

  it("handles undefined discount", () => {
    const result = calculateOrderTotals(
      products,
      [{ productId: "p1", quantity: 1 }]
    );

    expect(result.validDiscount).toBe(0);
    expect(result.total).toBe(100);
  });

  it("calculates line totals correctly", () => {
    const result = calculateOrderTotals(products, [
      { productId: "p2", quantity: 3 },
    ]);

    expect(result.orderItems[0].lineTotal).toBe(450); // 150 * 3
    expect(result.subtotal).toBe(450);
  });
});

describe("orderStatusSchema", () => {
  it("accepts all valid statuses", () => {
    for (const status of ["new", "confirmed", "processing", "shipped", "delivered", "cancelled"]) {
      expect(orderStatusSchema.safeParse(status).success).toBe(true);
    }
  });

  it("rejects invalid status", () => {
    expect(orderStatusSchema.safeParse("unknown").success).toBe(false);
  });
});

describe("paymentStatusSchema", () => {
  it("accepts all valid payment statuses", () => {
    for (const status of ["none", "pending", "authorized", "paid", "failed", "refunded", "cancelled"]) {
      expect(paymentStatusSchema.safeParse(status).success).toBe(true);
    }
  });

  it("rejects invalid payment status", () => {
    expect(paymentStatusSchema.safeParse("completed").success).toBe(false);
  });
});
