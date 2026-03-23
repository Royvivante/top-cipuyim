"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Loader2,
  Trash2,
  ArrowLeftRight,
  ImageIcon,
} from "lucide-react";
import {
  toggleGalleryItemVisibility,
  deleteGalleryItem,
  moveGalleryItemOrder,
} from "@/lib/actions/gallery";
import { useRouter } from "next/navigation";
import { getImageUrl } from "@/lib/utils/image";
import type { ServiceType } from "@/lib/validations";

const SERVICE_BADGE_LABELS: Record<string, string> = {
  general: "כללי",
  ppf: "PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface AdminGalleryItem {
  id: string;
  type: "single" | "before_after";
  title: string;
  description: string;
  imagePath: string;
  beforeImagePath: string;
  afterImagePath: string;
  beforeLabel: string;
  afterLabel: string;
  sortOrder: number;
  isVisible: boolean;
  serviceType: ServiceType;
  isFeatured: boolean;
  isPinned: boolean;
  vehicleInfo: string;
}

export function GalleryListClient({
  items,
}: {
  items: AdminGalleryItem[];
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleToggleVisibility(id: string, current: boolean) {
    setLoadingId(id);
    setLoadingAction("visibility");
    await toggleGalleryItemVisibility(id, !current);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setLoadingId(id);
    setLoadingAction("move");
    await moveGalleryItemOrder(id, direction);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleDelete(id: string) {
    setLoadingId(id);
    setLoadingAction("delete");
    await deleteGalleryItem(id);
    setConfirmDeleteId(null);
    setLoadingId(null);
    setLoadingAction(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* New item button */}
      <div className="flex justify-end">
        <Link
          href="/admin/gallery/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          פריט חדש
        </Link>
      </div>

      {/* Grid */}
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-center text-white/40 py-12">
            אין פריטים בגלריה עדיין
          </p>
        ) : (
          items.map((item, idx) => {
            const isLoading = loadingId === item.id;
            const thumbSrc =
              item.type === "before_after"
                ? item.afterImagePath
                : item.imagePath;

            return (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
              >
                {/* Reorder buttons */}
                <div className="flex flex-col gap-0.5 shrink-0">
                  <button
                    onClick={() => handleMove(item.id, "up")}
                    disabled={idx === 0 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למעלה"
                  >
                    <ChevronUp className="w-3.5 h-3.5 text-white/50" />
                  </button>
                  <button
                    onClick={() => handleMove(item.id, "down")}
                    disabled={idx === items.length - 1 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למטה"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-white/50" />
                  </button>
                </div>

                {/* Sort order badge */}
                <span className="text-xs font-mono text-white/20 bg-white/5 px-2 py-1 rounded w-7 text-center shrink-0">
                  {item.sortOrder}
                </span>

                {/* Thumbnail */}
                <div className="shrink-0">
                  {thumbSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getImageUrl(thumbSrc)}
                      alt={item.title || "gallery"}
                      className="w-14 h-10 object-cover rounded"
                    />
                  ) : (
                    <div className="w-14 h-10 bg-white/5 rounded flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-white/20" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white truncate">
                      {item.title || "(ללא כותרת)"}
                    </h3>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                        item.type === "before_after"
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-white/10 text-white/50"
                      }`}
                    >
                      {item.type === "before_after" ? (
                        <span className="inline-flex items-center gap-0.5">
                          <ArrowLeftRight className="w-3 h-3" />
                          לפני/אחרי
                        </span>
                      ) : (
                        "תמונה"
                      )}
                    </span>
                    {item.serviceType && item.serviceType !== "general" && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 bg-brand-orange/20 text-brand-orange">
                        {SERVICE_BADGE_LABELS[item.serviceType] ?? item.serviceType}
                      </span>
                    )}
                    {item.isPinned && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 bg-purple-500/20 text-purple-400">
                        נעוץ
                      </span>
                    )}
                    {item.isFeatured && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0 bg-yellow-500/20 text-yellow-400">
                        מודגש
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-xs text-white/30 mt-0.5 line-clamp-1">
                      {item.description}
                    </p>
                  )}
                </div>

                {/* Loading spinner */}
                {isLoading && (
                  <Loader2 className="w-4 h-4 text-white/30 animate-spin shrink-0" />
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Visibility */}
                  <button
                    onClick={() =>
                      handleToggleVisibility(item.id, item.isVisible)
                    }
                    disabled={isLoading}
                    className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                    title={item.isVisible ? "הסתר" : "הצג"}
                  >
                    {isLoading && loadingAction === "visibility" ? (
                      <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                    ) : item.isVisible ? (
                      <Eye className="w-4 h-4 text-green-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-white/30" />
                    )}
                  </button>

                  {/* Edit */}
                  <Link
                    href={`/admin/gallery/${item.id}`}
                    className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors"
                  >
                    עריכה
                  </Link>

                  {/* Delete */}
                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={isLoading}
                        className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                      >
                        {isLoading && loadingAction === "delete" ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "אישור"
                        )}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-white/40 hover:text-white/60 transition-colors"
                      >
                        ביטול
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                      title="מחק"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
