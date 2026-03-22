import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { TestimonialsListClient } from "./testimonials-list-client";

export const metadata = { title: "המלצות" };

export default async function AdminTestimonialsPage() {
  const supabase = await getSupabase();

  const { data: testimonials, error } = await supabase
    .from("testimonials")
    .select(
      "id, name, vehicle_make, vehicle_model, vehicle_year, service, rating, text, is_approved, sort_order, updated_at"
    )
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });

  if (error) console.error("AdminTestimonials error:", error);

  const items = (testimonials ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    vehicleMake: t.vehicle_make,
    vehicleModel: t.vehicle_model,
    vehicleYear: t.vehicle_year,
    service: t.service,
    rating: t.rating,
    text: t.text,
    isApproved: t.is_approved,
    sortOrder: t.sort_order,
    updatedAt: t.updated_at,
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת המלצות" />}
      <div>
        <h2 className="text-xl font-bold text-white">המלצות</h2>
        <p className="text-sm text-white/50">
          {items.length} המלצות — אשרו, ערכו או מחקו המלצות לקוחות
        </p>
      </div>
      <TestimonialsListClient testimonials={items} />
    </div>
  );
}
