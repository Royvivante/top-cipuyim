import { getGalleryPageConfig } from "@/lib/supabase/queries/gallery-config";
import { GalleryPageEditorClient } from "./gallery-page-editor-client";

export const metadata = { title: "עמוד הגלריה" };

export default async function AdminGalleryPagePage() {
  const config = await getGalleryPageConfig();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">עמוד הגלריה</h2>
        <p className="text-sm text-white/50">
          עריכת תוכן עמוד הגלריה — הירו, סטטיסטיקות, פילטרים, CTA, SEO ומטא שירותים
        </p>
      </div>
      <GalleryPageEditorClient initial={config} />
    </div>
  );
}
