import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getPaymentProvider } from "@/lib/payments";
import { confirmReservations, releaseReservations } from "@/lib/payments/stock-reservation";
import { revalidatePath } from "next/cache";
import { sendEmail, sendAdminEmail } from "@/lib/email/send";
import { orderConfirmationEmail, newOrderAdminEmail } from "@/lib/email/templates";
import { webhookRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  // Rate limit: 60 requests per minute per IP
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = webhookRateLimit.check(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)) } }
    );
  }

  const provider = getPaymentProvider();
  const body = await request.text();
  const headers = request.headers;

  // 1. Verify webhook signature
  const isValid = await provider.verifyWebhook(headers, body);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  // 2. Parse webhook event
  const event = await provider.parseWebhook(headers, body);

  // 3. Idempotency check
  const idempotencyKey = `${event.sessionId}:${event.eventType}`;
  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("payments")
    .select("id")
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ status: "already_processed" });
  }

  // 4. Find order by payment_session_id
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, status, payment_status, payment_mode")
    .eq("payment_session_id", event.sessionId)
    .single();

  if (orderError || !order) {
    console.error("Webhook: order not found for session", event.sessionId);
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // 5. Guard: skip if order already in terminal payment state
  if (order.payment_status === "paid" || order.payment_status === "refunded") {
    return NextResponse.json({ status: "already_finalized" });
  }

  // 6. Insert payment record (audit trail)
  await supabase.from("payments").insert({
    order_id: order.id,
    payment_session_id: event.sessionId,
    provider: provider.name,
    provider_tx_id: event.providerTxId,
    event_type: event.eventType,
    status: event.status,
    amount: event.amount,
    currency: event.currency,
    raw_payload: event.rawPayload as unknown as import("@/lib/database.types").Json,
    idempotency_key: idempotencyKey,
  });

  // 7. Process based on status
  if (event.status === "paid") {
    const isManualCapture = order.payment_mode === "manual_capture";

    if (isManualCapture) {
      // Manual capture: authorize only — don't confirm reservations yet
      await supabase
        .from("orders")
        .update({
          payment_status: "authorized",
          status: "confirmed",
          stripe_payment_intent_id: event.providerTxId || null,
        })
        .eq("id", order.id);

      await supabase.from("order_status_logs").insert({
        order_id: order.id,
        status: "confirmed",
        note: "כרטיס אושר — ממתין לחיוב ידני",
      });
    } else {
      // Auto capture: standard flow
      await confirmReservations(supabase, order.id);
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          status: "confirmed",
          paid_at: new Date().toISOString(),
          stripe_payment_intent_id: event.providerTxId || null,
        })
        .eq("id", order.id);

      await supabase.from("order_status_logs").insert({
        order_id: order.id,
        status: "confirmed",
        note: "תשלום אושר",
      });
    }

    // Fetch full order + items for emails + CRM
    const { data: fullOrder } = await supabase
      .from("orders")
      .select("order_number, customer_name, customer_phone, customer_email, total")
      .eq("id", order.id)
      .single();

    const { data: orderItems } = await supabase
      .from("order_items")
      .select("product_name, quantity, price, line_total")
      .eq("order_id", order.id);

    if (fullOrder) {
      // CRM auto-population
      await supabase.rpc("upsert_customer", {
        p_phone: fullOrder.customer_phone,
        p_name: fullOrder.customer_name,
        p_email: fullOrder.customer_email || "",
        p_order_total: fullOrder.total,
      });

      if (orderItems) {
        const emailItems = orderItems.map((i) => ({
          name: i.product_name,
          quantity: i.quantity,
          price: i.price,
          lineTotal: i.line_total,
        }));

        // Customer confirmation email (if email provided)
        if (fullOrder.customer_email) {
          const confirmation = orderConfirmationEmail({
            orderNumber: fullOrder.order_number,
            customerName: fullOrder.customer_name,
            items: emailItems,
            total: fullOrder.total,
          });
          sendEmail({ to: fullOrder.customer_email, ...confirmation });
        }

        // Admin notification email
        const adminNotif = newOrderAdminEmail({
          orderNumber: fullOrder.order_number,
          customerName: fullOrder.customer_name,
          customerPhone: fullOrder.customer_phone,
          customerEmail: fullOrder.customer_email,
          items: emailItems,
          total: fullOrder.total,
        });
        sendAdminEmail(adminNotif.subject, adminNotif.html);
      }
    }
  } else if (event.status === "failed" || event.status === "cancelled") {
    await releaseReservations(supabase, order.id);
    await supabase
      .from("orders")
      .update({ payment_status: event.status })
      .eq("id", order.id);

    // Status log
    await supabase.from("order_status_logs").insert({
      order_id: order.id,
      status: event.status,
      note: event.status === "failed" ? "תשלום נכשל" : "תשלום בוטל",
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath("/products");

  return NextResponse.json({ status: "ok" });
}
