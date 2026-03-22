import { getSupabase, getImageUrl } from "./helpers";
import type { Testimonial } from "@/types/testimonial";

interface TestimonialRow {
  id: string;
  name: string;
  avatar_path: string | null;
  vehicle_image_path: string | null;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  service: string;
  rating: number;
  text: string;
  sort_order: number;
}

function mapTestimonial(row: TestimonialRow): Testimonial {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar_path ? getImageUrl(row.avatar_path) : undefined,
    vehicleImage: row.vehicle_image_path
      ? getImageUrl(row.vehicle_image_path)
      : undefined,
    vehicleMake: row.vehicle_make,
    vehicleModel: row.vehicle_model,
    vehicleYear: row.vehicle_year,
    service: row.service,
    rating: row.rating,
    text: row.text,
  };
}

/** Returns only approved testimonials, sorted by sort_order */
export async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("testimonials")
    .select(
      "id, name, avatar_path, vehicle_image_path, vehicle_make, vehicle_model, vehicle_year, service, rating, text, sort_order"
    )
    .eq("is_deleted", false)
    .eq("is_approved", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getTestimonials error:", error);
    return [];
  }

  return (data as TestimonialRow[]).map(mapTestimonial);
}
