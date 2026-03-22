import { GalleryForm } from "../gallery-form";

export const metadata = { title: "פריט גלריה חדש" };

export default function NewGalleryItemPage() {
  return <GalleryForm mode="create" />;
}
