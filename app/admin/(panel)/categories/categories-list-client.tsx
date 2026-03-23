"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  EyeOff,
  Loader2,
  Trash2,
  FileText,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  toggleCategoryVisibility,
  deleteCategory,
  moveCategoryOrder,
} from "@/lib/actions/categories";
import { useRouter } from "next/navigation";
import { getImageUrl } from "@/lib/utils/image";

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path: string;
  sort_order: number;
  is_visible: boolean;
  seo_title: string | null;
  seo_description: string | null;
  productCount: number;
}

export function CategoriesListClient({
  categories,
}: {
  categories: AdminCategory[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.trim().toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [categories, search]);

  async function handleToggleVisibility(id: string, current: boolean) {
    setTogglingId(id);
    await toggleCategoryVisibility(id, !current);
    router.refresh();
    setTogglingId(null);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setDeleteError(null);
    const result = await deleteCategory(id);
    if (!result.success) {
      setDeleteError(result.error ?? "שגיאה במחיקה");
      setDeletingId(null);
      return;
    }
    setConfirmDeleteId(null);
    setDeletingId(null);
    router.refresh();
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setMovingId(id);
    await moveCategoryOrder(id, direction);
    router.refresh();
    setMovingId(null);
  }

  return (
    <div className="space-y-4">
      {/* Delete error banner */}
      {deleteError && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400 flex items-start gap-2">
          <span className="shrink-0 mt-0.5">⚠</span>
          <div>
            <p>{deleteError}</p>
            <button
              onClick={() => setDeleteError(null)}
              className="text-xs text-red-400/60 hover:text-red-400 mt-1 transition-colors"
            >
              סגור
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full sm:max-w-xs">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input
            type="text"
            placeholder="חיפוש קטגוריה..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        <div className="flex-1" />

        {/* Count */}
        <span className="text-sm text-white/40">
          {filtered.length} מתוך {categories.length}
        </span>

        {/* New category */}
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          קטגוריה חדשה
        </Link>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="text-center px-2 py-3 font-medium text-white/50 w-20">
                  סדר
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  תמונה
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  שם
                </th>
                <th className="text-right px-4 py-3 font-medium text-white/50">
                  מוצרים
                </th>
                <th className="text-center px-4 py-3 font-medium text-white/50">
                  SEO
                </th>
                <th className="text-center px-4 py-3 font-medium text-white/50">
                  נראות
                </th>
                <th className="text-center px-4 py-3 font-medium text-white/50">
                  פעולות
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-white/40"
                  >
                    {search
                      ? "לא נמצאו קטגוריות תואמות"
                      : "אין קטגוריות עדיין"}
                  </td>
                </tr>
              ) : (
                filtered.map((cat) => {
                  const hasSeo = !!(cat.seo_title || cat.seo_description);
                  return (
                    <tr
                      key={cat.id}
                      className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                    >
                      {/* Sort order with reorder buttons */}
                      <td className="px-2 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleMove(cat.id, "up")}
                            disabled={movingId === cat.id || filtered.indexOf(cat) === 0}
                            className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                            title="הזז למעלה"
                          >
                            <ChevronUp className="w-4 h-4 text-white/50" />
                          </button>
                          <span className="text-xs font-mono text-white/30 min-w-[20px] text-center">
                            {cat.sort_order}
                          </span>
                          <button
                            onClick={() => handleMove(cat.id, "down")}
                            disabled={movingId === cat.id || filtered.indexOf(cat) === filtered.length - 1}
                            className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                            title="הזז למטה"
                          >
                            <ChevronDown className="w-4 h-4 text-white/50" />
                          </button>
                        </div>
                      </td>

                      {/* Image thumbnail */}
                      <td className="px-4 py-3">
                        {cat.image_path ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getImageUrl(cat.image_path)}
                            alt={cat.name}
                            className="w-10 h-10 object-cover rounded"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-white/5 rounded flex items-center justify-center">
                            <span className="text-white/20 text-xs">—</span>
                          </div>
                        )}
                      </td>

                      {/* Name + slug */}
                      <td className="px-4 py-3">
                        <div>
                          <Link
                            href={`/admin/categories/${cat.id}`}
                            className="text-white font-medium hover:text-brand-orange transition-colors"
                          >
                            {cat.name}
                          </Link>
                          <p className="text-xs text-white/30 font-mono mt-0.5">
                            {cat.slug}
                          </p>
                        </div>
                      </td>

                      {/* Product count */}
                      <td className="px-4 py-3 text-white/60 tabular-nums">
                        {cat.productCount}
                      </td>

                      {/* SEO status */}
                      <td className="px-4 py-3 text-center">
                        <div
                          title={
                            hasSeo ? "SEO מוגדר" : "חסרים שדות SEO"
                          }
                        >
                          <FileText
                            className={`w-4 h-4 mx-auto ${
                              hasSeo
                                ? "text-green-400"
                                : "text-white/20"
                            }`}
                          />
                        </div>
                      </td>

                      {/* Visibility toggle */}
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() =>
                            handleToggleVisibility(cat.id, cat.is_visible)
                          }
                          disabled={togglingId === cat.id}
                          className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                          title={cat.is_visible ? "הסתר" : "הצג"}
                        >
                          {togglingId === cat.id ? (
                            <Loader2 className="w-4 h-4 text-white/50 animate-spin mx-auto" />
                          ) : cat.is_visible ? (
                            <Eye className="w-4 h-4 text-green-400 mx-auto" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-white/30 mx-auto" />
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/admin/categories/${cat.id}`}
                            className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors"
                          >
                            עריכה
                          </Link>
                          {confirmDeleteId === cat.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(cat.id)}
                                disabled={deletingId === cat.id}
                                className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                              >
                                {deletingId === cat.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "אישור"
                                )}
                              </button>
                              <button
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  setDeleteError(null);
                                }}
                                className="text-xs text-white/40 hover:text-white/60 transition-colors"
                              >
                                ביטול
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setConfirmDeleteId(cat.id);
                                setDeleteError(null);
                              }}
                              className="p-1 rounded hover:bg-white/10 transition-colors"
                              title="מחק"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
