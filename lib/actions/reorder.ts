"use server";

import { getSupabase, getImageUrl } from "@/lib/supabase/queries/helpers";

export interface ReorderItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  imageSrc: string;
  imageAlt: string;
  stock: number;
  sku: string;
  quantity: number;
}

export async function getReorderItems(
  orderNumber: string
): Promise<
  { success: true; items: ReorderItem[] } | { success: false; error: string }
> {
  const supabase = await getSupabase();

  // Fetch the order (must be paid)
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, payment_status")
    .eq("order_number", orderNumber)
    .eq("payment_status", "paid")
    .single();

  if (orderError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  // Fetch order items
  const { data: orderItems } = await supabase
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", order.id);

  if (!orderItems || orderItems.length === 0) {
    return { success: false, error: "לא נמצאו פריטים בהזמנה" };
  }

  // Fetch current product data for each item
  const productIds = orderItems.map((i) => i.product_id);
  const { data: products } = await supabase
    .from("products")
    .select(
      "id, name, slug, price, sale_price, stock, sku, product_images(src, alt, sort_order)"
    )
    .eq("is_deleted", false)
    .in("id", productIds);

  if (!products) {
    return { success: false, error: "שגיאה בטעינת מוצרים" };
  }

  const items: ReorderItem[] = [];

  for (const orderItem of orderItems) {
    const product = products.find((p) => p.id === orderItem.product_id);
    if (!product || product.stock <= 0) continue;

    const images = (
      product.product_images as { src: string; alt: string; sort_order: number }[]
    ).sort((a, b) => a.sort_order - b.sort_order);

    items.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      ...(product.sale_price != null
        ? { salePrice: Number(product.sale_price) }
        : {}),
      imageSrc: images[0] ? getImageUrl(images[0].src) : "/placeholder.png",
      imageAlt: images[0]?.alt ?? product.name,
      stock: product.stock,
      sku: product.sku,
      quantity: Math.min(orderItem.quantity, product.stock),
    });
  }

  return { success: true, items };
}
