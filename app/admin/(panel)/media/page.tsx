import { MediaPageClient } from "./media-page-client";

export const metadata = { title: "ספריית מדיה" };

export default function MediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">ספריית מדיה</h2>
        <p className="text-sm text-white/50">ניהול כל התמונות והקבצים באתר</p>
      </div>
      <MediaPageClient />
    </div>
  );
}
