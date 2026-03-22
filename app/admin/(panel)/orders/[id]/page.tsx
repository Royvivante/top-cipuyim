import { getSupabase } from "@/lib/supabase/queries/helpers";
import { getCustomerLifecycle } from "@/lib/actions/customer-lifecycle";
import { AdminError } from "../../../components/admin-error";
import { OrderDetailClient } from "./order-detail-client";

export const metadata = { title: "פרטי הזמנה" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (orderError || !order) {
    return <AdminError message="הזמנה לא נמצאה" />;
  }

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id);

  if (itemsError) console.error("OrderDetail items error:", itemsError);

  // Fetch payment events
  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true });

  if (paymentsError) console.error("OrderDetail payments error:", paymentsError);

  // Fetch status logs
  const { data: statusLogs, error: statusLogsError } = await supabase
    .from("order_status_logs")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true });

  if (statusLogsError) console.error("OrderDetail statusLogs error:", statusLogsError);

  const customerLifecycle = await getCustomerLifecycle(order.customer_phone);

  return (
    <div className="space-y-6">
      <OrderDetailClient
        order={order}
        items={items ?? []}
        payments={payments ?? []}
        statusLogs={statusLogs ?? []}
        customerLifecycle={customerLifecycle}
      />
    </div>
  );
}
