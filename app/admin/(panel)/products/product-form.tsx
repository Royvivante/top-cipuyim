"use client";

import { useState, useCallback, useMemo } from "react";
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
  Search,
  ChevronDown,
  ChevronRight,
  Minus,
  Image as ImageIcon,
} from "lucide-react";
import { MediaLibraryModal } from "@/app/admin/components/media-library-modal";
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
  sortOrder: number;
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
  sortOrder: 0,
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
  const [mediaOpen, setMediaOpen] = useState(false);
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

  function setVehicleCompat(entries: CompatEntry[]) {
    setForm((prev) => ({ ...prev, vehicleCompatibility: entries }));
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

        <div className="grid grid-cols-3 gap-4">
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
          <FormField label="SKU">
            <input
              type="text"
              value={form.sku}
              onChange={(e) => set("sku", e.target.value)}
              dir="ltr"
              className={inputClass}
            />
          </FormField>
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

          <div className="flex items-center gap-2">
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
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-3 text-sm text-white/60 transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              בחר מספריה
            </button>
          </div>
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
        <VehicleCompatPicker
          makes={vehicleMakes}
          models={vehicleModels}
          selected={form.vehicleCompatibility}
          onChange={setVehicleCompat}
        />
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

      <MediaLibraryModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(path, alt) => {
          setForm((prev) => ({
            ...prev,
            images: [...prev.images, { src: path, alt, sortOrder: prev.images.length }],
          }));
          setMediaOpen(false);
        }}
        folder="products"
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

// ── Vehicle Compatibility Picker (checkbox tree) ──

function VehicleCompatPicker({
  makes,
  models,
  selected,
  onChange,
}: {
  makes: VehicleMakeOption[];
  models: VehicleModelOption[];
  selected: CompatEntry[];
  onChange: (entries: CompatEntry[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Group models by make
  const modelsByMake = useMemo(() => {
    const map = new Map<string, VehicleModelOption[]>();
    for (const m of models) {
      const list = map.get(m.make_id) ?? [];
      list.push(m);
      map.set(m.make_id, list);
    }
    return map;
  }, [models]);

  // Set of selected model IDs for fast lookup
  const selectedModelIds = useMemo(
    () => new Set(selected.map((s) => s.modelId)),
    [selected]
  );

  // Filter makes by search
  const filteredMakes = useMemo(
    () =>
      search.trim()
        ? makes.filter((m) =>
            m.name.toLowerCase().includes(search.trim().toLowerCase())
          )
        : makes,
    [makes, search]
  );

  const totalModels = models.length;

  // Toggle expand/collapse for a make
  function toggleExpand(makeId: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(makeId)) next.delete(makeId);
      else next.add(makeId);
      return next;
    });
  }

  // Toggle a single model
  function toggleModel(model: VehicleModelOption) {
    if (selectedModelIds.has(model.id)) {
      onChange(selected.filter((s) => s.modelId !== model.id));
    } else {
      onChange([
        ...selected,
        {
          makeId: model.make_id,
          modelId: model.id,
          yearFrom: model.year_from,
          yearTo: model.year_to,
        },
      ]);
    }
  }

  // Toggle all models for a make
  function toggleMake(makeId: string) {
    const makeModels = modelsByMake.get(makeId) ?? [];
    const makeModelIds = new Set(makeModels.map((m) => m.id));
    const allChecked = makeModels.every((m) => selectedModelIds.has(m.id));

    if (allChecked) {
      // Remove all of this make's models
      onChange(selected.filter((s) => !makeModelIds.has(s.modelId)));
    } else {
      // Add missing models from this make
      const existing = selected.filter((s) => !makeModelIds.has(s.modelId));
      const newEntries = makeModels.map((m) => ({
        makeId: m.make_id,
        modelId: m.id,
        yearFrom: m.year_from,
        yearTo: m.year_to,
      }));
      onChange([...existing, ...newEntries]);
    }
  }

  // Toggle all vehicles
  function toggleAll() {
    if (selected.length === totalModels) {
      onChange([]);
    } else {
      onChange(
        models.map((m) => ({
          makeId: m.make_id,
          modelId: m.id,
          yearFrom: m.year_from,
          yearTo: m.year_to,
        }))
      );
    }
  }

  // Check state for a make
  function getMakeState(makeId: string): "none" | "some" | "all" {
    const makeModels = modelsByMake.get(makeId) ?? [];
    if (makeModels.length === 0) return "none";
    const checkedCount = makeModels.filter((m) =>
      selectedModelIds.has(m.id)
    ).length;
    if (checkedCount === 0) return "none";
    if (checkedCount === makeModels.length) return "all";
    return "some";
  }

  return (
    <div className="p-4 space-y-3">
      {/* Search + summary */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש יצרן..."
            className={inputClass + " pr-9"}
          />
        </div>
        <span className="text-xs text-white/40 whitespace-nowrap">
          {selected.length} דגמים נבחרו
        </span>
      </div>

      {/* Tree container */}
      <div className="max-h-96 overflow-y-auto border border-white/10 rounded-lg">
        {/* Master "All Vehicles" toggle */}
        <label className="flex items-center gap-3 px-3 py-2.5 bg-white/5 border-b border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
          <TreeCheckbox
            state={
              selected.length === 0
                ? "none"
                : selected.length === totalModels
                  ? "all"
                  : "some"
            }
            onClick={toggleAll}
          />
          <span className="text-sm font-semibold text-white">כל הרכבים</span>
          <span className="text-xs text-white/30">({totalModels} דגמים)</span>
        </label>

        {/* Makes */}
        {filteredMakes.map((make) => {
          const makeModels = modelsByMake.get(make.id) ?? [];
          const isExpanded = expanded.has(make.id);
          const state = getMakeState(make.id);

          return (
            <div key={make.id}>
              {/* Make row */}
              <div className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors border-b border-white/5">
                <button
                  type="button"
                  onClick={() => toggleExpand(make.id)}
                  className="p-0.5 text-white/30 hover:text-white/60"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                <TreeCheckbox
                  state={state}
                  onClick={() => toggleMake(make.id)}
                />
                <button
                  type="button"
                  onClick={() => toggleExpand(make.id)}
                  className="flex-1 text-right text-sm text-white/80 hover:text-white"
                >
                  {make.name}
                </button>
                <span className="text-xs text-white/25">
                  ({makeModels.length})
                </span>
              </div>

              {/* Models (expanded) */}
              {isExpanded && (
                <div className="bg-white/[0.02]">
                  {makeModels.map((model) => (
                    <label
                      key={model.id}
                      className="flex items-center gap-3 pr-12 pl-3 py-1.5 hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <TreeCheckbox
                        state={selectedModelIds.has(model.id) ? "all" : "none"}
                        onClick={() => toggleModel(model)}
                      />
                      <span className="text-sm text-white/70">
                        {model.name}
                      </span>
                      <span className="text-xs text-white/25 mr-auto" dir="ltr">
                        {model.year_from}–{model.year_to}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filteredMakes.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-white/30">
            לא נמצאו יצרנים
          </div>
        )}
      </div>
    </div>
  );
}

// ── Checkbox for the tree (supports none / some / all) ──

function TreeCheckbox({
  state,
  onClick,
}: {
  state: "none" | "some" | "all";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      className={`w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded border flex items-center justify-center transition-colors ${
        state === "all"
          ? "bg-green-500 border-green-500"
          : state === "some"
            ? "bg-white/20 border-white/40"
            : "bg-transparent border-white/20 hover:border-white/40"
      }`}
    >
      {state === "all" && <Check className="w-3 h-3 text-white" />}
      {state === "some" && <Minus className="w-3 h-3 text-white" />}
    </button>
  );
}
