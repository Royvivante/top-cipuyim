"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { updateOrderStatus, cancelOrder } from "@/lib/actions/orders";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_notes: string;
  status: string;
  total: number;
  item_count: number;
  created_at: string;
  updated_at: string;
}

interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  price: number;
  quantity: number;
  line_total: number;
}

const STATUS_OPTIONS = [
  { value: "new", label: "חדש" },
  { value: "confirmed", label: "אושר" },
  { value: "processing", label: "בטיפול" },
  { value: "shipped", label: "נשלח" },
  { value: "delivered", label: "נמסר" },
];

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  processing: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  shipped: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  delivered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
};

const STATUS_LABELS: Record<string, string> = {
  new: "חדש",
  confirmed: "אושר",
  processing: "בטיפול",
  shipped: "נשלח",
  delivered: "נמסר",
  cancelled: "בוטל",
};

export function OrderDetailClient({
  order,
  items,
}: {
  order: Order;
  items: OrderItem[];
}) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState(order.status);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleStatusUpdate() {
    if (selectedStatus === order.status) return;
    setSaving(true);
    setMessage(null);

    const result = await updateOrderStatus(order.id, selectedStatus);
    setSaving(false);

    if (result.success) {
      setMessage({ type: "success", text: "הסטטוס עודכן בהצלחה" });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error ?? "שגיאה בעדכון הסטטוס" });
    }
  }

  async function handleCancel() {
    if (!confirm("האם לבטל את ההזמנה? פעולה זו תחזיר את המלאי.")) return;
    setCancelling(true);
    setMessage(null);

    const result = await cancelOrder(order.id);
    setCancelling(false);

    if (result.success) {
      setMessage({ type: "success", text: "ההזמנה בוטלה והמלאי שוחזר" });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error ?? "שגיאה בביטול ההזמנה" });
    }
  }

  const isCancelled = order.status === "cancelled";

  return (
    <>
      {/* Back link */}
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-sm text-white/50 hover:text-white transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        חזרה להזמנות
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            הזמנה <span className="font-accent text-ltr">{order.order_number}</span>
            <span
              className={cn(
                "text-xs font-medium px-2.5 py-1 rounded-full border",
                STATUS_COLORS[order.status] ?? "bg-white/5 text-white/60"
              )}
            >
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
          </h2>
          <p className="text-sm text-white/50 mt-1 font-accent text-ltr">
            {new Date(order.created_at).toLocaleString("he-IL")}
          </p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium",
            message.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          )}
        >
          {message.type === "success" ? (
            <CheckCircle className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Info */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">פרטי לקוח</h3>
          <div className="space-y-2">
            <div>
              <span className="text-xs text-white/40">שם</span>
              <p className="text-white font-medium">{order.customer_name}</p>
            </div>
            <div>
              <span className="text-xs text-white/40">טלפון</span>
              <p className="text-white font-accent text-ltr">{order.customer_phone}</p>
            </div>
            {order.customer_notes && (
              <div>
                <span className="text-xs text-white/40">הערות</span>
                <p className="text-white/80 text-sm">{order.customer_notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">סיכום</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-white/50">פריטים</span>
              <span className="text-white font-accent text-ltr">{order.item_count}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">סה״כ</span>
              <span className="text-white font-bold tabular-nums-ltr text-lg">₪{order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Status Management */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider">ניהול סטטוס</h3>
          {isCancelled ? (
            <p className="text-red-400 text-sm font-medium">ההזמנה בוטלה</p>
          ) : (
            <>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange transition-colors"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={saving || selectedStatus === order.status}
                className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-2 rounded-lg transition-all"
              >
                {saving ? "מעדכן..." : "עדכן סטטוס"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-sm font-semibold py-2 rounded-lg transition-all disabled:opacity-40"
              >
                {cancelling ? "מבטל..." : "בטל הזמנה"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Items table */}
      <div>
        <h3 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3">פריטי ההזמנה</h3>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-right py-3 px-4 text-white/50 font-medium">מוצר</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">מק״ט</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">כמות</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">מחיר ליחידה</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סה״כ שורה</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 text-white font-medium">{item.product_name}</td>
                  <td className="py-3 px-4 text-white/60 font-accent text-ltr">{item.product_sku || "—"}</td>
                  <td className="py-3 px-4 text-white font-accent text-ltr">{item.quantity}</td>
                  <td className="py-3 px-4 text-white/70 tabular-nums-ltr">₪{item.price.toLocaleString()}</td>
                  <td className="py-3 px-4 text-white font-bold tabular-nums-ltr">₪{item.line_total.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/10">
                <td colSpan={4} className="py-3 px-4 text-right text-white/50 font-medium">סה״כ</td>
                <td className="py-3 px-4 text-white font-black tabular-nums-ltr text-lg">₪{order.total.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </>
  );
}
