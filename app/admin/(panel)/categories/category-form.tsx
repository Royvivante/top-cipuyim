"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Check,
  Upload,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { MediaLibraryModal } from "@/app/admin/components/media-library-modal";
import { createCategory, updateCategory } from "@/lib/actions/categories";
import type { CategoryInput } from "@/lib/validations";
import { uploadImage, deleteImage, replaceImage } from "@/lib/supabase/storage";
import { getImageUrl } from "@/lib/utils/image";

// ── Types ──

export interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  imagePath: string;
  sortOrder: number;
  isVisible: boolean;
  seoTitle: string;
  seoDescription: string;
}

interface CategoryFormProps {
  mode: "create" | "edit";
  categoryId?: string;
  initialData?: CategoryFormData;
}

const EMPTY_FORM: CategoryFormData = {
  name: "",
  slug: "",
  description: "",
  imagePath: "",
  sortOrder: 0,
  isVisible: true,
  seoTitle: "",
  seoDescription: "",
};

export function CategoryForm({
  mode,
  categoryId,
  initialData,
}: CategoryFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<CategoryFormData>(initialData ?? EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  function set<K extends keyof CategoryFormData>(
    key: K,
    value: CategoryFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  // ── Image handling ──

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploading(true);

      let result;
      if (form.imagePath) {
        // Replace existing image
        result = await replaceImage(form.imagePath, file, "categories");
      } else {
        result = await uploadImage(file, "categories");
      }

      if ("path" in result) {
        setForm((prev) => ({ ...prev, imagePath: result.path }));
        setSaved(false);
      } else {
        console.error("Image upload failed:", result.error);
        setError("שגיאה בהעלאת התמונה");
      }

      setUploading(false);
      e.target.value = "";
    },
    [form.imagePath]
  );

  async function removeImage() {
    if (form.imagePath) {
      await deleteImage(form.imagePath);
    }
    set("imagePath", "");
  }

  // ── Save ──

  async function handleSave() {
    setSaving(true);
    setError("");

    if (!form.name.trim()) {
      setError("שם הקטגוריה חובה");
      setSaving(false);
      return;
    }
    if (!form.slug.trim()) {
      setError("Slug חובה");
      setSaving(false);
      return;
    }
    if (!/^[a-z0-9-]+$/.test(form.slug)) {
      setError("Slug חייב להכיל רק אותיות קטנות באנגלית, מספרים ומקפים");
      setSaving(false);
      return;
    }

    const payload: CategoryInput = { ...form };

    const result =
      mode === "edit" && categoryId
        ? await updateCategory(categoryId, payload)
        : await createCategory(payload);

    if (result.success) {
      setSaved(true);
      if (mode === "create") {
        router.push(`/admin/categories/${result.id}`);
      } else {
        router.refresh();
        setTimeout(() => setSaved(false), 3000);
      }
    } else {
      setError(result.error ?? "שגיאה בשמירה");
    }

    setSaving(false);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* ── Basic Info ── */}
      <FormSection title="פרטים בסיסיים">
        <FormField label="שם הקטגוריה *">
          <input
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
            placeholder="שם הקטגוריה"
          />
        </FormField>

        <FormField label="Slug *">
          <input
            type="text"
            value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            dir="ltr"
            className={inputClass}
            placeholder="category-slug"
          />
        </FormField>

        <FormField label="תיאור">
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className={inputClass + " min-h-[80px] resize-y"}
            rows={3}
            placeholder="תיאור הקטגוריה"
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="סדר הצגה">
            <input
              type="number"
              value={form.sortOrder}
              onChange={(e) => set("sortOrder", Number(e.target.value))}
              dir="ltr"
              className={inputClass}
              min={0}
            />
          </FormField>

          <FormField label="נראות">
            <div className="pt-2">
              <ToggleSwitch
                checked={form.isVisible}
                onChange={(v) => set("isVisible", v)}
                label={form.isVisible ? "גלוי" : "מוסתר"}
              />
            </div>
          </FormField>
        </div>
      </FormSection>

      {/* ── Image ── */}
      <FormSection title="תמונה">
        <div className="p-4 space-y-3">
          {form.imagePath ? (
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImageUrl(form.imagePath)}
                alt={form.name || "תמונת קטגוריה"}
                className="w-32 h-32 object-cover rounded-lg"
              />
              <div className="flex flex-col gap-2">
                <label className="inline-flex items-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-white/60 transition-colors">
                  {uploading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Upload className="w-3 h-3" />
                  )}
                  {uploading ? "מחליף..." : "החלף תמונה"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={removeImage}
                  className="inline-flex items-center gap-2 text-xs text-white/40 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  הסר תמונה
                </button>
                <button
                  type="button"
                  onClick={() => setMediaOpen(true)}
                  className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-white/60 transition-colors"
                >
                  <ImageIcon className="w-3 h-3" />
                  בחר מספריה
                </button>
              </div>
            </div>
          ) : (
            <>
              <label className="flex flex-col items-center justify-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-lg px-4 py-8 text-sm text-white/40 transition-colors">
                {uploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <ImageIcon className="w-6 h-6" />
                )}
                {uploading ? "מעלה..." : "לחצו להעלאת תמונה"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-white/60 transition-colors"
              >
                <ImageIcon className="w-3 h-3" />
                בחר מספריה
              </button>
            </>
          )}
        </div>
      </FormSection>

      {/* ── SEO ── */}
      <FormSection title="SEO">
        <FormField label="כותרת SEO">
          <input
            type="text"
            value={form.seoTitle}
            onChange={(e) => set("seoTitle", e.target.value)}
            className={inputClass}
            placeholder="כותרת לתוצאות חיפוש"
          />
        </FormField>
        <FormField label="תיאור SEO">
          <textarea
            value={form.seoDescription}
            onChange={(e) => set("seoDescription", e.target.value)}
            className={inputClass + " min-h-[60px] resize-y"}
            rows={2}
            placeholder="תיאור לתוצאות חיפוש"
          />
        </FormField>
      </FormSection>

      {/* ── Save bar ── */}
      <div className="sticky bottom-0 bg-[#0a0a0a]/90 backdrop-blur-sm border-t border-white/10 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {saved && (
            <p className="flex items-center gap-1.5 text-sm text-green-400">
              <Check className="w-4 h-4" />
              נשמר בהצלחה
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/categories")}
            className="px-4 py-2.5 text-sm text-white/60 hover:text-white transition-colors"
          >
            חזרה
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving
              ? "שומר..."
              : mode === "create"
                ? "צור קטגוריה"
                : "שמור שינויים"}
          </button>
        </div>
      </div>

      <MediaLibraryModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(path) => { set("imagePath", path); setMediaOpen(false); }}
        folder="categories"
      />
    </div>
  );
}

// ── Sub-components ──

const inputClass =
  "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors";

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      <div className="px-4 py-3 bg-white/5 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div className="divide-y divide-white/5">{children}</div>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3 space-y-1">
      <label className="text-xs text-white/50 font-medium">{label}</label>
      {children}
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2"
    >
      <div
        className={`w-8 h-5 rounded-full transition-colors relative ${
          checked ? "bg-brand-orange" : "bg-white/10"
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-0.5" : "translate-x-3.5"
          }`}
        />
      </div>
      <span className="text-sm text-white/70">{label}</span>
    </button>
  );
}
