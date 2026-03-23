"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Upload, Search, Trash2, Loader2, Check, Image as ImageIcon } from "lucide-react";
import { uploadImage } from "@/lib/supabase/storage";
import { registerMedia, listMedia, deleteMedia as deleteMediaAction } from "@/lib/actions/media";
import { getImageUrl } from "@/lib/utils/image";
import { ConfirmDialog } from "./confirm-dialog";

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

interface MediaLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (path: string, alt: string) => void;
  folder?: string;
}

export function MediaLibraryModal({ isOpen, onClose, onSelect, folder }: MediaLibraryModalProps) {
  const [tab, setTab] = useState<"browse" | "upload">("browse");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadFolder, setUploadFolder] = useState(folder ?? "");
  const [uploadAlt, setUploadAlt] = useState("");
  const [dragOver, setDragOver] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    const result = await listMedia({
      folder: folder || undefined,
      search: search || undefined,
      page,
      limit: 24,
    });
    setItems(result.items as MediaItem[]);
    setTotal(result.total);
    setLoading(false);
  }, [folder, search, page]);

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
      setSelectedItem(null);
    }
  }, [isOpen, fetchMedia]);

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setTab("browse");
      setSearch("");
      setPage(1);
      setSelectedItem(null);
      setUploadAlt("");
    }
  }, [isOpen]);

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const targetFolder = uploadFolder || folder || "general";
      const result = await uploadImage(file, targetFolder);

      if ("path" in result) {
        await registerMedia({
          filename: file.name,
          path: result.path,
          folder: targetFolder,
          alt_text: uploadAlt || file.name.replace(/\.[^.]+$/, ""),
          mime_type: file.type,
          file_size: file.size,
        });
      }
    }

    setUploading(false);
    setUploadAlt("");
    setTab("browse");
    fetchMedia();
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await deleteMediaAction(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);
    if (selectedItem?.id === deleteTarget.id) setSelectedItem(null);
    fetchMedia();
  }

  function handleConfirmSelect() {
    if (selectedItem) {
      onSelect(selectedItem.path, selectedItem.alt_text);
      onClose();
    }
  }

  if (!isOpen) return null;

  const totalPages = Math.ceil(total / 24);

  return (
    <>
      <div className="fixed inset-0 z-[90] flex items-center justify-center">
        <div className="absolute inset-0 bg-black/70" onClick={onClose} />
        <div className="relative bg-[#111111] border border-white/10 rounded-xl w-full max-w-3xl max-h-[85vh] mx-4 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
            <h2 className="text-base font-bold text-white">ספריית מדיה</h2>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-white/10 transition-colors">
              <X className="w-4.5 h-4.5 text-white/50" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-white/10 px-5 shrink-0">
            <button
              onClick={() => setTab("browse")}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === "browse"
                  ? "border-brand-orange text-brand-orange"
                  : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              ספריה
            </button>
            <button
              onClick={() => setTab("upload")}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === "upload"
                  ? "border-brand-orange text-brand-orange"
                  : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              העלאה
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {tab === "browse" ? (
              <div className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    placeholder="חיפוש לפי שם קובץ או alt..."
                    className="w-full bg-white/5 border border-white/10 rounded-lg pr-10 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
                  />
                </div>

                {/* Grid */}
                {loading ? (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-white/30">
                    <ImageIcon className="w-10 h-10 mb-2" />
                    <p className="text-sm">אין תמונות בספריה</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-3">
                    {items.map((item) => {
                      const isSelected = selectedItem?.id === item.id;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedItem(isSelected ? null : item)}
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
                            <div className="absolute inset-0 bg-brand-orange/20 flex items-center justify-center">
                              <Check className="w-8 h-8 text-white" />
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setDeleteTarget(item); }}
                            className="absolute top-1.5 left-1.5 p-1 rounded bg-black/60 opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                          >
                            <Trash2 className="w-3 h-3 text-white" />
                          </button>
                          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-1.5">
                            <p className="text-[10px] text-white/80 truncate">{item.filename}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 text-xs text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                    >
                      הקודם
                    </button>
                    <span className="text-xs text-white/40">
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 text-xs text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                    >
                      הבא
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Upload tab */
              <div className="space-y-4">
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors ${
                    dragOver
                      ? "border-brand-orange bg-brand-orange/5"
                      : "border-white/20 hover:border-white/30"
                  }`}
                >
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
                      <p className="text-sm text-white/50">מעלה...</p>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center gap-2 cursor-pointer">
                      <Upload className="w-8 h-8 text-white/30" />
                      <p className="text-sm text-white/50">גרור תמונות לכאן או לחץ לבחירה</p>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFileUpload(e.target.files)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-white/40">תיקיה</label>
                    <input
                      type="text"
                      value={uploadFolder}
                      onChange={(e) => setUploadFolder(e.target.value)}
                      placeholder="products, hero, gallery..."
                      dir="ltr"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-white/40">טקסט חלופי (alt)</label>
                    <input
                      type="text"
                      value={uploadAlt}
                      onChange={(e) => setUploadAlt(e.target.value)}
                      placeholder="תיאור התמונה..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-5 py-4 border-t border-white/10 shrink-0">
            <p className="text-xs text-white/30">
              {total} תמונות{selectedItem ? ` • נבחר: ${selectedItem.filename}` : ""}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-white/50 hover:text-white transition-colors"
              >
                ביטול
              </button>
              <button
                onClick={handleConfirmSelect}
                disabled={!selectedItem}
                className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-lg text-sm transition-colors"
              >
                <Check className="w-4 h-4" />
                בחר
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="מחיקת תמונה"
        message={`למחוק את "${deleteTarget?.filename}"? פעולה זו לא ניתנת לביטול.`}
        variant="danger"
        confirmLabel="מחק"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
