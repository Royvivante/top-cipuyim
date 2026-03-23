"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Check,
  Upload,
  Trash2,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Minus,
  Search,
  Image as ImageIcon,
} from "lucide-react";
import { createProduct } from "@/lib/actions/products";
import type { ProductInput } from "@/lib/validations";
import { uploadImage, deleteImage } from "@/lib/supabase/storage";
import { getImageUrl } from "@/lib/utils/image";
import { MediaLibraryModal } from "@/app/admin/components/media-library-modal";

// Re-use types from product-form
interface CategoryOption { id: string; name: string; }
interface VehicleMakeOption { id: string; name: string; }
interface VehicleModelOption { id: string; make_id: string; name: string; year_from: number; year_to: number; }
interface ImageItem { src: string; alt: string; sortOrder: number; }
interface CompatEntry { makeId: string; modelId: string; yearFrom: number; yearTo: number; }

interface ProductFormData {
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

interface ProductWizardProps {
  categories: CategoryOption[];
  vehicleMakes: VehicleMakeOption[];
  vehicleModels: VehicleModelOption[];
}

const EMPTY_FORM: ProductFormData = {
  name: "", slug: "", shortDescription: "", fullDescription: "",
  price: 0, salePrice: null, stock: 0, categoryId: "", brand: "",
  requiresInstallation: false, deliveryDays: "3-5 ימי עסקים", sku: "",
  tags: [], isBestSeller: false, isNew: true, isVisible: true, sortOrder: 0,
  seoTitle: "", seoDescription: "", images: [], vehicleCompatibility: [],
};

const STEPS = [
  { label: "פרטים בסיסיים", num: 1 },
  { label: "תמונות ותאימות", num: 2 },
  { label: "SEO ופרסום", num: 3 },
];

const inputClass = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors";

export function ProductWizard({ categories, vehicleMakes, vehicleModels }: ProductWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<ProductFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [mediaOpen, setMediaOpen] = useState(false);

  function set<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // Step 1 validation
  function validateStep1(): string | null {
    if (!form.name.trim()) return "שם המוצר חובה";
    if (!form.slug.trim()) return "Slug חובה";
    if (!/^[a-z0-9-]+$/.test(form.slug)) return "Slug חייב להכיל רק אותיות קטנות באנגלית, מספרים ומקפים";
    if (!form.categoryId) return "יש לבחור קטגוריה";
    // SKU is optional
    if (form.price <= 0) return "המחיר חייב להיות גדול מ-0";
    return null;
  }

  function goNext() {
    if (step === 1) {
      const err = validateStep1();
      if (err) { setError(err); return; }
    }
    setError("");
    setStep((s) => Math.min(3, s + 1));
  }

  function goBack() {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  }

  // Image handling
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
          newImages.push({ src: result.path, alt: file.name.replace(/\.[^.]+$/, ""), sortOrder: startOrder + i });
        }
      }

      setForm((prev) => ({ ...prev, images: [...prev.images, ...newImages] }));
      setUploading(false);
      e.target.value = "";
    },
    [form.images.length]
  );

  async function removeImage(index: number) {
    const img = form.images[index];
    await deleteImage(img.src);
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index).map((img, i) => ({ ...img, sortOrder: i })),
    }));
  }

  // Tags
  function addTag() {
    const tag = tagInput.trim();
    if (!tag || form.tags.includes(tag)) return;
    set("tags", [...form.tags, tag]);
    setTagInput("");
  }

  function removeTag(tag: string) {
    set("tags", form.tags.filter((t) => t !== tag));
  }

  // Save
  async function handleSave() {
    setSaving(true);
    setError("");

    const payload: ProductInput = {
      ...form,
      salePrice: form.salePrice && form.salePrice > 0 ? form.salePrice : null,
    };

    const result = await createProduct(payload);

    if (result.success) {
      router.push(`/admin/products/${result.id}`);
    } else {
      setError(result.error ?? "שגיאה בשמירה");
    }
    setSaving(false);
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step > s.num ? "bg-green-500 text-white" :
                step === s.num ? "bg-brand-orange text-white" :
                "bg-white/10 text-white/40"
              }`}>
                {step > s.num ? <Check className="w-4 h-4" /> : s.num}
              </div>
              <span className={`text-[10px] mt-1 ${step === s.num ? "text-brand-orange" : "text-white/40"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-16 h-0.5 mx-2 mt-[-14px] ${step > s.num ? "bg-green-500" : "bg-white/10"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-4 rounded-xl border border-white/10 p-5">
          <h3 className="text-sm font-semibold text-white border-b border-white/10 pb-2">פרטים בסיסיים</h3>

          <div className="space-y-1">
            <label className="text-xs text-white/50">שם המוצר *</label>
            <input type="text" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputClass} placeholder="שם המוצר" />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">Slug *</label>
            <input type="text" value={form.slug} onChange={(e) => set("slug", e.target.value)} dir="ltr" className={inputClass} placeholder="product-slug" />
            <p className="text-[10px] text-white/30">מזהה ייחודי בכתובת URL — רק אנגלית קטנה ומקפים</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">תיאור קצר</label>
            <textarea value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} className={inputClass + " min-h-[60px] resize-y"} rows={2} />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">תיאור מלא</label>
            <textarea value={form.fullDescription} onChange={(e) => set("fullDescription", e.target.value)} className={inputClass + " min-h-[100px] resize-y"} rows={4} />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">קטגוריה *</label>
            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={inputClass}>
              <option value="">בחר קטגוריה</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-white/50">מחיר (₪) *</label>
              <input type="number" value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))} dir="ltr" className={inputClass} min={0} step={0.01} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">מחיר מבצע (₪)</label>
              <input type="number" value={form.salePrice ?? ""} onChange={(e) => set("salePrice", e.target.value ? Number(e.target.value) : null)} dir="ltr" className={inputClass} min={0} step={0.01} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-white/50">מלאי</label>
              <input type="number" value={form.stock} onChange={(e) => set("stock", Number(e.target.value))} dir="ltr" className={inputClass} min={0} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">SKU</label>
              <input type="text" value={form.sku} onChange={(e) => set("sku", e.target.value)} dir="ltr" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-white/50">מותג</label>
              <input type="text" value={form.brand} onChange={(e) => set("brand", e.target.value)} className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-white/50">סדר הצגה</label>
              <input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} dir="ltr" className={inputClass} min={0} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">ימי משלוח</label>
            <input type="text" value={form.deliveryDays} onChange={(e) => set("deliveryDays", e.target.value)} className={inputClass} />
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            {[
              { key: "isVisible" as const, label: "גלוי" },
              { key: "isNew" as const, label: "חדש" },
              { key: "isBestSeller" as const, label: "רב מכר" },
              { key: "requiresInstallation" as const, label: "דורש התקנה" },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => set(key, !form[key])}
                  className={`w-8 h-5 rounded-full transition-colors relative cursor-pointer ${form[key] ? "bg-brand-orange" : "bg-white/10"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${form[key] ? "translate-x-0.5" : "translate-x-3.5"}`} />
                </div>
                <span className="text-xs text-white/60">{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Images & Tags */}
      {step === 2 && (
        <div className="space-y-4 rounded-xl border border-white/10 p-5">
          <h3 className="text-sm font-semibold text-white border-b border-white/10 pb-2">תמונות ותאימות</h3>

          {/* Images */}
          <div className="space-y-3">
            <label className="text-xs text-white/50">תמונות</label>
            <div className="grid grid-cols-4 gap-3">
              {form.images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getImageUrl(img.src)} alt={img.alt} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-1 left-1 p-1 bg-black/60 rounded opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
                  >
                    <Trash2 className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-lg px-4 py-3 text-xs text-white/40 transition-colors">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {uploading ? "מעלה..." : "העלאת תמונות"}
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-3 text-xs text-white/40 transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                בחר מספריה
              </button>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-xs text-white/50">תגיות</label>
            <div className="flex flex-wrap gap-1.5">
              {form.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1 bg-white/10 rounded px-2 py-1 text-xs text-white/70">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-400">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                className={inputClass + " flex-1"}
                placeholder="הוסף תגית..."
              />
              <button type="button" onClick={addTag} className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/50 hover:text-white transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Vehicle Compatibility */}
          <div className="space-y-2">
            <label className="text-xs text-white/50">תאימות לרכב</label>
            <WizardVehiclePicker
              makes={vehicleMakes}
              models={vehicleModels}
              selected={form.vehicleCompatibility}
              onChange={(entries) => set("vehicleCompatibility", entries)}
            />
          </div>
        </div>
      )}

      {/* Step 3: SEO */}
      {step === 3 && (
        <div className="space-y-4 rounded-xl border border-white/10 p-5">
          <h3 className="text-sm font-semibold text-white border-b border-white/10 pb-2">SEO ופרסום</h3>

          <div className="space-y-1">
            <label className="text-xs text-white/50">כותרת SEO</label>
            <input type="text" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} placeholder="כותרת לתוצאות חיפוש" />
            <p className="text-[10px] text-white/30">כותרת שתוצג בתוצאות חיפוש של גוגל</p>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-white/50">תיאור SEO</label>
            <textarea value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={inputClass + " min-h-[80px] resize-y"} rows={3} placeholder="תיאור לתוצאות חיפוש" />
          </div>

          {/* Summary */}
          <div className="bg-white/5 rounded-lg p-4 space-y-2 mt-4">
            <h4 className="text-xs font-semibold text-white/50">סיכום</h4>
            <div className="grid grid-cols-2 gap-y-1 text-xs">
              <span className="text-white/40">שם:</span><span className="text-white">{form.name || "—"}</span>
              <span className="text-white/40">SKU:</span><span className="text-white font-mono">{form.sku || "—"}</span>
              <span className="text-white/40">מחיר:</span><span className="text-white">₪{form.price}</span>
              <span className="text-white/40">תמונות:</span><span className="text-white">{form.images.length}</span>
              <span className="text-white/40">תגיות:</span><span className="text-white">{form.tags.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation bar */}
      <div className="sticky bottom-0 bg-[#0a0a0a]/90 backdrop-blur-sm border-t border-white/10 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 1}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-white/50 hover:text-white disabled:opacity-30 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
          הקודם
        </button>

        <div className="text-xs text-white/30">שלב {step} מתוך 3</div>

        {step < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            הבא
            <ChevronLeft className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "שומר..." : "צור מוצר"}
          </button>
        )}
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

// ── Vehicle Compatibility Picker (checkbox tree) ──

function WizardVehiclePicker({
  makes, models, selected, onChange,
}: {
  makes: VehicleMakeOption[];
  models: VehicleModelOption[];
  selected: CompatEntry[];
  onChange: (entries: CompatEntry[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const modelsByMake = useMemo(() => {
    const map = new Map<string, VehicleModelOption[]>();
    for (const m of models) {
      const list = map.get(m.make_id) ?? [];
      list.push(m);
      map.set(m.make_id, list);
    }
    return map;
  }, [models]);

  const selectedModelIds = useMemo(() => new Set(selected.map((s) => s.modelId)), [selected]);

  const filteredMakes = useMemo(
    () => search.trim() ? makes.filter((m) => m.name.toLowerCase().includes(search.trim().toLowerCase())) : makes,
    [makes, search]
  );

  const totalModels = models.length;

  function toggleExpand(makeId: string) {
    setExpanded((prev) => { const next = new Set(prev); if (next.has(makeId)) next.delete(makeId); else next.add(makeId); return next; });
  }

  function toggleModel(model: VehicleModelOption) {
    if (selectedModelIds.has(model.id)) {
      onChange(selected.filter((s) => s.modelId !== model.id));
    } else {
      onChange([...selected, { makeId: model.make_id, modelId: model.id, yearFrom: model.year_from, yearTo: model.year_to }]);
    }
  }

  function toggleMake(makeId: string) {
    const makeModels = modelsByMake.get(makeId) ?? [];
    const makeModelIds = new Set(makeModels.map((m) => m.id));
    const allChecked = makeModels.every((m) => selectedModelIds.has(m.id));
    if (allChecked) {
      onChange(selected.filter((s) => !makeModelIds.has(s.modelId)));
    } else {
      const existing = selected.filter((s) => !makeModelIds.has(s.modelId));
      onChange([...existing, ...makeModels.map((m) => ({ makeId: m.make_id, modelId: m.id, yearFrom: m.year_from, yearTo: m.year_to }))]);
    }
  }

  function toggleAll() {
    if (selected.length === totalModels) onChange([]);
    else onChange(models.map((m) => ({ makeId: m.make_id, modelId: m.id, yearFrom: m.year_from, yearTo: m.year_to })));
  }

  function getMakeState(makeId: string): "none" | "some" | "all" {
    const makeModels = modelsByMake.get(makeId) ?? [];
    if (makeModels.length === 0) return "none";
    const count = makeModels.filter((m) => selectedModelIds.has(m.id)).length;
    if (count === 0) return "none";
    if (count === makeModels.length) return "all";
    return "some";
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="חיפוש יצרן..." className={inputClass + " pr-9"} />
        </div>
        <span className="text-xs text-white/40 whitespace-nowrap">{selected.length} דגמים נבחרו</span>
      </div>

      <div className="max-h-72 overflow-y-auto border border-white/10 rounded-lg">
        <label className="flex items-center gap-3 px-3 py-2.5 bg-white/5 border-b border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
          <WizardTreeCheckbox state={selected.length === 0 ? "none" : selected.length === totalModels ? "all" : "some"} onClick={toggleAll} />
          <span className="text-sm font-semibold text-white">כל הרכבים</span>
          <span className="text-xs text-white/30">({totalModels} דגמים)</span>
        </label>

        {filteredMakes.map((make) => {
          const makeModels = modelsByMake.get(make.id) ?? [];
          const isExpanded = expanded.has(make.id);
          const state = getMakeState(make.id);
          return (
            <div key={make.id}>
              <div className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors border-b border-white/5">
                <button type="button" onClick={() => toggleExpand(make.id)} className="p-0.5 text-white/30 hover:text-white/60">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <WizardTreeCheckbox state={state} onClick={() => toggleMake(make.id)} />
                <button type="button" onClick={() => toggleExpand(make.id)} className="flex-1 text-right text-sm text-white/80 hover:text-white">
                  {make.name}
                </button>
                <span className="text-xs text-white/25">({makeModels.length})</span>
              </div>
              {isExpanded && (
                <div className="bg-white/[0.02]">
                  {makeModels.map((model) => (
                    <label key={model.id} className="flex items-center gap-3 pr-12 pl-3 py-1.5 hover:bg-white/5 cursor-pointer transition-colors">
                      <WizardTreeCheckbox state={selectedModelIds.has(model.id) ? "all" : "none"} onClick={() => toggleModel(model)} />
                      <span className="text-sm text-white/70">{model.name}</span>
                      <span className="text-xs text-white/25 mr-auto" dir="ltr">{model.year_from}–{model.year_to}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filteredMakes.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-white/30">לא נמצאו יצרנים</div>
        )}
      </div>
    </div>
  );
}

function WizardTreeCheckbox({ state, onClick }: { state: "none" | "some" | "all"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      className={`w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded border flex items-center justify-center transition-colors ${
        state === "all" ? "bg-green-500 border-green-500" : state === "some" ? "bg-white/20 border-white/40" : "bg-transparent border-white/20 hover:border-white/40"
      }`}
    >
      {state === "all" && <Check className="w-3 h-3 text-white" />}
      {state === "some" && <Minus className="w-3 h-3 text-white" />}
    </button>
  );
}
