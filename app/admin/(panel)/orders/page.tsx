import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { OrdersListClient } from "./orders-list-client";

export const metadata = { title: "הזמנות" };

export default async function AdminOrdersPage() {
  const supabase = await getSupabase();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_phone, status, payment_status, total, item_count, created_at")
    .order("created_at", { ascending: false });

  if (error) console.error("AdminOrders error:", error);

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת ההזמנות" />}

      <div>
        <h2 className="text-xl font-bold text-white">הזמנות</h2>
        <p className="text-sm text-white/50">ניהול הזמנות לקוחות</p>
      </div>

      <OrdersListClient orders={orders ?? []} />
    </div>
  );
}
