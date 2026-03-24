"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { verifyAdmin, logAction } from "./helpers";
import { validate, checkoutSchema } from "@/lib/validations";
import type { CheckoutInput } from "@/lib/validations";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getPaymentProvider } from "@/lib/payments";
import { reserveStock, releaseReservations } from "@/lib/payments/stock-reservation";
import { sendEmail } from "@/lib/email/send";
import { orderStatusUpdateEmail, getStatusLabelHe } from "@/lib/email/templates";

type SimpleResult = { success: boolean; error?: string };

interface CartItemInput {
  productId: string;
  quantity: number;
}

interface CreateOrderResult {
  success: true;
  orderNumber: string;
  redirectUrl: string;
}

interface CreateOrderError {
  success: false;
  error: string;
  outOfStockItems?: string[];
}

// ── Pure order total calculation (extracted for testability) ──

export interface OrderItem {
  productId: string;
  productName: string;
  productSku: string;
  price: number;
  quantity: number;
  lineTotal: number;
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
  items: CartItemInput[],
  couponCode?: string,
  discountAmount?: number,
  utmSource?: string,
  utmMedium?: string,
  utmCampaign?: string
): Promise<CreateOrderResult | CreateOrderError> {
  const parsed = validate(checkoutSchema, customerInput);
  if (!parsed.success) return { success: false, error: parsed.error };
  const customer = parsed.data;

  if (items.length === 0) {
    return { success: false, error: "העגלה ריקה" };
  }

  const supabase = await createClient();

  // Fetch product data server-side (never trust client prices)
  const productIds = items.map((i) => i.productId);
  const { data: products, error: fetchError } = await supabase
    .from("products")
    .select("id, name, sku, price, sale_price, stock")
    .in("id", productIds);

  if (fetchError || !products) {
    return { success: false, error: "שגיאה בבדיקת מלאי" };
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  // Validate all products exist
  const missingItems: string[] = [];
  for (const item of items) {
    if (!productMap.has(item.productId)) {
      missingItems.push(item.productId);
    }
  }
  if (missingItems.length > 0) {
    return { success: false, error: "חלק מהמוצרים לא נמצאו" };
  }

  // Server-side price calculation
  const { orderItems, subtotal, itemCount, validDiscount, total } = calculateOrderTotals(
    products,
    items,
    discountAmount
  );

  // Generate order number
  const { data: orderNumResult, error: seqError } = await supabase.rpc(
    "generate_order_number"
  );

  if (seqError || !orderNumResult) {
    console.error("generate_order_number error:", seqError);
    return { success: false, error: "שגיאה ביצירת מספר הזמנה" };
  }

  const orderNumber = orderNumResult as string;

  // Insert order with pending payment status
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_name: customer.customerName,
      customer_phone: customer.customerPhone,
      customer_notes: customer.customerNotes,
      customer_email: customer.customerEmail || null,
      total,
      item_count: itemCount,
      payment_status: "pending",
      server_total: subtotal,
      coupon_code: couponCode || null,
      discount_amount: validDiscount,
      utm_source: utmSource || null,
      utm_medium: utmMedium || null,
      utm_campaign: utmCampaign || null,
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

  // Reserve stock (instead of immediate decrement)
  const reserveResult = await reserveStock(
    supabase,
    order.id,
    items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
  );

  if (!reserveResult.success) {
    // Clean up: delete the order we just created
    await supabase.from("order_items").delete().eq("order_id", order.id);
    await supabase.from("orders").delete().eq("id", order.id);
    return {
      success: false,
      error: "חלק מהפריטים אינם זמינים במלאי",
      outOfStockItems: reserveResult.outOfStockItems,
    };
  }

  // Create payment session
  const provider = getPaymentProvider();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  let paymentSession;
  try {
    paymentSession = await provider.createSession({
      orderId: order.id,
      orderNumber,
      amount: total,
      currency: "ILS",
      customerName: customer.customerName,
      customerPhone: customer.customerPhone,
      items: orderItems.map((i) => ({
        name: i.productName,
        sku: i.productSku,
        quantity: i.quantity,
        unitPrice: i.price,
        lineTotal: i.lineTotal,
      })),
      successUrl: `${baseUrl}/order-success?order=${encodeURIComponent(orderNumber)}`,
      failureUrl: `${baseUrl}/order-failed?order=${encodeURIComponent(orderNumber)}`,
      cancelUrl: `${baseUrl}/checkout`,
      metadata: { orderNumber },
    });
  } catch (err) {
    console.error("Payment session creation error:", err);
    // Release reservations on payment session failure
    await releaseReservations(supabase, order.id);
    return { success: false, error: "שגיאה ביצירת עמוד תשלום" };
  }

  // Store payment session on order
  await supabase
    .from("orders")
    .update({
      payment_session_id: paymentSession.sessionId,
      payment_provider: provider.name,
      payment_amount: total,
    })
    .eq("id", order.id);

  // Increment coupon usage if applied
  if (couponCode) {
    await supabase.rpc("increment_coupon_usage", {
      coupon_code_input: couponCode,
    });
  }

  revalidateOrders();

  return { success: true, orderNumber, redirectUrl: paymentSession.redirectUrl };
}

// ── Public: Retry Payment ──

export async function retryPayment(
  orderNumber: string
): Promise<{ success: true; redirectUrl: string } | { success: false; error: string }> {
  const supabase = await createClient();

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_phone, total, payment_status")
    .eq("order_number", orderNumber)
    .single();

  if (fetchError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  // Only allow retry for failed or pending
  if (!["pending", "failed"].includes(order.payment_status)) {
    return { success: false, error: "לא ניתן לנסות שוב — סטטוס תשלום: " + order.payment_status };
  }

  // Release old reservations and re-reserve
  await releaseReservations(supabase, order.id);

  // Get order items
  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", order.id);

  if (!items || items.length === 0) {
    return { success: false, error: "לא נמצאו פריטים להזמנה" };
  }

  // Re-reserve stock
  const reserveResult = await reserveStock(
    supabase,
    order.id,
    items.map((i) => ({ productId: i.product_id, quantity: i.quantity }))
  );

  if (!reserveResult.success) {
    return { success: false, error: "חלק מהפריטים אינם זמינים במלאי" };
  }

  // Create new payment session
  const provider = getPaymentProvider();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("product_name, product_sku, quantity, price, line_total")
    .eq("order_id", order.id);

  const paymentSession = await provider.createSession({
    orderId: order.id,
    orderNumber: order.order_number,
    amount: order.total,
    currency: "ILS",
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    items: (orderItems ?? []).map((i) => ({
      name: i.product_name,
      sku: i.product_sku,
      quantity: i.quantity,
      unitPrice: i.price,
      lineTotal: i.line_total,
    })),
    successUrl: `${baseUrl}/order-success?order=${encodeURIComponent(order.order_number)}`,
    failureUrl: `${baseUrl}/order-failed?order=${encodeURIComponent(order.order_number)}`,
    cancelUrl: `${baseUrl}/checkout`,
    metadata: { orderNumber: order.order_number },
  });

  // Update order with new payment session
  await supabase
    .from("orders")
    .update({
      payment_session_id: paymentSession.sessionId,
      payment_provider: provider.name,
      payment_status: "pending",
    })
    .eq("id", order.id);

  return { success: true, redirectUrl: paymentSession.redirectUrl };
}

// ── Public: Get Order Payment Status (for polling) ──

export async function getOrderPaymentStatus(
  orderNumber: string
): Promise<{
  paymentStatus: string;
  orderStatus: string;
  total?: number;
  itemCount?: number;
  customerName?: string;
  whatsAppUrl?: string;
  orderItems?: { name: string; quantity: number; price: number; lineTotal: number }[];
  statusLogs?: { status: string; note: string | null; createdAt: string | null }[];
}> {
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_phone, customer_notes, status, payment_status, total, item_count")
    .eq("order_number", orderNumber)
    .single();

  if (!order) {
    return { paymentStatus: "none", orderStatus: "unknown" };
  }

  // Always fetch order items and status logs
  const { data: items } = await supabase
    .from("order_items")
    .select("product_name, quantity, price, line_total")
    .eq("order_id", order.id);

  const { data: logs } = await supabase
    .from("order_status_logs")
    .select("status, note, created_at")
    .eq("order_id", order.id)
    .order("created_at", { ascending: true });

  // Build WhatsApp URL for post-payment communication
  let whatsAppUrl: string | undefined;
  if (order.payment_status === "paid") {
    whatsAppUrl = buildWhatsAppUrl({
      type: "order",
      orderNumber: order.order_number,
      customerName: order.customer_name,
      customerNotes: order.customer_notes ?? undefined,
      orderItems: (items ?? []).map((i) => ({
        name: i.product_name,
        quantity: i.quantity,
        lineTotal: i.line_total,
      })),
      orderTotal: order.total,
    });
  }

  return {
    paymentStatus: order.payment_status,
    orderStatus: order.status,
    total: order.total,
    itemCount: order.item_count,
    customerName: order.customer_name,
    whatsAppUrl,
    orderItems: (items ?? []).map((i) => ({
      name: i.product_name,
      quantity: i.quantity,
      price: i.price,
      lineTotal: i.line_total,
    })),
    statusLogs: (logs ?? []).map((l) => ({
      status: l.status,
      note: l.note,
      createdAt: l.created_at,
    })),
  };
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

  // Status log
  await supabase.from("order_status_logs").insert({
    order_id: orderId,
    status: newStatus,
    note: `סטטוס עודכן ל: ${getStatusLabelHe(newStatus)}`,
  });

  // Email notification to customer (if email exists)
  const { data: orderForEmail } = await supabase
    .from("orders")
    .select("order_number, customer_name, customer_email")
    .eq("id", orderId)
    .single();

  if (orderForEmail?.customer_email) {
    const emailData = orderStatusUpdateEmail({
      orderNumber: orderForEmail.order_number,
      customerName: orderForEmail.customer_name,
      newStatus,
    });
    sendEmail({ to: orderForEmail.customer_email, ...emailData });
  }

  await logAction(supabase, userId, "update_status", "orders", orderId, {
    status: newStatus,
  });
  revalidateOrders();
  return { success: true };
}

// ── Admin: Cancel Order (releases reservations + restores confirmed stock) ──

export async function cancelOrder(orderId: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, status, payment_status")
    .eq("id", orderId)
    .single();

  if (fetchError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  if (order.status === "cancelled") {
    return { success: false, error: "ההזמנה כבר בוטלה" };
  }

  // Release any active reservations
  await releaseReservations(supabase, orderId);

  // If payment was confirmed, restore the actual stock
  if (order.payment_status === "paid") {
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("product_id, quantity")
      .eq("order_id", orderId);

    for (const item of orderItems ?? []) {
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
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "cancelled", payment_status: "cancelled" })
    .eq("id", orderId);

  if (updateError) {
    console.error("cancelOrder status update error:", updateError);
    return { success: false, error: updateError.message };
  }

  // Status log
  await supabase.from("order_status_logs").insert({
    order_id: orderId,
    status: "cancelled",
    note: "ביטול הזמנה",
  });

  await logAction(supabase, userId, "cancel", "orders", orderId);
  revalidateOrders();
  revalidateStock();
  return { success: true };
}

// ── Admin: Capture Authorized Payment ──

export async function captureOrderPayment(orderId: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, payment_status, stripe_payment_intent_id, payment_provider")
    .eq("id", orderId)
    .single();

  if (fetchError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  if (order.payment_status !== "authorized") {
    return { success: false, error: "ההזמנה אינה במצב ממתין לחיוב" };
  }

  if (!order.stripe_payment_intent_id) {
    return { success: false, error: "לא נמצא מזהה תשלום" };
  }

  const provider = getPaymentProvider();
  if (!provider.capturePayment) {
    return { success: false, error: "ספק התשלום אינו תומך בחיוב ידני" };
  }

  const captureResult = await provider.capturePayment(order.stripe_payment_intent_id);
  if (!captureResult.success) {
    return { success: false, error: captureResult.error ?? "שגיאה בחיוב" };
  }

  // Confirm reservations + update status
  const { confirmReservations } = await import("@/lib/payments/stock-reservation");
  await confirmReservations(supabase, orderId);

  await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      paid_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  await supabase.from("order_status_logs").insert({
    order_id: orderId,
    status: "paid",
    note: "חיוב ידני בוצע בהצלחה",
  });

  // Send confirmation email
  const { data: orderForEmail } = await supabase
    .from("orders")
    .select("order_number, customer_name, customer_email, total")
    .eq("id", orderId)
    .single();

  if (orderForEmail?.customer_email) {
    const { data: emailItems } = await supabase
      .from("order_items")
      .select("product_name, quantity, price, line_total")
      .eq("order_id", orderId);

    if (emailItems) {
      const { orderConfirmationEmail } = await import("@/lib/email/templates");
      const confirmation = orderConfirmationEmail({
        orderNumber: orderForEmail.order_number,
        customerName: orderForEmail.customer_name,
        items: emailItems.map((i) => ({
          name: i.product_name,
          quantity: i.quantity,
          price: i.price,
          lineTotal: i.line_total,
        })),
        total: orderForEmail.total,
      });
      sendEmail({ to: orderForEmail.customer_email, ...confirmation });
    }
  }

  await logAction(supabase, userId, "capture_payment", "orders", orderId);
  revalidateOrders();
  return { success: true };
}

// ── Admin: Cancel Authorized Payment ──

export async function cancelOrderAuthorization(orderId: string): Promise<SimpleResult> {
  const { supabase, userId, error: authError } = await verifyAdmin();
  if (!supabase) return { success: false, error: authError };

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, payment_status, stripe_payment_intent_id")
    .eq("id", orderId)
    .single();

  if (fetchError || !order) {
    return { success: false, error: "הזמנה לא נמצאה" };
  }

  if (order.payment_status !== "authorized") {
    return { success: false, error: "ההזמנה אינה במצב מורשה" };
  }

  if (order.stripe_payment_intent_id) {
    const provider = getPaymentProvider();
    if (provider.cancelPayment) {
      const cancelResult = await provider.cancelPayment(order.stripe_payment_intent_id);
      if (!cancelResult.success) {
        return { success: false, error: cancelResult.error ?? "שגיאה בביטול ההרשאה" };
      }
    }
  }

  // Release reservations + restore stock
  await releaseReservations(supabase, orderId);

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", orderId);

  for (const item of orderItems ?? []) {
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
      reason: "auth_cancelled",
      reference_id: orderId,
    });
  }

  await supabase
    .from("orders")
    .update({ status: "cancelled", payment_status: "cancelled" })
    .eq("id", orderId);

  await supabase.from("order_status_logs").insert({
    order_id: orderId,
    status: "cancelled",
    note: "הרשאת תשלום בוטלה — הכסף שוחרר ללקוח",
  });

  await logAction(supabase, userId, "cancel_auth", "orders", orderId);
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
