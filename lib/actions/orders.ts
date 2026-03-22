"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { verifyAdmin, logAction } from "./helpers";
import { validate, checkoutSchema } from "@/lib/validations";
import type { CheckoutInput } from "@/lib/validations";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

type SimpleResult = { success: boolean; error?: string };

interface CartItemInput {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

interface CreateOrderResult {
  success: true;
  orderNumber: string;
  whatsAppUrl: string;
}

interface CreateOrderError {
  success: false;
  error: string;
  outOfStockItems?: string[];
}

function revalidateOrders() {
  revalidatePath("/admin/orders");
}

function revalidateStock() {
  revalidatePath("/products");
  revalidatePath("/", "layout");
}

// ── Public: Create Order ──

export async function createOrder(
  customerInput: CheckoutInput,
  items: CartItemInput[]
): Promise<CreateOrderResult | CreateOrderError> {
  const parsed = validate(checkoutSchema, customerInput);
  if (!parsed.success) return { success: false, error: parsed.error };
  const customer = parsed.data;

  if (items.length === 0) {
    return { success: false, error: "העגלה ריקה" };
  }

  const supabase = await createClient();

  // Validate stock for all items
  const productIds = items.map((i) => i.productId);
  const { data: products, error: fetchError } = await supabase
    .from("products")
    .select("id, name, stock")
    .in("id", productIds);

  if (fetchError || !products) {
    return { success: false, error: "שגיאה בבדיקת מלאי" };
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  const outOfStockItems: string[] = [];

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      outOfStockItems.push(item.name);
      continue;
    }
    if (product.stock < item.quantity) {
      outOfStockItems.push(
        `${product.name} (נותרו ${product.stock} יחידות)`
      );
    }
  }

  if (outOfStockItems.length > 0) {
    return {
      success: false,
      error: "חלק מהפריטים אינם זמינים במלאי",
      outOfStockItems,
    };
  }

  // Generate order number
  const { data: orderNumResult, error: seqError } = await supabase.rpc(
    "generate_order_number"
  );

  if (seqError || !orderNumResult) {
    console.error("generate_order_number error:", seqError);
    return { success: false, error: "שגיאה ביצירת מספר הזמנה" };
  }

  const orderNumber = orderNumResult as string;

  // Calculate totals
  const orderItems = items.map((item) => ({
    productId: item.productId,
    productName: item.name,
    productSku: item.sku,
    price: item.price,
    quantity: item.quantity,
    lineTotal: item.price * item.quantity,
  }));

  const total = orderItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);

  // Insert order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_name: customer.customerName,
      customer_phone: customer.customerPhone,
      customer_notes: customer.customerNotes,
      total,
      item_count: itemCount,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("createOrder insert error:", orderError);
    return { success: false, error: "שגיאה ביצירת ההזמנה" };
  }

  // Insert order items
  const { error: itemsError } = await supabase.from("order_items").insert(
    orderItems.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      product_name: i.productName,
      product_sku: i.productSku,
      price: i.price,
      quantity: i.quantity,
      line_total: i.lineTotal,
    }))
  );

  if (itemsError) {
    console.error("createOrder items error:", itemsError);
  }

  // Decrement stock for each item + log inventory
  for (const item of orderItems) {
    const { error: stockError } = await supabase
      .from("products")
      .update({ stock: (productMap.get(item.productId)!.stock - item.quantity) })
      .eq("id", item.productId)
      .gte("stock", item.quantity);

    if (stockError) {
      console.error("Stock update error for", item.productId, stockError);
    }

    await supabase.from("inventory_logs").insert({
      product_id: item.productId,
      change: -item.quantity,
      reason: "order",
      reference_id: order.id,
    });
  }

  // Build WhatsApp URL
  const whatsAppUrl = buildWhatsAppUrl({
    type: "order",
    orderNumber,
    customerName: customer.customerName,
    customerNotes: customer.customerNotes,
    orderItems: orderItems.map((i) => ({
      name: i.productName,
      quantity: i.quantity,
      lineTotal: i.lineTotal,
    })),
    orderTotal: total,
  });

  revalidateOrders();
  revalidateStock();

  return { success: true, orderNumber, whatsAppUrl };
}

// ── Admin: Update Order Status ──

export async function updateOrderStatus(
  orderId: string,
  newStatus: string
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);

  if (error) {
    console.error("updateOrderStatus error:", error);
    return { success: false, error: error.message };
  }

  await logAction(supabase, userId, "update_status", "orders", orderId, {
    status: newStatus,
  });
  revalidateOrders();
  return { success: true };
}

// ── Admin: Cancel Order (restores stock) ──

export async function cancelOrder(orderId: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Check order exists and is not already cancelled
  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .single();

  if (fetchError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  if (order.status === "cancelled") {
    return { success: false, error: "ההזמנה כבר בוטלה" };
  }

  // Get order items to restore stock
  const { data: orderItems, error: itemsError } = await supabase
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", orderId);

  if (itemsError) {
    console.error("cancelOrder items fetch error:", itemsError);
    return { success: false, error: "שגיאה בטעינת פריטי ההזמנה" };
  }

  // Restore stock for each item
  for (const item of orderItems ?? []) {
    // Get current stock
    const { data: product } = await supabase
      .from("products")
      .select("stock")
      .eq("id", item.product_id)
      .single();

    if (product) {
      await supabase
        .from("products")
        .update({ stock: product.stock + item.quantity })
        .eq("id", item.product_id);
    }

    await supabase.from("inventory_logs").insert({
      product_id: item.product_id,
      change: item.quantity,
      reason: "cancel",
      reference_id: orderId,
    });
  }

  // Update order status
  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId);

  if (updateError) {
    console.error("cancelOrder status update error:", updateError);
    return { success: false, error: updateError.message };
  }

  await logAction(supabase, userId, "cancel", "orders", orderId);
  revalidateOrders();
  revalidateStock();
  return { success: true };
}

// ── Admin: Adjust Stock ──

export async function adjustStock(
  productId: string,
  change: number,
  reason: string
): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  // Get current stock
  const { data: product, error: fetchError } = await supabase
    .from("products")
    .select("stock")
    .eq("id", productId)
    .single();

  if (fetchError || !product) {
    return { success: false, error: "מוצר לא נמצא" };
  }

  const newStock = product.stock + change;
  if (newStock < 0) {
    return { success: false, error: "המלאי לא יכול להיות שלילי" };
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ stock: newStock })
    .eq("id", productId);

  if (updateError) {
    console.error("adjustStock error:", updateError);
    return { success: false, error: updateError.message };
  }

  await supabase.from("inventory_logs").insert({
    product_id: productId,
    change,
    reason: reason || "admin_adjust",
    reference_id: null,
  });

  await logAction(supabase, userId, "adjust_stock", "products", productId, {
    change,
    reason,
    newStock,
  });
  revalidateStock();
  return { success: true };
}
