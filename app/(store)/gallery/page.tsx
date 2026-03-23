import type { Metadata } from "next";
import { getGalleryItems } from "@/lib/supabase/queries/gallery";
import { GalleryClient } from "./gallery-client";

export const metadata: Metadata = {
  title: "העבודות שלנו | TOP ציפויים",
  description:
    "גלריית הפרויקטים של TOP ציפויים — PPF, חלונות כהים, ציפוי קרמי, ראפינג ועוד. צפו בתוצאות לפני ואחרי.",
};

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return <GalleryClient items={items} />;
}
