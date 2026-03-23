import { getSupabase, getImageUrl } from "./helpers";
import type { ServiceType } from "@/lib/validations";

export interface GalleryItem {
  id: string;
  type: "single" | "before_after";
  title: string;
  description: string;
  imageUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeLabel: string;
  afterLabel: string;
  serviceType: ServiceType;
  isFeatured: boolean;
  isPinned: boolean;
  vehicleInfo: string;
}

interface GalleryRow {
  id: string;
  type: "single" | "before_after";
  title: string;
  description: string;
  image_path: string | null;
  before_image_path: string | null;
  after_image_path: string | null;
  before_label: string;
  after_label: string;
  service_type: string;
  is_featured: boolean;
  is_pinned: boolean;
  vehicle_info: string;
  sort_order: number;
}

function mapRow(row: GalleryRow): GalleryItem {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description,
    imageUrl: row.image_path ? getImageUrl(row.image_path) : "",
    beforeImageUrl: row.before_image_path
      ? getImageUrl(row.before_image_path)
      : "",
    afterImageUrl: row.after_image_path
      ? getImageUrl(row.after_image_path)
      : "",
    beforeLabel: row.before_label || "לפני",
    afterLabel: row.after_label || "אחרי",
    serviceType: (row.service_type || "general") as ServiceType,
    isFeatured: row.is_featured ?? false,
    isPinned: row.is_pinned ?? false,
    vehicleInfo: row.vehicle_info || "",
  };
}

const GALLERY_SELECT =
  "id, type, title, description, image_path, before_image_path, after_image_path, before_label, after_label, service_type, is_featured, is_pinned, vehicle_info, sort_order";

/** Returns all visible gallery items, sorted by pinned DESC then sort_order ASC */
export async function getGalleryItems(): Promise<GalleryItem[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("gallery_items")
    .select(GALLERY_SELECT)
    .eq("is_deleted", false)
    .eq("is_visible", true)
    .order("is_pinned", { ascending: false })
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getGalleryItems error:", error);
    return [];
  }

  return (data as GalleryRow[]).map(mapRow);
}

/** Returns visible gallery items filtered by service type */
export async function getGalleryItemsByService(
  serviceType: ServiceType
): Promise<GalleryItem[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("gallery_items")
    .select(GALLERY_SELECT)
    .eq("is_deleted", false)
    .eq("is_visible", true)
    .eq("service_type", serviceType)
    .order("is_pinned", { ascending: false })
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getGalleryItemsByService error:", error);
    return [];
  }

  return (data as GalleryRow[]).map(mapRow);
}
