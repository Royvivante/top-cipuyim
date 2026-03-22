import { getSupabase } from "@/lib/supabase/queries/helpers";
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

  return (
    <div className="space-y-6">
      <OrderDetailClient order={order} items={items ?? []} />
    </div>
  );
}
