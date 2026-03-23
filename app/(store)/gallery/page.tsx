import type { Metadata } from "next";
import { getGalleryItems } from "@/lib/supabase/queries/gallery";
import { getGalleryPageConfig } from "@/lib/supabase/queries/gallery-config";
import { GalleryClient } from "./gallery-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getGalleryPageConfig();
  return {
    title: config.seo.title,
    description: config.seo.description,
  };
}

export default async function GalleryPage() {
  const [items, config] = await Promise.all([
    getGalleryItems(),
    getGalleryPageConfig(),
  ]);

  return <GalleryClient items={items} config={config} />;
}
