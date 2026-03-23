import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { GalleryListClient } from "./gallery-list-client";
import type { ServiceType } from "@/lib/validations";

export const metadata = { title: "גלריה" };

export default async function AdminGalleryPage() {
  const supabase = await getSupabase();

  const { data: items, error } = await supabase
    .from("gallery_items")
    .select(
      "id, type, title, description, image_path, before_image_path, after_image_path, before_label, after_label, sort_order, is_visible, service_type, is_featured, is_pinned, vehicle_info, updated_at"
    )
    .eq("is_deleted", false)
    .order("is_pinned", { ascending: false })
    .order("sort_order", { ascending: true });

  if (error) console.error("AdminGallery error:", error);

  const galleryItems = (items ?? []).map((item) => ({
    id: item.id,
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
  }));

  return (
    <div className="space-y-6">
      {error && <AdminError message="שגיאה בטעינת הגלריה" />}
      <div>
        <h2 className="text-xl font-bold text-white">גלריה</h2>
        <p className="text-sm text-white/50">
          {galleryItems.length} פריטים — הוסיפו תמונות לפני/אחרי או תמונות
          בודדות
        </p>
      </div>
      <GalleryListClient items={galleryItems} />
    </div>
  );
}
