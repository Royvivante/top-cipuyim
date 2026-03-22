import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

interface ReserveItem {
  productId: string;
  quantity: number;
}

interface ReserveSuccess {
  success: true;
  reservationIds: string[];
}

interface ReserveFailure {
  success: false;
  outOfStockItems: string[];
}

/**
 * Reserve stock for order items. Checks available_stock() which accounts
 * for existing active reservations.
 */
export async function reserveStock(
  supabase: SupabaseClient<Database>,
  orderId: string,
  items: ReserveItem[],
  ttlMinutes = 30
): Promise<ReserveSuccess | ReserveFailure> {
  // Clean up expired reservations first
  await supabase.rpc("release_expired_reservations");

  // Check availability for all items
  const outOfStockItems: string[] = [];

  for (const item of items) {
    const { data: available } = await supabase.rpc("available_stock", {
      p_product_id: item.productId,
    });

    if (available == null || available < item.quantity) {
      // Get product name for error message
      const { data: product } = await supabase
        .from("products")
        .select("name, stock")
        .eq("id", item.productId)
        .single();

      const availableCount = available ?? 0;
      outOfStockItems.push(
        product
          ? `${product.name} (נותרו ${availableCount} יחידות)`
          : item.productId
      );
    }
  }

  if (outOfStockItems.length > 0) {
    return { success: false, outOfStockItems };
  }

  // Create reservations
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000).toISOString();

  const rows = items.map((item) => ({
    order_id: orderId,
    product_id: item.productId,
    quantity: item.quantity,
    status: "active" as const,
    expires_at: expiresAt,
  }));

  const { data: reservations, error } = await supabase
    .from("stock_reservations")
    .insert(rows)
    .select("id");

  if (error || !reservations) {
    console.error("reserveStock insert error:", error);
    return { success: false, outOfStockItems: ["שגיאה ביצירת רזרבה"] };
  }

  return { success: true, reservationIds: reservations.map((r) => r.id) };
}

/**
 * Confirm reservations after successful payment.
 * Decrements actual product stock and logs inventory changes.
 */
export async function confirmReservations(
  supabase: SupabaseClient<Database>,
  orderId: string
): Promise<void> {
  // Get active reservations for this order
  const { data: reservations } = await supabase
    .from("stock_reservations")
    .select("id, product_id, quantity")
    .eq("order_id", orderId)
    .eq("status", "active");

  if (!reservations || reservations.length === 0) return;

  // Update reservations to confirmed
  await supabase
    .from("stock_reservations")
    .update({ status: "confirmed", resolved_at: new Date().toISOString() })
    .eq("order_id", orderId)
    .eq("status", "active");

  // Decrement actual stock for each reservation
  for (const res of reservations) {
    const { data: product } = await supabase
      .from("products")
      .select("stock")
      .eq("id", res.product_id)
      .single();

    if (product) {
      await supabase
        .from("products")
        .update({ stock: Math.max(0, product.stock - res.quantity) })
        .eq("id", res.product_id);
    }

    await supabase.from("inventory_logs").insert({
      product_id: res.product_id,
      change: -res.quantity,
      reason: "payment_confirmed",
      reference_id: orderId,
    });
  }
}

/**
 * Release reservations after failed/cancelled payment.
 * Does NOT decrement stock — just frees the reservation.
 */
export async function releaseReservations(
  supabase: SupabaseClient<Database>,
  orderId: string
): Promise<void> {
  const { data: reservations } = await supabase
    .from("stock_reservations")
    .select("id, product_id, quantity")
    .eq("order_id", orderId)
    .eq("status", "active");

  await supabase
    .from("stock_reservations")
    .update({ status: "released", resolved_at: new Date().toISOString() })
    .eq("order_id", orderId)
    .eq("status", "active");

  // Log the release for audit
  if (reservations) {
    for (const res of reservations) {
      await supabase.from("inventory_logs").insert({
        product_id: res.product_id,
        change: 0,
        reason: "reservation_released",
        reference_id: orderId,
      });
    }
  }
}
