"use server";

import { getSupabase } from "@/lib/supabase/queries/helpers";

export interface DashboardMetrics {
  totalRevenue: number;
  ordersToday: number;
  ordersThisWeek: number;
  averageOrderValue: number;
  conversionRate: number;
  topProducts: { name: string; totalSold: number; revenue: number }[];
  revenueByDay: { date: string; revenue: number; orderCount: number }[];
  pendingOrders: number;
  abandonedOrders: number;
}

export async function getDashboardMetrics(
  period: "7d" | "30d"
): Promise<DashboardMetrics> {
  const supabase = await getSupabase();
  const now = new Date();
  const days = period === "7d" ? 7 : 30;
  const periodStart = new Date(now);
  periodStart.setDate(periodStart.getDate() - days);

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  weekStart.setHours(0, 0, 0, 0);

  // Fetch paid orders for the period
  const { data: paidOrders } = await supabase
    .from("orders")
    .select("id, total, paid_at, created_at")
    .eq("payment_status", "paid")
    .gte("paid_at", periodStart.toISOString());

  // Fetch all terminal orders for conversion rate (paid + cancelled + failed in period)
  const { data: allOrders } = await supabase
    .from("orders")
    .select("payment_status")
    .gte("created_at", periodStart.toISOString());

  // Pending + abandoned counts (global, not period-filtered)
  const { count: pendingCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("payment_status", "pending")
    .neq("status", "cancelled");

  const { count: abandonedCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .not("abandoned_at", "is", null)
    .neq("status", "cancelled");

  const paid = paidOrders ?? [];
  const all = allOrders ?? [];

  // Revenue
  const totalRevenue = paid.reduce((sum, o) => sum + (o.total ?? 0), 0);

  // Orders today / this week
  const ordersToday = paid.filter(
    (o) => o.paid_at && new Date(o.paid_at) >= todayStart
  ).length;

  const ordersThisWeek = paid.filter(
    (o) => o.paid_at && new Date(o.paid_at) >= weekStart
  ).length;

  // Average order value
  const averageOrderValue = paid.length > 0 ? totalRevenue / paid.length : 0;

  // Conversion rate
  const terminal = all.filter((o) =>
    ["paid", "cancelled", "failed"].includes(o.payment_status)
  );
  const paidCount = terminal.filter((o) => o.payment_status === "paid").length;
  const conversionRate =
    terminal.length > 0 ? (paidCount / terminal.length) * 100 : 0;

  // Revenue by day
  const dayMap = new Map<string, { revenue: number; orderCount: number }>();
  // Pre-fill all days in period
  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayMap.set(key, { revenue: 0, orderCount: 0 });
  }
  for (const order of paid) {
    if (!order.paid_at) continue;
    const key = order.paid_at.slice(0, 10);
    const entry = dayMap.get(key);
    if (entry) {
      entry.revenue += order.total ?? 0;
      entry.orderCount += 1;
    }
  }
  const revenueByDay = Array.from(dayMap.entries())
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Top products — fetch order_items for paid orders
  const paidIds = paid.map((o) => o.id);
  let topProducts: { name: string; totalSold: number; revenue: number }[] = [];

  if (paidIds.length > 0) {
    const { data: items } = await supabase
      .from("order_items")
      .select("product_name, quantity, line_total")
      .in("order_id", paidIds);

    if (items) {
      const productMap = new Map<
        string,
        { totalSold: number; revenue: number }
      >();
      for (const item of items) {
        const name = item.product_name;
        const existing = productMap.get(name) ?? {
          totalSold: 0,
          revenue: 0,
        };
        existing.totalSold += item.quantity;
        existing.revenue += item.line_total;
        productMap.set(name, existing);
      }
      topProducts = Array.from(productMap.entries())
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);
    }
  }

  return {
    totalRevenue,
    ordersToday,
    ordersThisWeek,
    averageOrderValue,
    conversionRate,
    topProducts,
    revenueByDay,
    pendingOrders: pendingCount ?? 0,
    abandonedOrders: abandonedCount ?? 0,
  };
}
