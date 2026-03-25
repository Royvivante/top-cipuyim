// ── Pure calculation functions (no "use server" — importable from tests + actions) ──

export interface OrderItem {
  productId: string;
  productName: string;
  productSku: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export function calculateDiscount(
  discountType: "percentage" | "fixed",
  discountValue: number,
  cartTotal: number
): number {
  if (discountType === "percentage") {
    return Math.round((cartTotal * discountValue) / 100 * 100) / 100;
  }
  return Math.min(discountValue, cartTotal);
}

export function calculateOrderTotals(
  products: { id: string; name: string; sku: string; price: number; sale_price: number | null }[],
  items: { productId: string; quantity: number }[],
  discountAmount?: number
): { orderItems: OrderItem[]; subtotal: number; itemCount: number; validDiscount: number; total: number } {
  const productMap = new Map(products.map((p) => [p.id, p]));

  const orderItems = items.map((item) => {
    const product = productMap.get(item.productId)!;
    const unitPrice = product.sale_price ?? product.price;
    return {
      productId: item.productId,
      productName: product.name,
      productSku: product.sku,
      price: unitPrice,
      quantity: item.quantity,
      lineTotal: unitPrice * item.quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);
  const validDiscount = discountAmount && discountAmount > 0 ? Math.min(discountAmount, subtotal) : 0;
  const total = subtotal - validDiscount;

  return { orderItems, subtotal, itemCount, validDiscount, total };
}
