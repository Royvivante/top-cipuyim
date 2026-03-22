"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  status: string;
  payment_status: string;
  total: number;
  item_count: number;
  created_at: string | null;
}

const STATUS_TABS = [
  { key: "all", label: "הכל" },
  { key: "new", label: "חדש" },
  { key: "confirmed", label: "אושר" },
  { key: "processing", label: "בטיפול" },
  { key: "shipped", label: "נשלח" },
  { key: "delivered", label: "נמסר" },
  { key: "cancelled", label: "בוטל" },
] as const;

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  new: { label: "חדש", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  confirmed: { label: "אושר", color: "bg-green-500/10 text-green-400 border-green-500/20" },
  processing: { label: "בטיפול", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  shipped: { label: "נשלח", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  delivered: { label: "נמסר", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  cancelled: { label: "בוטל", color: "bg-red-500/10 text-red-400 border-red-500/20" },
};

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  none: { label: "ללא", color: "bg-white/5 text-white/40 border-white/10" },
  pending: { label: "ממתין", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  authorized: { label: "מורשה", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  paid: { label: "שולם", color: "bg-green-500/10 text-green-400 border-green-500/20" },
  failed: { label: "נכשל", color: "bg-red-500/10 text-red-400 border-red-500/20" },
  refunded: { label: "הוחזר", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  cancelled: { label: "בוטל", color: "bg-red-500/5 text-red-300 border-red-500/10" },
};

export function OrdersListClient({ orders }: { orders: OrderRow[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    let result = orders;

    if (statusFilter !== "all") {
      result = result.filter((o) => o.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.includes(q)
      );
    }

    return result;
  }, [orders, search, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Search + filter tabs */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="חיפוש לפי מספר הזמנה, שם או טלפון..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-10 pl-4 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-orange transition-colors"
          />
        </div>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => {
          const count = tab.key === "all"
            ? orders.length
            : orders.filter((o) => o.status === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                statusFilter === tab.key
                  ? "bg-brand-orange/10 text-brand-orange"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              )}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-white/40 text-sm">
          {orders.length === 0 ? "אין הזמנות עדיין" : "לא נמצאו הזמנות תואמות"}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-right py-3 px-4 text-white/50 font-medium">מס׳ הזמנה</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">לקוח</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">טלפון</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">פריטים</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סה״כ</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סטטוס</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">תשלום</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">תאריך</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((order) => {
                const statusCfg = STATUS_CONFIG[order.status] ?? { label: order.status, color: "bg-white/5 text-white/60" };
                const paymentCfg = PAYMENT_STATUS_CONFIG[order.payment_status] ?? { label: order.payment_status, color: "bg-white/5 text-white/60" };
                return (
                  <tr
                    key={order.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-accent text-ltr font-semibold text-brand-orange hover:underline"
                      >
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-white">{order.customer_name}</td>
                    <td className="py-3 px-4 text-white/70 font-accent text-ltr">{order.customer_phone}</td>
                    <td className="py-3 px-4 text-white/70 font-accent text-ltr">{order.item_count}</td>
                    <td className="py-3 px-4 text-white font-bold tabular-nums-ltr">
                      ₪{order.total.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={cn("inline-block text-xs font-medium px-2.5 py-1 rounded-full border", statusCfg.color)}>
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={cn("inline-block text-xs font-medium px-2.5 py-1 rounded-full border", paymentCfg.color)}>
                        {paymentCfg.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-white/50 text-xs font-accent text-ltr whitespace-nowrap">
                      {order.created_at ? new Date(order.created_at).toLocaleDateString("he-IL") : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
