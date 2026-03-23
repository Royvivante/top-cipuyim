"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Check, Upload, Trash2, Image as ImageIcon, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  createGalleryItem,
  updateGalleryItem,
  suggestGalleryContent,
} from "@/lib/actions/gallery";
import { MediaLibraryModal } from "@/app/admin/components/media-library-modal";
import { uploadImage, replaceImage, deleteImage } from "@/lib/supabase/storage";
import { getImageUrl } from "@/lib/utils/image";
import { SERVICE_TYPES, type ServiceType } from "@/lib/validations";

const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  general: "כללי",
  ppf: "PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface GalleryFormData {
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

function ImageField({
  label,
  path,
  onUpload,
  onDelete,
  uploading,
  onLibraryClick,
}: {
  label: string;
  path: string;
  onUpload: (file: File) => void;
  onDelete: () => void;
  uploading: boolean;
  onLibraryClick?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <label className="block text-sm text-white/60 mb-1">{label}</label>
      {path ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getImageUrl(path)}
            alt={label}
            className="w-40 h-28 object-cover rounded-lg border border-white/10"
          />
          <div className="absolute top-1 left-1 flex gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="p-1 bg-black/60 rounded hover:bg-black/80 transition-colors"
              title="החלף"
            >
              <Upload className="w-3 h-3 text-white" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="p-1 bg-black/60 rounded hover:bg-red-500/80 transition-colors"
              title="מחק"
            >
              <Trash2 className="w-3 h-3 text-white" />
            </button>
            {onLibraryClick && (
              <button
                type="button"
                onClick={onLibraryClick}
                className="p-1 bg-black/60 rounded hover:bg-brand-orange/80 transition-colors"
                title="בחר מספריה"
              >
                <ImageIcon className="w-3 h-3 text-white" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-40 h-28 border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center gap-1 hover:border-brand-orange transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
            ) : (
              <>
                <Upload className="w-5 h-5 text-white/30" />
                <span className="text-xs text-white/30">העלאה</span>
              </>
            )}
          </button>
          {onLibraryClick && (
            <button
              type="button"
              onClick={onLibraryClick}
              className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-brand-orange transition-colors"
            >
              <ImageIcon className="w-3 h-3" />
              בחר מספריה
            </button>
          )}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function GalleryForm({
  mode,
  id,
  initial,
}: {
  mode: "create" | "edit";
  id?: string;
  initial?: GalleryFormData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [mediaField, setMediaField] = useState<"imagePath" | "beforeImagePath" | "afterImagePath" | null>(null);

  const [suggesting, setSuggesting] = useState(false);

  const [form, setForm] = useState<GalleryFormData>(
    initial ?? {
      type: "before_after",
      title: "",
      description: "",
      imagePath: "",
      beforeImagePath: "",
      afterImagePath: "",
      beforeLabel: "לפני",
      afterLabel: "אחרי",
      sortOrder: 0,
      isVisible: true,
      serviceType: "general",
      isFeatured: false,
      isPinned: false,
      vehicleInfo: "",
    }
  );

  function update(field: keyof GalleryFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleImageUpload(
    field: "imagePath" | "beforeImagePath" | "afterImagePath",
    file: File
  ) {
    setUploading(field);
    const currentPath = form[field];
    const result = currentPath
      ? await replaceImage(currentPath, file, "gallery")
      : await uploadImage(file, "gallery");

    if ("error" in result) {
      setError(result.error);
    } else {
      update(field, result.path);
    }
    setUploading(null);
  }

  async function handleImageDelete(
    field: "imagePath" | "beforeImagePath" | "afterImagePath"
  ) {
    const currentPath = form[field];
    if (currentPath) {
      await deleteImage(currentPath);
    }
    update(field, "");
  }

  async function handleAiSuggest() {
    setSuggesting(true);
    setError(null);
    const result = await suggestGalleryContent(form.serviceType, form.vehicleInfo);
    setSuggesting(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    update("title", result.title);
    update("description", result.description);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);

    const input = {
      type: form.type,
      title: form.title,
      description: form.description,
      imagePath: form.imagePath,
      beforeImagePath: form.beforeImagePath,
      afterImagePath: form.afterImagePath,
      beforeLabel: form.beforeLabel,
      afterLabel: form.afterLabel,
      sortOrder: form.sortOrder,
      isVisible: form.isVisible,
      serviceType: form.serviceType,
      isFeatured: form.isFeatured,
      isPinned: form.isPinned,
      vehicleInfo: form.vehicleInfo,
    };

    const result =
      mode === "create"
        ? await createGalleryItem(input)
        : await updateGalleryItem(id!, input);

    setSaving(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSaved(true);
    if (mode === "create") {
      router.push("/admin/gallery");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/gallery"
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-white/50" />
        </Link>
        <h2 className="text-xl font-bold text-white">
          {mode === "create" ? "פריט גלריה חדש" : "עריכת פריט גלריה"}
        </h2>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="space-y-8 max-w-2xl">
        {/* Type selector */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            סוג פריט
          </h3>
          <div className="flex gap-2">
            {(["before_after", "single"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => update("type", t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.type === t
                    ? "bg-brand-orange text-white"
                    : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10"
                }`}
              >
                {t === "before_after" ? "לפני / אחרי" : "תמונה בודדת"}
              </button>
            ))}
          </div>
        </section>

        {/* Basic info */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            פרטים
          </h3>

          <div>
            <label className="block text-sm text-white/60 mb-1">כותרת</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">תיאור</label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors resize-y"
            />
          </div>

          <button
            type="button"
            onClick={handleAiSuggest}
            disabled={suggesting}
            className="inline-flex items-center gap-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-medium px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {suggesting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            הצע עם AI
          </button>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">סוג שירות</label>
              <select
                value={form.serviceType}
                onChange={(e) => update("serviceType", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
              >
                {SERVICE_TYPES.map((st) => (
                  <option key={st} value={st} className="bg-[#1a1a1a]">
                    {SERVICE_TYPE_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">פרטי רכב</label>
              <input
                type="text"
                value={form.vehicleInfo}
                onChange={(e) => update("vehicleInfo", e.target.value)}
                placeholder="לדוגמה: GMC Sierra 2024"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors placeholder:text-white/20"
              />
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            תמונות
          </h3>

          {form.type === "single" ? (
            <ImageField
              label="תמונה"
              path={form.imagePath}
              onUpload={(file) => handleImageUpload("imagePath", file)}
              onDelete={() => handleImageDelete("imagePath")}
              uploading={uploading === "imagePath"}
              onLibraryClick={() => setMediaField("imagePath")}
            />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <ImageField
                  label='תמונת "לפני" *'
                  path={form.beforeImagePath}
                  onUpload={(file) =>
                    handleImageUpload("beforeImagePath", file)
                  }
                  onDelete={() => handleImageDelete("beforeImagePath")}
                  uploading={uploading === "beforeImagePath"}
                  onLibraryClick={() => setMediaField("beforeImagePath")}
                />
                <ImageField
                  label='תמונת "אחרי" *'
                  path={form.afterImagePath}
                  onUpload={(file) =>
                    handleImageUpload("afterImagePath", file)
                  }
                  onDelete={() => handleImageDelete("afterImagePath")}
                  uploading={uploading === "afterImagePath"}
                  onLibraryClick={() => setMediaField("afterImagePath")}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">
                    תווית &quot;לפני&quot;
                  </label>
                  <input
                    type="text"
                    value={form.beforeLabel}
                    onChange={(e) => update("beforeLabel", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">
                    תווית &quot;אחרי&quot;
                  </label>
                  <input
                    type="text"
                    value={form.afterLabel}
                    onChange={(e) => update("afterLabel", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Settings */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            הגדרות
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-1">
                סדר מיון
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  update("sortOrder", parseInt(e.target.value) || 0)
                }
                className="w-24 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
              />
            </div>

            <div className="flex flex-col gap-3 pt-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => update("isVisible", !form.isVisible)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    form.isVisible ? "bg-green-500" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                      form.isVisible ? "left-0.5" : "left-5"
                    }`}
                  />
                </button>
                <label className="text-sm text-white/60">נראה באתר</label>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => update("isFeatured", !form.isFeatured)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    form.isFeatured ? "bg-brand-orange" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                      form.isFeatured ? "left-0.5" : "left-5"
                    }`}
                  />
                </button>
                <label className="text-sm text-white/60">מודגש (גדול יותר בגריד)</label>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => update("isPinned", !form.isPinned)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    form.isPinned ? "bg-purple-500" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                      form.isPinned ? "left-0.5" : "left-5"
                    }`}
                  />
                </button>
                <label className="text-sm text-white/60">נעוץ (מופיע ראשון)</label>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Save bar */}
      <div className="sticky bottom-0 bg-[#0a0a0a]/90 backdrop-blur-sm border-t border-white/10 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-white/40">
          {saved && (
            <>
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-green-400">נשמר</span>
            </>
          )}
        </div>
        <button
          onClick={handleSave}
          disabled={saving || !!uploading}
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-6 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "צור פריט" : "שמור שינויים"}
        </button>
      </div>

      <MediaLibraryModal
        isOpen={!!mediaField}
        onClose={() => setMediaField(null)}
        onSelect={(path) => { if (mediaField) { update(mediaField, path); } setMediaField(null); }}
        folder="gallery"
      />
    </div>
  );
}
