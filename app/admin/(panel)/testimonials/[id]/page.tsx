import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { TestimonialForm } from "../testimonial-form";

export const metadata = { title: "עריכת המלצה" };

export default async function EditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const { data: t, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !t) {
    if (error) console.error("EditTestimonial error:", error);
    notFound();
  }

  return (
    <TestimonialForm
      mode="edit"
      id={t.id}
      initial={{
        name: t.name,
        vehicleMake: t.vehicle_make,
        vehicleModel: t.vehicle_model,
        vehicleYear: t.vehicle_year,
        service: t.service,
        rating: t.rating,
        text: t.text,
        isApproved: t.is_approved,
        sortOrder: t.sort_order,
        avatarPath: t.avatar_path ?? "",
        vehicleImagePath: t.vehicle_image_path ?? "",
      }}
    />
  );
}
