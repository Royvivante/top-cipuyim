import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase/queries/helpers";
import { GalleryForm } from "../gallery-form";
import type { ServiceType } from "@/lib/validations";

export const metadata = { title: "עריכת פריט גלריה" };

export default async function EditGalleryItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await getSupabase();

  const { data: item, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !item) {
    if (error) console.error("EditGalleryItem error:", error);
    notFound();
  }

  return (
    <GalleryForm
      mode="edit"
      id={item.id}
      initial={{
        type: item.type as "single" | "before_after",
        title: item.title,
        description: item.description,
        imagePath: item.image_path,
        beforeImagePath: item.before_image_path ?? "",
        afterImagePath: item.after_image_path ?? "",
        beforeLabel: item.before_label,
        afterLabel: item.after_label,
        sortOrder: item.sort_order,
        isVisible: item.is_visible,
        serviceType: (item.service_type ?? "general") as ServiceType,
        isFeatured: item.is_featured ?? false,
        isPinned: item.is_pinned ?? false,
        vehicleInfo: item.vehicle_info ?? "",
      }}
    />
  );
}
