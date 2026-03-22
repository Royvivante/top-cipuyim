"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Check,
  Trash2,
  Plus,
  Upload,
  GripVertical,
  X,
} from "lucide-react";
import { createProduct, updateProduct } from "@/lib/actions/products";
import type { ProductInput } from "@/lib/validations";
import { uploadImage, deleteImage } from "@/lib/supabase/storage";
import { getImageUrl } from "@/lib/utils/image";

// ── Types ──

interface CategoryOption {
  id: string;
  name: string;
}

interface VehicleMakeOption {
  id: string;
  name: string;
}

interface VehicleModelOption {
  id: string;
  make_id: string;
  name: string;
  year_from: number;
  year_to: number;
}

interface ImageItem {
  src: string;
  alt: string;
  sortOrder: number;
}

interface CompatEntry {
  makeId: string;
  modelId: string;
  yearFrom: number;
  yearTo: number;
}

export interface ProductFormData {
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  salePrice: number | null;
  stock: number;
  categoryId: string;
  brand: string;
  requiresInstallation: boolean;
  deliveryDays: string;
  sku: string;
  tags: string[];
  isBestSeller: boolean;
  isNew: boolean;
  isVisible: boolean;
  seoTitle: string;
  seoDescription: string;
  images: ImageItem[];
  vehicleCompatibility: CompatEntry[];
}

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initialData?: ProductFormData;
  categories: CategoryOption[];
  vehicleMakes: VehicleMakeOption[];
  vehicleModels: VehicleModelOption[];
}

const EMPTY_FORM: ProductFormData = {
  name: "",
  slug: "",
  shortDescription: "",
  fullDescription: "",
  price: 0,
  salePrice: null,
  stock: 0,
  categoryId: "",
  brand: "",
  requiresInstallation: false,
  deliveryDays: "3-5 ימי עסקים",
  sku: "",
  tags: [],
  isBestSeller: false,
  isNew: true,
  isVisible: true,
  seoTitle: "",
  seoDescription: "",
  images: [],
  vehicleCompatibility: [],
};

export function ProductForm({
  mode,
  productId,
  initialData,
  categories,
  vehicleMakes,
  vehicleModels,
}: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(initialData ?? EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState("");

  // ── Field updaters ──

  function set<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  // ── Image handling ──

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      setUploading(true);
      const newImages: ImageItem[] = [];
      const startOrder = form.images.length;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const result = await uploadImage(file, "products");
        if ("path" in result) {
          newImages.push({
            src: result.path,
            alt: file.name.replace(/\.[^.]+$/, ""),
            sortOrder: startOrder + i,
          });
        } else {
          console.error("Image upload failed:", result.error);
        }
      }

      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages],
      }));
      setUploading(false);
      setSaved(false);

      // Reset the file input
      e.target.value = "";
    },
    [form.images.length]
  );

  async function removeImage(index: number) {
    const img = form.images[index];
    // Delete from storage
    await deleteImage(img.src);

    setForm((prev) => ({
      ...prev,
      images: prev.images
        .filter((_, i) => i !== index)
        .map((img, i) => ({ ...img, sortOrder: i })),
    }));
    setSaved(false);
  }

  function updateImageAlt(index: number, alt: string) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) =>
        i === index ? { ...img, alt } : img
      ),
    }));
    setSaved(false);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= form.images.length) return;

    setForm((prev) => {
      const images = [...prev.images];
      [images[index], images[newIndex]] = [images[newIndex], images[index]];
      return {
        ...prev,
        images: images.map((img, i) => ({ ...img, sortOrder: i })),
      };
    });
    setSaved(false);
  }

  // ── Tags handling ──

  function addTag() {
    const tag = tagInput.trim();
    if (!tag || form.tags.includes(tag)) return;
    set("tags", [...form.tags, tag]);
    setTagInput("");
  }

  function removeTag(tag: string) {
    set(
      "tags",
      form.tags.filter((t) => t !== tag)
    );
  }

  // ── Vehicle compatibility ──

  function addCompat(entry: CompatEntry) {
    setForm((prev) => ({
      ...prev,
      vehicleCompatibility: [...prev.vehicleCompatibility, entry],
    }));
    setSaved(false);
  }

  function removeCompat(index: number) {
    setForm((prev) => ({
      ...prev,
      vehicleCompatibility: prev.vehicleCompatibility.filter((_, i) => i !== index),
    }));
    setSaved(false);
  }

  // ── Save ──

  async function handleSave() {
    setSaving(true);
    setError("");

    if (!form.name.trim()) {
      setError("שם המוצר חובה");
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
    if (!form.categoryId) {
      setError("יש לבחור קטגוריה");
      setSaving(false);
      return;
    }
    if (!form.sku.trim()) {
      setError("SKU חובה");
      setSaving(false);
      return;
    }
    if (form.price <= 0) {
      setError("המחיר חייב להיות גדול מ-0");
      setSaving(false);
      return;
    }

    const payload: ProductInput = {
      ...form,
      salePrice: form.salePrice && form.salePrice > 0 ? form.salePrice : null,
    };

    const result =
      mode === "edit" && productId
        ? await updateProduct(productId, payload)
        : await createProduct(payload);

    if (result.success) {
      setSaved(true);
      if (mode === "create") {
        router.push(`/admin/products/${result.id}`);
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
    <div className="space-y-6 max-w-3xl">
      {/* ── Basic Info ── */}
      <FormSection title="פרטים בסיסיים">
        <FormField label="שם המוצר *">
          <input
            type="text"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
            placeholder="שם המוצר"
          />
        </FormField>

        <FormField label="Slug *">
          <input
            type="text"
            value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            dir="ltr"
            className={inputClass}
            placeholder="product-slug"
          />
        </FormField>

        <FormField label="תיאור קצר">
          <textarea
            value={form.shortDescription}
            onChange={(e) => set("shortDescription", e.target.value)}
            className={inputClass + " min-h-[60px] resize-y"}
            rows={2}
          />
        </FormField>

        <FormField label="תיאור מלא">
          <textarea
            value={form.fullDescription}
            onChange={(e) => set("fullDescription", e.target.value)}
            className={inputClass + " min-h-[100px] resize-y"}
            rows={4}
          />
        </FormField>

        <FormField label="קטגוריה *">
          <select
            value={form.categoryId}
            onChange={(e) => set("categoryId", e.target.value)}
            className={inputClass}
          >
            <option value="">בחר קטגוריה</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="מחיר (₪) *">
            <input
              type="number"
              value={form.price || ""}
              onChange={(e) => set("price", Number(e.target.value))}
              dir="ltr"
              className={inputClass}
              min={0}
              step={0.01}
            />
          </FormField>
          <FormField label="מחיר מבצע (₪)">
            <input
              type="number"
              value={form.salePrice ?? ""}
              onChange={(e) =>
                set("salePrice", e.target.value ? Number(e.target.value) : null)
              }
              dir="ltr"
              className={inputClass}
              min={0}
              step={0.01}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="מלאי">
            <input
              type="number"
              value={form.stock}
              onChange={(e) => set("stock", Number(e.target.value))}
              dir="ltr"
              className={inputClass}
              min={0}
            />
          </FormField>
          <FormField label="SKU *">
            <input
              type="text"
              value={form.sku}
              onChange={(e) => set("sku", e.target.value)}
              dir="ltr"
              className={inputClass}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="מותג">
            <input
              type="text"
              value={form.brand}
              onChange={(e) => set("brand", e.target.value)}
              className={inputClass}
            />
          </FormField>
          <FormField label="ימי משלוח">
            <input
              type="text"
              value={form.deliveryDays}
              onChange={(e) => set("deliveryDays", e.target.value)}
              className={inputClass}
            />
          </FormField>
        </div>
      </FormSection>

      {/* ── Flags ── */}
      <FormSection title="סטטוס">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-4 py-3">
          <ToggleCheckbox
            label="גלוי"
            checked={form.isVisible}
            onChange={(v) => set("isVisible", v)}
          />
          <ToggleCheckbox
            label="חדש"
            checked={form.isNew}
            onChange={(v) => set("isNew", v)}
          />
          <ToggleCheckbox
            label="נמכר ביותר"
            checked={form.isBestSeller}
            onChange={(v) => set("isBestSeller", v)}
          />
          <ToggleCheckbox
            label="דורש התקנה"
            checked={form.requiresInstallation}
            onChange={(v) => set("requiresInstallation", v)}
          />
        </div>
      </FormSection>

      {/* ── Images ── */}
      <FormSection title="תמונות">
        <div className="p-4 space-y-3">
          {form.images.length > 0 && (
            <div className="space-y-2">
              {form.images.map((img, i) => (
                <div
                  key={img.src}
                  className="flex items-center gap-3 bg-white/5 rounded-lg p-2"
                >
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveImage(i, -1)}
                      disabled={i === 0}
                      className="text-white/30 hover:text-white disabled:opacity-20 text-xs"
                    >
                      ▲
                    </button>
                    <GripVertical className="w-3 h-3 text-white/20" />
                    <button
                      type="button"
                      onClick={() => moveImage(i, 1)}
                      disabled={i === form.images.length - 1}
                      className="text-white/30 hover:text-white disabled:opacity-20 text-xs"
                    >
                      ▼
                    </button>
                  </div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getImageUrl(img.src)}
                    alt={img.alt}
                    className="w-16 h-16 object-cover rounded shrink-0"
                  />

                  <input
                    type="text"
                    value={img.alt}
                    onChange={(e) => updateImageAlt(i, e.target.value)}
                    placeholder="טקסט חלופי"
                    className="flex-1 bg-transparent border-b border-white/10 focus:border-brand-orange text-sm text-white py-1 outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="p-1.5 rounded hover:bg-red-500/20 transition-colors"
                    title="הסר תמונה"
                  >
                    <Trash2 className="w-4 h-4 text-white/30 hover:text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="inline-flex items-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-lg px-4 py-3 text-sm text-white/60 transition-colors">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploading ? "מעלה..." : "העלאת תמונות"}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </FormSection>

      {/* ── Tags ── */}
      <FormSection title="תגיות">
        <div className="p-4 space-y-3">
          {form.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 bg-white/10 text-white text-xs px-2.5 py-1 rounded-full"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-red-400 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="הוסף תגית..."
              className={inputClass + " flex-1"}
            />
            <button
              type="button"
              onClick={addTag}
              disabled={!tagInput.trim()}
              className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white disabled:opacity-30 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </FormSection>

      {/* ── Vehicle Compatibility ── */}
      <FormSection title="תאימות לרכב">
        <div className="p-4 space-y-3">
          {form.vehicleCompatibility.length > 0 && (
            <div className="space-y-2">
              {form.vehicleCompatibility.map((vc, i) => {
                const make = vehicleMakes.find((m) => m.id === vc.makeId);
                const model = vehicleModels.find((m) => m.id === vc.modelId);
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white/5 rounded-lg px-3 py-2 text-sm"
                  >
                    <span className="text-white">
                      {make?.name ?? "—"} {model?.name ?? "—"}
                    </span>
                    <span className="text-white/40" dir="ltr">
                      {vc.yearFrom}–{vc.yearTo}
                    </span>
                    <div className="flex-1" />
                    <button
                      type="button"
                      onClick={() => removeCompat(i)}
                      className="p-1 rounded hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <CompatAdder
            makes={vehicleMakes}
            models={vehicleModels}
            onAdd={addCompat}
          />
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
            onClick={() => router.push("/admin/products")}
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
                ? "צור מוצר"
                : "שמור שינויים"}
          </button>
        </div>
      </div>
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

function ToggleCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        className={`w-8 h-5 rounded-full transition-colors relative ${
          checked ? "bg-brand-orange" : "bg-white/10"
        }`}
        onClick={() => onChange(!checked)}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-0.5" : "translate-x-3.5"
          }`}
        />
      </div>
      <span className="text-sm text-white/70">{label}</span>
    </label>
  );
}

// ── Vehicle Compatibility Adder ──

function CompatAdder({
  makes,
  models,
  onAdd,
}: {
  makes: VehicleMakeOption[];
  models: VehicleModelOption[];
  onAdd: (entry: CompatEntry) => void;
}) {
  const [makeId, setMakeId] = useState("");
  const [modelId, setModelId] = useState("");
  const [yearFrom, setYearFrom] = useState<number>(2015);
  const [yearTo, setYearTo] = useState<number>(2025);

  const filteredModels = models.filter((m) => m.make_id === makeId);

  function handleAdd() {
    if (!makeId || !modelId) return;
    onAdd({ makeId, modelId, yearFrom, yearTo });
    setMakeId("");
    setModelId("");
  }

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="space-y-1">
        <label className="text-xs text-white/40">יצרן</label>
        <select
          value={makeId}
          onChange={(e) => {
            setMakeId(e.target.value);
            setModelId("");
          }}
          className={inputClass + " w-36"}
        >
          <option value="">בחר יצרן</option>
          {makes.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-white/40">דגם</label>
        <select
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          disabled={!makeId}
          className={inputClass + " w-36"}
        >
          <option value="">בחר דגם</option>
          {filteredModels.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-white/40">משנה</label>
        <input
          type="number"
          value={yearFrom}
          onChange={(e) => setYearFrom(Number(e.target.value))}
          dir="ltr"
          className={inputClass + " w-20"}
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-white/40">עד שנה</label>
        <input
          type="number"
          value={yearTo}
          onChange={(e) => setYearTo(Number(e.target.value))}
          dir="ltr"
          className={inputClass + " w-20"}
        />
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={!makeId || !modelId}
        className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white disabled:opacity-30 transition-colors"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}
