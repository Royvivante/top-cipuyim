import { getSupabase } from "./helpers";
import type { Review } from "@/types/review";

interface ReviewRow {
  id: string;
  product_id: string;
  name: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  rating: number;
  text: string;
  date: string;
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.name,
    vehicleMake: row.vehicle_make,
    vehicleModel: row.vehicle_model,
    vehicleYear: row.vehicle_year,
    rating: row.rating,
    text: row.text,
    date: row.date,
  };
}

/** Returns only approved reviews for a product, sorted by date descending */
export async function getReviewsByProductId(
  productId: string
): Promise<Review[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, product_id, name, vehicle_make, vehicle_model, vehicle_year, rating, text, date"
    )
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("date", { ascending: false });

  if (error) {
    console.error("getReviewsByProductId error:", error);
    return [];
  }

  return (data as ReviewRow[]).map(mapReview);
}

/** Get average rating for a product from approved reviews */
export async function getAverageRating(productId: string): Promise<number> {
  const reviews = await getReviewsByProductId(productId);
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}
