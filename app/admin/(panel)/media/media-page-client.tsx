"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Upload, Trash2, Loader2, Image as ImageIcon, Check, X } from "lucide-react";
import { uploadImage } from "@/lib/supabase/storage";
import { registerMedia, listMedia, bulkDeleteMedia } from "@/lib/actions/media";
import { getImageUrl } from "@/lib/utils/image";
import { ConfirmDialog } from "@/app/admin/components/confirm-dialog";

interface MediaItem {
  id: string;
  filename: string;
  path: string;
  folder: string;
  alt_text: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

export function MediaPageClient() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    const result = await listMedia({
      folder: folderFilter || undefined,
      search: search || undefined,
      page,
      limit: 24,
    });
    setItems(result.items as MediaItem[]);
    setTotal(result.total);
    setLoading(false);
  }, [folderFilter, search, page]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAll() {
    if (selected.size === items.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(items.map((i) => i.id)));
    }
  }

  async function handleBulkDelete() {
    if (selected.size === 0) return;
    setDeleting(true);
    await bulkDeleteMedia(Array.from(selected));
    setSelected(new Set());
    setDeleting(false);
    setShowDeleteConfirm(false);
    fetchMedia();
  }

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const folder = folderFilter || "general";
      const result = await uploadImage(file, folder);
      if ("path" in result) {
        await registerMedia({
          filename: file.name,
          path: result.path,
          folder,
          alt_text: file.name.replace(/\.[^.]+$/, ""),
          mime_type: file.type,
          file_size: file.size,
        });
      }
    }

    setUploading(false);
    fetchMedia();
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  }

  const totalPages = Math.ceil(total / 24);

  return (
    <div
      className="space-y-4"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="חיפוש..."
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-10 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        <input
          type="text"
          value={folderFilter}
          onChange={(e) => { setFolderFilter(e.target.value); setPage(1); }}
          placeholder="סינון לפי תיקיה..."
          dir="ltr"
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors w-40"
        />

        <label className="inline-flex items-center gap-2 cursor-pointer bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? "מעלה..." : "העלאה"}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFileUpload(e.target.files)}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-2.5">
          <button
            onClick={selectAll}
            className="text-xs text-white/50 hover:text-white transition-colors"
          >
            {selected.size === items.length ? "בטל בחירה" : "בחר הכל"}
          </button>
          <span className="text-xs text-white/40">{selected.size} נבחרו</span>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors mr-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            מחק נבחרים
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="p-1 hover:bg-white/10 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5 text-white/40" />
          </button>
        </div>
      )}

      {/* Drag overlay */}
      {dragOver && (
        <div className="border-2 border-dashed border-brand-orange rounded-xl p-10 text-center bg-brand-orange/5">
          <Upload className="w-8 h-8 text-brand-orange mx-auto mb-2" />
          <p className="text-sm text-brand-orange">שחרר לכאן להעלאה</p>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-white/30">
          <ImageIcon className="w-12 h-12 mb-3" />
          <p className="text-sm">אין תמונות בספריה</p>
          <p className="text-xs mt-1">גרור תמונות לכאן או לחץ על כפתור ההעלאה</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {items.map((item) => {
            const isSelected = selected.has(item.id);
            return (
              <div
                key={item.id}
                onClick={() => toggleSelect(item.id)}
                className={`group relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                  isSelected
                    ? "border-brand-orange ring-2 ring-brand-orange/30"
                    : "border-transparent hover:border-white/20"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImageUrl(item.path)}
                  alt={item.alt_text || item.filename}
                  className="w-full h-full object-cover"
                />
                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-brand-orange rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-[10px] text-white/80 truncate">{item.filename}</p>
                  <p className="text-[9px] text-white/50">{item.folder}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-30 transition-colors"
          >
            הקודם
          </button>
          <span className="text-sm text-white/40">
            עמוד {page} מתוך {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-30 transition-colors"
          >
            הבא
          </button>
        </div>
      )}

      {/* Info */}
      <p className="text-xs text-white/20 text-center">סה&quot;כ {total} תמונות</p>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="מחיקת תמונות"
        message={`למחוק ${selected.size} תמונות? פעולה זו לא ניתנת לביטול.`}
        variant="danger"
        confirmLabel="מחק"
        loading={deleting}
        onConfirm={handleBulkDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
