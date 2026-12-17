import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { ReviewsListClient } from "./reviews-list-client";

export const metadata = { title: "ביקורות" };

export default async function AdminReviewsPage() {
  const supabase = await getSupabase();

  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(
      "id, name, vehicle_make, vehicle_model, vehicle_year, rating, text, date, is_approved, product_id, products(name, slug)"
    )
    .order("date", { ascending: false });

  if (error) console.error("AdminReviews error:", error);

  const items = (reviews ?? []).map((r) => {
    const product = r.products as unknown as { name: string; slug: string } | null;
    return {
      id: r.id,
      name: r.name,
      vehicleMake: r.vehicle_make,
      vehicleModel: r.vehicle_model,
      vehicleYear: r.vehicle_year,
      rating: r.rating,
      text: r.text,
      date: r.date,
      isApproved: r.is_approved,
      productId: r.product_id,
      productName: product?.name ?? "מוצר לא ידוע",
      productSlug: product?.slug ?? null,
    };
  });

  const pending = items.filter((r) => !r.isApproved).length;

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת ביקורות" />}
      <div>
        <h2 className="text-xl font-bold text-white">ביקורות</h2>
        <p className="text-sm text-white/50">
          {items.length} ביקורות מוצרים
          {pending > 0 && ` · ${pending} ממתינות לאישור`} — רק ביקורות
          מאושרות מוצגות באתר
        </p>
      </div>
      <ReviewsListClient reviews={items} />
    </div>
  );
}
