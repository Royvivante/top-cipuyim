"use server";

import { getSupabase } from "@/lib/supabase/queries/helpers";

export interface CustomerLifecycle {
  orderCount: number;
  totalSpent: number;
}

export async function getCustomerLifecycle(
  customerPhone: string
): Promise<CustomerLifecycle> {
  const supabase = await getSupabase();

  const { data: orders } = await supabase
    .from("orders")
    .select("total")
    .eq("customer_phone", customerPhone)
    .eq("payment_status", "paid");

  if (!orders || orders.length === 0) {
    return { orderCount: 0, totalSpent: 0 };
  }

  return {
    orderCount: orders.length,
    totalSpent: orders.reduce((sum, o) => sum + (o.total ?? 0), 0),
  };
}
