"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Check,
  Upload,
  Trash2,
  Undo2,
  Globe,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  saveSectionDraft,
  publishSection,
  discardDraft,
} from "@/lib/actions/homepage";
import { MediaLibraryModal } from "@/app/admin/components/media-library-modal";
import { uploadImage, deleteImage, replaceImage } from "@/lib/supabase/storage";
import { getImageUrl } from "@/lib/utils/image";
import Link from "next/link";
import { SectionPreview, ICON_OPTIONS } from "../section-previews";

// ── Types ──

interface SectionMeta {
  id: string;
  key: string;
  sectionType: string;
  title: string;
  isPublished: boolean;
  isVisible: boolean;
  hasDraft: boolean;
}

interface SectionEditorProps {
  section: SectionMeta;
  editableContent: Record<string, unknown>;
  publishedContent: Record<string, unknown>;
}

// ── Section labels ──

const SECTION_TITLES: Record<string, string> = {
  hero: "באנר ראשי",
  vehicle_selector: "בורר רכבים",
  categories: "קטגוריות",
  before_after: "לפני ואחרי",
  featured_products: "מוצרים מובילים",
  testimonials: "ביקורות לקוחות",
  faq: "שאלות נפוצות",
  why_us: "למה אנחנו",
  bottom_cta: "קריאה לפעולה תחתונה",
};

export function SectionEditor({
  section,
  editableContent,
  publishedContent,
}: SectionEditorProps) {
  const router = useRouter();
  const [content, setContent] = useState<Record<string, unknown>>(editableContent);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [autoSavedAt, setAutoSavedAt] = useState<Date | null>(null);
  const contentRef = useRef(content);
  const initialContentRef = useRef(JSON.stringify(editableContent));
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep ref in sync
  contentRef.current = content;

  // Autosave every 30s if content changed
  useEffect(() => {
    autoSaveTimerRef.current = setInterval(async () => {
      const currentJson = JSON.stringify(contentRef.current);
      if (currentJson !== initialContentRef.current) {
        const result = await saveSectionDraft(section.id, contentRef.current);
        if (result.success) {
          setAutoSavedAt(new Date());
          initialContentRef.current = currentJson;
        }
      }
    }, 30000);

    return () => {
      if (autoSaveTimerRef.current) clearInterval(autoSaveTimerRef.current);
    };
  }, [section.id]);

  // beforeunload warning
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      const currentJson = JSON.stringify(contentRef.current);
      if (currentJson !== initialContentRef.current) {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  function updateField(path: string, value: unknown) {
    setContent((prev) => setNestedValue({ ...prev }, path, value));
    setSaved(false);
  }

  // ── Validation ──

  function validateContent(): string | null {
    // Verify serializable (catches circular refs, undefined values, etc.)
    try {
      JSON.parse(JSON.stringify(content));
    } catch {
      return "התוכן מכיל ערכים לא תקינים — בדקו שדות JSON";
    }

    // Check content is not empty
    if (!content || Object.keys(content).length === 0) {
      return "לא ניתן לשמור תוכן ריק";
    }

    return null;
  }

  // ── Actions ──

  async function handleSaveDraft() {
    setSaving(true);
    setError("");

    const validationError = validateContent();
    if (validationError) {
      setError(validationError);
      setSaving(false);
      return;
    }

    const result = await saveSectionDraft(section.id, content);
    if (result.success) {
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } else {
      setError(result.error ?? "שגיאה בשמירה");
    }
    setSaving(false);
  }

  async function handlePublish() {
    setPublishing(true);
    setError("");

    const validationError = validateContent();
    if (validationError) {
      setError(validationError);
      setPublishing(false);
      return;
    }

    // Save draft first, then publish
    const saveResult = await saveSectionDraft(section.id, content);
    if (!saveResult.success) {
      setError(saveResult.error ?? "שגיאה בשמירת טיוטה");
      setPublishing(false);
      return;
    }
    const pubResult = await publishSection(section.id);
    if (pubResult.success) {
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } else {
      setError(pubResult.error ?? "שגיאה בפרסום");
    }
    setPublishing(false);
  }

  async function handleDiscard() {
    setDiscarding(true);
    setError("");
    const result = await discardDraft(section.id);
    if (result.success) {
      setContent(publishedContent);
      router.refresh();
    } else {
      setError(result.error ?? "שגיאה בביטול");
    }
    setDiscarding(false);
  }

  const sectionTitle = SECTION_TITLES[section.sectionType] || section.title;
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/homepage"
            className="p-1.5 rounded hover:bg-white/10 transition-colors"
          >
            <ArrowRight className="w-4 h-4 text-white/50" />
          </Link>
          <div>
            <h2 className="text-xl font-bold text-white">{sectionTitle}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              {section.hasDraft && (
                <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded font-bold">
                  טיוטה לא מפורסמת
                </span>
              )}
              {!section.isPublished && (
                <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold">
                  לא מפורסם
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Preview toggle */}
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-colors"
        >
          {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showPreview ? "הסתר תצוגה מקדימה" : "תצוגה מקדימה"}
        </button>
      </div>

      {/* Live preview */}
      {showPreview && (
        <SectionPreview sectionKey={section.sectionType} content={content} />
      )}

      {/* Dynamic form fields based on section type */}
      <SectionFields
        sectionKey={section.sectionType}
        content={content}
        updateField={updateField}
      />

      {/* Action bar */}
      <div className="sticky bottom-0 bg-[#0a0a0a]/90 backdrop-blur-sm border-t border-white/10 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {saved && (
            <p className="flex items-center gap-1.5 text-sm text-green-400">
              <Check className="w-4 h-4" />
              נשמר בהצלחה
            </p>
          )}
          {!error && !saved && autoSavedAt && (
            <p className="text-[10px] text-white/30">
              נשמר אוטומטית לפני {Math.round((Date.now() - autoSavedAt.getTime()) / 60000) || "<1"} דקות
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Discard draft */}
          {section.hasDraft && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={discarding}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-white/50 hover:text-white transition-colors disabled:opacity-50"
            >
              {discarding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Undo2 className="w-3.5 h-3.5" />
              )}
              בטל טיוטה
            </button>
          )}

          {/* Save draft */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving || publishing}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-white font-medium transition-colors disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            שמור טיוטה
          </button>

          {/* Publish */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving || publishing}
            className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            {publishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            {publishing ? "מפרסם..." : "פרסם"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Dynamic Section Fields ──

function SectionFields({
  sectionKey,
  content,
  updateField,
}: {
  sectionKey: string;
  content: Record<string, unknown>;
  updateField: (path: string, value: unknown) => void;
}) {
  switch (sectionKey) {
    case "hero":
      return <HeroFields content={content} updateField={updateField} />;
    case "vehicle_selector":
      return <VehicleSelectorFields content={content} updateField={updateField} />;
    case "categories":
      return <CategoriesFields content={content} updateField={updateField} />;
    case "before_after":
      return <BeforeAfterFields content={content} updateField={updateField} />;
    case "featured_products":
      return <FeaturedProductsFields content={content} updateField={updateField} />;
    case "testimonials":
      return <TestimonialsFields content={content} updateField={updateField} />;
    case "faq":
      return <FaqFields content={content} updateField={updateField} />;
    case "why_us":
      return <WhyUsFields content={content} updateField={updateField} />;
    case "bottom_cta":
      return <BottomCtaFields content={content} updateField={updateField} />;
    default:
      return (
        <RawJsonEditor content={content} updateField={updateField} />
      );
  }
}

// ═════════════════════════════════════════
// Section-specific field components
// ═════════════════════════════════════════

interface FieldProps {
  content: Record<string, unknown>;
  updateField: (path: string, value: unknown) => void;
}

// ── Hero ──
function HeroFields({ content, updateField }: FieldProps) {
  const ctaPrimary = (content.ctaPrimary as Record<string, string>) ?? {};
  const ctaSecondary = (content.ctaSecondary as Record<string, string>) ?? {};
  const image = (content.image as Record<string, string>) ?? {};

  return (
    <>
      <FormSection title="טקסט">
        <Field label="כותרת ראשית">
          <textarea
            value={str(content.headline)}
            onChange={(e) => updateField("headline", e.target.value)}
            className={inputClass + " min-h-[60px] resize-y"}
            rows={2}
          />
        </Field>
        <Field label="תת-כותרת">
          <textarea
            value={str(content.subheadline)}
            onChange={(e) => updateField("subheadline", e.target.value)}
            className={inputClass + " min-h-[60px] resize-y"}
            rows={2}
          />
        </Field>
        <Field label="תאימות רכבים">
          <input
            type="text"
            value={str(content.compatibility)}
            onChange={(e) => updateField("compatibility", e.target.value)}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="כפתורים">
        <Field label="כפתור ראשי — טקסט">
          <input
            type="text"
            value={str(ctaPrimary.label)}
            onChange={(e) =>
              updateField("ctaPrimary", { ...ctaPrimary, label: e.target.value })
            }
            className={inputClass}
          />
        </Field>
        <Field label="כפתור ראשי — קישור">
          <input
            type="text"
            value={str(ctaPrimary.href)}
            onChange={(e) =>
              updateField("ctaPrimary", { ...ctaPrimary, href: e.target.value })
            }
            dir="ltr"
            className={inputClass}
          />
        </Field>
        <Field label="כפתור משני — טקסט">
          <input
            type="text"
            value={str(ctaSecondary.label)}
            onChange={(e) =>
              updateField("ctaSecondary", { ...ctaSecondary, label: e.target.value })
            }
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="תמונה">
        <ImageField
          path={str(image.path)}
          alt={str(image.alt)}
          folder="hero"
          onChangePath={(path) =>
            updateField("image", { ...image, path })
          }
          onChangeAlt={(alt) =>
            updateField("image", { ...image, alt })
          }
        />
      </FormSection>
    </>
  );
}

// ── Vehicle Selector ──
function VehicleSelectorFields({ content, updateField }: FieldProps) {
  const placeholders = (content.placeholders as Record<string, string>) ?? {};

  return (
    <>
      <FormSection title="כותרות הסקשן">
        <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל בורר הרכבים">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="תת-כותרת" hint="משפט קצר מתחת לכותרת">
          <input
            type="text"
            value={str(content.subheading)}
            onChange={(e) => updateField("subheading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="טקסט כפתור חיפוש" hint="הטקסט שמופיע על כפתור ההתאמה">
          <input
            type="text"
            value={str(content.cta)}
            onChange={(e) => updateField("cta", e.target.value)}
            className={inputClass}
            placeholder="הצג מוצרים שמתאימים לרכב שלך"
          />
        </Field>
      </FormSection>

      <FormSection title="שמות שדות הבחירה">
        <Field label="שם שדה — יצרן" hint="הטקסט שמופיע בשדה הבחירה לפני שבוחרים">
          <input
            type="text"
            value={str(placeholders.make)}
            onChange={(e) =>
              updateField("placeholders", { ...placeholders, make: e.target.value })
            }
            className={inputClass}
            placeholder="יצרן"
          />
        </Field>
        <Field label="שם שדה — דגם">
          <input
            type="text"
            value={str(placeholders.model)}
            onChange={(e) =>
              updateField("placeholders", { ...placeholders, model: e.target.value })
            }
            className={inputClass}
            placeholder="דגם"
          />
        </Field>
        <Field label="שם שדה — שנה">
          <input
            type="text"
            value={str(placeholders.year)}
            onChange={(e) =>
              updateField("placeholders", { ...placeholders, year: e.target.value })
            }
            className={inputClass}
            placeholder="שנה"
          />
        </Field>
      </FormSection>
    </>
  );
}

// ── Categories ──
function CategoriesFields({ content, updateField }: FieldProps) {
  const badges = (content.badges as Record<string, { label: string; variant: string }>) ?? {};
  const badgeEntries = Object.entries(badges);

  function updateBadge(slug: string, field: "label" | "variant", value: string) {
    const updated = { ...badges, [slug]: { ...badges[slug], [field]: value } };
    updateField("badges", updated);
  }

  function updateBadgeSlug(oldSlug: string, newSlug: string) {
    if (newSlug === oldSlug) return;
    const updated = { ...badges };
    updated[newSlug] = updated[oldSlug];
    delete updated[oldSlug];
    updateField("badges", updated);
  }

  function addBadge() {
    const newSlug = `category-${Date.now()}`;
    updateField("badges", { ...badges, [newSlug]: { label: "", variant: "popular" } });
  }

  function removeBadge(slug: string) {
    const updated = { ...badges };
    delete updated[slug];
    updateField("badges", updated);
  }

  return (
    <>
      <FormSection title="כותרות הסקשן">
        <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל הקטגוריות">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="תת-כותרת" hint="משפט קצר מתחת לכותרת">
          <input
            type="text"
            value={str(content.subheading)}
            onChange={(e) => updateField("subheading", e.target.value)}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="תגיות לקטגוריות">
        <div className="p-4 space-y-3">
          <p className="text-[10px] text-white/30 mb-2">
            הוסיפו תגית (כמו &ldquo;הכי נמכר&rdquo; או &ldquo;חדש&rdquo;) לקטגוריות ספציפיות. ה-slug חייב להתאים ל-slug של הקטגוריה.
          </p>
          {badgeEntries.map(([slug, badge]) => (
            <div
              key={slug}
              className="bg-white/5 rounded-lg p-3 space-y-2 border border-white/5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white/50">תגית</span>
                <button
                  type="button"
                  onClick={() => removeBadge(slug)}
                  className="p-1 rounded hover:bg-red-500/20 transition-colors"
                  title="הסר תגית"
                >
                  <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 font-medium">slug של הקטגוריה</label>
                  <input
                    type="text"
                    defaultValue={slug}
                    onBlur={(e) => updateBadgeSlug(slug, e.target.value.trim())}
                    dir="ltr"
                    className={inputClass}
                    placeholder="window-tinting"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 font-medium">טקסט התגית</label>
                  <input
                    type="text"
                    value={badge.label}
                    onChange={(e) => updateBadge(slug, "label", e.target.value)}
                    className={inputClass}
                    placeholder="הכי נמכר"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 font-medium">סוג</label>
                  <select
                    value={badge.variant}
                    onChange={(e) => updateBadge(slug, "variant", e.target.value)}
                    className={inputClass}
                  >
                    <option value="popular">פופולרי (כתום)</option>
                    <option value="new">חדש (ירוק)</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addBadge}
            className="w-full py-2.5 border border-dashed border-white/20 rounded-lg text-sm text-white/40 hover:text-white/60 hover:border-white/30 transition-colors"
          >
            + הוסף תגית לקטגוריה
          </button>
        </div>
      </FormSection>
    </>
  );
}

// ── Before/After (pairs carousel) ──
function BeforeAfterFields({ content, updateField }: FieldProps) {
  const pairs = (content.pairs as Record<string, unknown>[]) ?? [];
  const [openIndex, setOpenIndex] = useState<number | null>(
    pairs.length > 0 ? 0 : null
  );

  function updatePair(index: number, field: string, value: unknown) {
    const newPairs = pairs.map((pair, i) =>
      i === index ? { ...pair, [field]: value } : pair
    );
    updateField("pairs", newPairs);
  }

  function updatePairImage(
    index: number,
    side: "before" | "after",
    imageField: string,
    value: string
  ) {
    const pair = pairs[index] as Record<string, unknown>;
    const sideData = (pair[side] as Record<string, string>) ?? {};
    const newPairs = pairs.map((p, i) =>
      i === index ? { ...p, [side]: { ...sideData, [imageField]: value } } : p
    );
    updateField("pairs", newPairs);
  }

  function addPair() {
    const newPair = {
      label: "",
      before: { path: "", alt: "", label: "לפני" },
      after: { path: "", alt: "", label: "אחרי" },
    };
    updateField("pairs", [...pairs, newPair]);
    setOpenIndex(pairs.length);
  }

  function removePair(index: number) {
    updateField(
      "pairs",
      pairs.filter((_, i) => i !== index)
    );
    if (openIndex === index) setOpenIndex(null);
    else if (openIndex !== null && openIndex > index)
      setOpenIndex(openIndex - 1);
  }

  return (
    <>
      <FormSection title="טקסט">
        <Field label="כותרת">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="תת-כותרת">
          <input
            type="text"
            value={str(content.subheading)}
            onChange={(e) => updateField("subheading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="טקסט כפתור">
          <input
            type="text"
            value={str(content.cta)}
            onChange={(e) => updateField("cta", e.target.value)}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="זוגות לפני/אחרי">
        <div className="p-4 space-y-3">
          {pairs.map((pair, i) => {
            const before = (pair.before as Record<string, string>) ?? {};
            const after = (pair.after as Record<string, string>) ?? {};
            const isOpen = openIndex === i;

            return (
              <div
                key={i}
                className="bg-white/5 rounded-lg overflow-hidden"
              >
                {/* Collapsible header */}
                <div className="flex items-center justify-between px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="flex items-center gap-2 flex-1 text-right"
                  >
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-white/40" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-white/40" />
                    )}
                    <span className="text-sm font-medium text-white">
                      {str(pair.label as string) || `זוג ${i + 1}`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removePair(i)}
                    className="p-1 rounded hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                  </button>
                </div>

                {/* Collapsible body */}
                {isOpen && (
                  <div className="px-3 pb-3 space-y-3 border-t border-white/5 pt-3">
                    {/* Label */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-white/40">
                        שם שירות (מוצג מעל הסליידר)
                      </label>
                      <input
                        type="text"
                        value={str(pair.label as string)}
                        onChange={(e) =>
                          updatePair(i, "label", e.target.value)
                        }
                        className={inputClass}
                        placeholder="חלונות כהים, PPF, ריפוד..."
                      />
                    </div>

                    {/* Before image */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-white/40 font-bold">
                        תמונת לפני
                      </label>
                      <ImageField
                        path={str(before.path)}
                        alt={str(before.alt)}
                        folder="gallery"
                        onChangePath={(path) =>
                          updatePairImage(i, "before", "path", path)
                        }
                        onChangeAlt={(alt) =>
                          updatePairImage(i, "before", "alt", alt)
                        }
                      />
                      <div className="px-4">
                        <label className="text-[10px] text-white/40">
                          תווית לפני
                        </label>
                        <input
                          type="text"
                          value={str(before.label)}
                          onChange={(e) =>
                            updatePairImage(
                              i,
                              "before",
                              "label",
                              e.target.value
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    {/* After image */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-white/40 font-bold">
                        תמונת אחרי
                      </label>
                      <ImageField
                        path={str(after.path)}
                        alt={str(after.alt)}
                        folder="gallery"
                        onChangePath={(path) =>
                          updatePairImage(i, "after", "path", path)
                        }
                        onChangeAlt={(alt) =>
                          updatePairImage(i, "after", "alt", alt)
                        }
                      />
                      <div className="px-4">
                        <label className="text-[10px] text-white/40">
                          תווית אחרי
                        </label>
                        <input
                          type="text"
                          value={str(after.label)}
                          onChange={(e) =>
                            updatePairImage(
                              i,
                              "after",
                              "label",
                              e.target.value
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={addPair}
            className="w-full py-2 border border-dashed border-white/20 rounded-lg text-sm text-white/40 hover:text-white/60 hover:border-white/30 transition-colors"
          >
            + הוסף זוג
          </button>
        </div>
      </FormSection>
    </>
  );
}

// ── Featured Products ──
function FeaturedProductsFields({ content, updateField }: FieldProps) {
  return (
    <FormSection title="מוצרים מובילים">
      <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל המוצרים">
        <input
          type="text"
          value={str(content.heading)}
          onChange={(e) => updateField("heading", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="תת-כותרת" hint="משפט קצר מתחת לכותרת">
        <input
          type="text"
          value={str(content.subheading)}
          onChange={(e) => updateField("subheading", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="טקסט כפתור — כל המוצרים" hint="הקישור שמוביל לעמוד המוצרים">
        <input
          type="text"
          value={str(content.ctaAll)}
          onChange={(e) => updateField("ctaAll", e.target.value)}
          className={inputClass}
          placeholder="לכל המוצרים"
        />
      </Field>
    </FormSection>
  );
}

// ── Testimonials ──
function TestimonialsFields({ content, updateField }: FieldProps) {
  return (
    <FormSection title="ביקורות לקוחות">
      <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל הביקורות">
        <input
          type="text"
          value={str(content.heading)}
          onChange={(e) => updateField("heading", e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="תת-כותרת" hint="לדוגמה: דירוג ממוצע, מספר לקוחות...">
        <input
          type="text"
          value={str(content.subheading)}
          onChange={(e) => updateField("subheading", e.target.value)}
          className={inputClass}
        />
      </Field>
    </FormSection>
  );
}

// ── FAQ ──
function FaqFields({ content, updateField }: FieldProps) {
  const microCta = (content.microCta as Record<string, string>) ?? {};

  return (
    <>
      <FormSection title="כותרות הסקשן">
        <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל השאלות">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="תת-כותרת" hint="משפט קצר מתחת לכותרת">
          <input
            type="text"
            value={str(content.subheading)}
            onChange={(e) => updateField("subheading", e.target.value)}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="קריאה לפעולה (מתחת לשאלות)">
        <Field label="טקסט מעל הכפתור" hint="מופיע מתחת לרשימת השאלות">
          <input
            type="text"
            value={str(microCta.text)}
            onChange={(e) =>
              updateField("microCta", { ...microCta, text: e.target.value })
            }
            className={inputClass}
            placeholder="עדיין יש שאלות? שלחו לנו הודעה..."
          />
        </Field>
        <Field label="טקסט הכפתור" hint="טקסט כפתור הוואטסאפ">
          <input
            type="text"
            value={str(microCta.buttonLabel)}
            onChange={(e) =>
              updateField("microCta", { ...microCta, buttonLabel: e.target.value })
            }
            className={inputClass}
            placeholder="שלחו הודעה בוואטסאפ"
          />
        </Field>
      </FormSection>
    </>
  );
}

// ── Why Us ──

function WhyUsFields({ content, updateField }: FieldProps) {
  const items = (content.items as Record<string, string>[]) ?? [];

  function updateItem(index: number, field: string, value: string) {
    const newItems = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    );
    updateField("items", newItems);
  }

  function addItem() {
    updateField("items", [
      ...items,
      { iconName: "Star", stat: "", title: "", description: "" },
    ]);
  }

  function removeItem(index: number) {
    updateField(
      "items",
      items.filter((_, i) => i !== index)
    );
  }

  function moveItem(index: number, direction: "up" | "down") {
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const newItems = [...items];
    [newItems[index], newItems[swapIdx]] = [newItems[swapIdx], newItems[index]];
    updateField("items", newItems);
  }

  return (
    <>
      <FormSection title="כותרות הסקשן">
        <Field label="כותרת ראשית" hint="הכותרת שמופיעה מעל הפריטים">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="תת-כותרת" hint="משפט קצר מתחת לכותרת">
          <input
            type="text"
            value={str(content.subheading)}
            onChange={(e) => updateField("subheading", e.target.value)}
            className={inputClass}
          />
        </Field>
      </FormSection>

      <FormSection title="יתרונות">
        <div className="p-4 space-y-4">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-white/5 rounded-lg p-4 space-y-3 relative border border-white/5"
            >
              {/* Item header with number, reorder, delete */}
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white/60">יתרון {i + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(i, "up")}
                    disabled={i === 0}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למעלה"
                  >
                    <ChevronUp className="w-3.5 h-3.5 text-white/40" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(i, "down")}
                    disabled={i === items.length - 1}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למטה"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    className="p-1 rounded hover:bg-red-500/20 transition-colors"
                    title="מחק פריט"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 font-medium">אייקון</label>
                  <select
                    value={str(item.iconName)}
                    onChange={(e) => updateItem(i, "iconName", e.target.value)}
                    className={inputClass}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-white/40 font-medium">מספר / סטטיסטיקה</label>
                  <input
                    type="text"
                    value={str(item.stat)}
                    onChange={(e) => updateItem(i, "stat", e.target.value)}
                    className={inputClass}
                    placeholder='לדוגמה: 12+, 100%, 4.9'
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-medium">כותרת היתרון</label>
                <input
                  type="text"
                  value={str(item.title)}
                  onChange={(e) => updateItem(i, "title", e.target.value)}
                  className={inputClass}
                  placeholder="לדוגמה: שנות ניסיון בשטח"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-white/40 font-medium">תיאור</label>
                <textarea
                  value={str(item.description)}
                  onChange={(e) => updateItem(i, "description", e.target.value)}
                  className={inputClass + " min-h-[40px] resize-y"}
                  rows={2}
                  placeholder="משפט קצר שמסביר את היתרון"
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="w-full py-2.5 border border-dashed border-white/20 rounded-lg text-sm text-white/40 hover:text-white/60 hover:border-white/30 transition-colors"
          >
            + הוסף יתרון
          </button>
        </div>
      </FormSection>
    </>
  );
}

// ── Bottom CTA ──
function BottomCtaFields({ content, updateField }: FieldProps) {
  return (
    <>
      <FormSection title="טקסט">
        <Field label="כותרת ראשית" hint="השאלה / המשפט הראשי שמזמין ליצירת קשר">
          <input
            type="text"
            value={str(content.heading)}
            onChange={(e) => updateField("heading", e.target.value)}
            className={inputClass}
            placeholder="לא בטוחים מה מתאים לרכב שלכם?"
          />
        </Field>
        <Field label="טקסט משנה" hint="משפט קצר שמחזק את הכותרת">
          <input
            type="text"
            value={str(content.subtext)}
            onChange={(e) => updateField("subtext", e.target.value)}
            className={inputClass}
            placeholder="שלחו הודעה עכשיו — ונחזור אליכם תוך דקות"
          />
        </Field>
      </FormSection>

      <FormSection title="כפתורים">
        <Field label="כפתור וואטסאפ (ראשי)" hint="טקסט הכפתור הירוק">
          <input
            type="text"
            value={str(content.primaryCta)}
            onChange={(e) => updateField("primaryCta", e.target.value)}
            className={inputClass}
            placeholder="שלחו הודעה בוואטסאפ"
          />
        </Field>
        <Field label="כפתור טלפון (משני)" hint="טקסט הכפתור השקוף">
          <input
            type="text"
            value={str(content.secondaryCta)}
            onChange={(e) => updateField("secondaryCta", e.target.value)}
            className={inputClass}
            placeholder="או התקשרו"
          />
        </Field>
      </FormSection>
    </>
  );
}

// ═════════════════════════════════════════
// Shared sub-components
// ═════════════════════════════════════════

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

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3 space-y-1">
      <label className="text-xs text-white/50 font-medium">{label}</label>
      {hint && <p className="text-[10px] text-white/25 -mt-0.5">{hint}</p>}
      {children}
    </div>
  );
}

// ── Image field with upload/replace/delete ──

function ImageField({
  path,
  alt,
  folder,
  onChangePath,
  onChangeAlt,
}: {
  path: string;
  alt: string;
  folder: string;
  onChangePath: (path: string) => void;
  onChangeAlt: (alt: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const handleUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploading(true);

      let result;
      if (path) {
        result = await replaceImage(path, file, folder);
      } else {
        result = await uploadImage(file, folder);
      }

      if ("path" in result) {
        onChangePath(result.path);
      }
      setUploading(false);
      e.target.value = "";
    },
    [path, folder, onChangePath]
  );

  async function handleRemove() {
    if (path) await deleteImage(path);
    onChangePath("");
  }

  return (
    <div className="px-4 py-3 space-y-3">
      {path ? (
        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getImageUrl(path)}
            alt={alt || "preview"}
            className="w-28 h-20 object-cover rounded-lg"
          />
          <div className="flex flex-col gap-2 flex-1">
            <input
              type="text"
              value={alt}
              onChange={(e) => onChangeAlt(e.target.value)}
              placeholder="טקסט חלופי"
              className={inputClass}
            />
            <div className="flex gap-2">
              <label className="inline-flex items-center gap-1 cursor-pointer text-xs text-white/50 hover:text-white transition-colors">
                {uploading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Upload className="w-3 h-3" />
                )}
                {uploading ? "מחליף..." : "החלף"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                הסר
              </button>
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-brand-orange transition-colors"
              >
                <ImageIcon className="w-3 h-3" />
                ספריה
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="flex items-center justify-center gap-2 cursor-pointer bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-lg px-4 py-6 text-sm text-white/40 transition-colors">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Upload className="w-5 h-5" />
            )}
            {uploading ? "מעלה..." : "העלאת תמונה"}
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setMediaOpen(true)}
            className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-brand-orange transition-colors"
          >
            <ImageIcon className="w-3 h-3" />
            בחר מספריה
          </button>
        </div>
      )}

      <MediaLibraryModal
        isOpen={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(path, alt) => { onChangePath(path); if (alt) onChangeAlt(alt); setMediaOpen(false); }}
        folder={folder}
      />
    </div>
  );
}

// ── JSON editors with validation ──

function JsonTextField({
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  value: unknown;
  onChange: (val: unknown) => void;
  rows?: number;
  placeholder?: string;
}) {
  const [text, setText] = useState(JSON.stringify(value, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  function handleChange(newText: string) {
    setText(newText);
    try {
      const parsed = JSON.parse(newText);
      onChange(parsed);
      setJsonError(null);
    } catch (e) {
      setJsonError((e as Error).message);
    }
  }

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        className={
          inputClass +
          ` min-h-[60px] font-mono text-xs resize-y ${jsonError ? "border-red-500/50" : ""}`
        }
        dir="ltr"
        rows={rows}
        placeholder={placeholder}
      />
      {jsonError && (
        <p className="text-[10px] text-red-400 mt-1">JSON לא תקין: {jsonError}</p>
      )}
    </div>
  );
}

function RawJsonEditor({
  content,
  updateField,
}: {
  content: Record<string, unknown>;
  updateField: (path: string, value: unknown) => void;
}) {
  const [text, setText] = useState(JSON.stringify(content, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  function handleChange(newText: string) {
    setText(newText);
    try {
      const parsed = JSON.parse(newText);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        setJsonError("JSON חייב להיות אובייקט (לא מערך או ערך פרימיטיבי)");
        return;
      }
      Object.keys(parsed).forEach((k) => updateField(k, parsed[k]));
      setJsonError(null);
    } catch (e) {
      setJsonError((e as Error).message);
    }
  }

  return (
    <FormSection title="JSON גולמי">
      <div className="p-4">
        <textarea
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          className={
            inputClass +
            ` min-h-[200px] font-mono text-xs resize-y ${jsonError ? "border-red-500/50" : ""}`
          }
          dir="ltr"
          rows={10}
        />
        {jsonError && (
          <p className="text-xs text-red-400 mt-2">JSON לא תקין: {jsonError}</p>
        )}
      </div>
    </FormSection>
  );
}

// ── Utilities ──

function str(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  // Simple single-level set (dot paths not needed for our content model)
  obj[path] = value;
  return obj;
}
