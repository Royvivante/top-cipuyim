import { NextResponse } from "next/server";

/** Constant-time string comparison to prevent timing attacks */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
import { createServiceClient } from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";
import { abandonedCheckoutReminderEmail } from "@/lib/email/templates";

/**
 * Cron endpoint: marks abandoned orders, sends reminder emails,
 * releases expired stock reservations, and auto-cancels stale pending orders.
 * Call every 5-10 minutes via Vercel Cron or external scheduler.
 *
 * Protected by CRON_SECRET header to prevent unauthorized invocation.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  // Always require CRON_SECRET — reject if not configured or mismatch
  if (!cronSecret || !authHeader) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Constant-time comparison to prevent timing attacks
  const expected = `Bearer ${cronSecret}`;
  if (
    expected.length !== authHeader.length ||
    !constantTimeEqual(expected, authHeader)
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();

  // 0. Mark abandoned orders (pending > 20 min)
  const { data: abandonedOrders } = await supabase.rpc("mark_abandoned_orders");
  let remindersSent = 0;

  if (abandonedOrders && abandonedOrders.length > 0) {
    // 0.1 Send reminder emails for newly abandoned orders
    for (const abandoned of abandonedOrders) {
      if (!abandoned.customer_email) continue;

      // Fetch order details for email
      const { data: order } = await supabase
        .from("orders")
        .select("customer_name, total, reminder_sent_at")
        .eq("id", abandoned.order_id)
        .single();

      if (!order || order.reminder_sent_at) continue;

      const { subject, html } = abandonedCheckoutReminderEmail({
        orderNumber: abandoned.order_number,
        customerName: order.customer_name,
        total: order.total,
      });

      await sendEmail({ to: abandoned.customer_email, subject, html });

      // Mark reminder as sent
      await supabase
        .from("orders")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", abandoned.order_id);

      remindersSent++;
    }
  }

  // 1. Release expired reservations
  const { data: releasedCount } = await supabase.rpc("release_expired_reservations");

  // 2. Auto-cancel orders with no active reservations
  const { data: cancelledCount } = await supabase.rpc("auto_cancel_expired_orders");

  return NextResponse.json({
    status: "ok",
    abandoned_orders: abandonedOrders?.length ?? 0,
    reminders_sent: remindersSent,
    released_reservations: releasedCount ?? 0,
    cancelled_orders: cancelledCount ?? 0,
    timestamp: new Date().toISOString(),
  });
}
