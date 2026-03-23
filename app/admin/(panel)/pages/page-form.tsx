"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Loader2,
  Check,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  ExternalLink,
  AlignRight,
  Monitor,
  ImageIcon,
  MousePointerClick,
  HelpCircle,
  Quote,
  LayoutGrid,
  Columns2,
  X,
} from "lucide-react";
import { createPage, updatePage } from "@/lib/actions/pages";
import {
  PAGE_SECTION_TYPES,
  SECTION_TYPE_META,
  getDefaultContent,
} from "@/lib/cms/section-types";
import type { PageSectionType } from "@/lib/cms/section-types";

// ── Types ──

interface FormSection {
  id: string;
  type: PageSectionType;
  content: Record<string, unknown>;
}

interface PageFormData {
  title: string;
  slug: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  sections: FormSection[];
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  AlignRight,
  Monitor,
  ImageIcon,
  MousePointerClick,
  HelpCircle,
  Quote,
  LayoutGrid,
  Columns2,
};

function genId() {
  return Math.random().toString(36).slice(2, 10);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// ── Main Component ──

export function PageForm({
  mode,
  id,
  initial,
}: {
  mode: "create" | "edit";
  id?: string;
  initial?: PageFormData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugManual, setSlugManual] = useState(mode === "edit");
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showSeoPreview, setShowSeoPreview] = useState(false);

  const [form, setForm] = useState<PageFormData>(
    initial ?? {
      title: "",
      slug: "",
      subtitle: "",
      seoTitle: "",
      seoDescription: "",
      isPublished: false,
      sections: [],
    }
  );

  function updateField<K extends keyof PageFormData>(
    field: K,
    value: PageFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function updateTitle(value: string) {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugManual ? prev.slug : slugify(value),
    }));
    setSaved(false);
  }

  // ── Section helpers ──

  function addSection(type: PageSectionType) {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { id: genId(), type, content: getDefaultContent(type) },
      ],
    }));
    setShowTypePicker(false);
    setSaved(false);
  }

  function removeSection(idx: number) {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
    setSaved(false);
  }

  function moveSection(idx: number, direction: "up" | "down") {
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    setForm((prev) => {
      const sections = [...prev.sections];
      [sections[idx], sections[swapIdx]] = [sections[swapIdx], sections[idx]];
      return { ...prev, sections };
    });
    setSaved(false);
  }

  function updateSectionContent(
    idx: number,
    field: string,
    value: unknown
  ) {
    setForm((prev) => {
      const sections = [...prev.sections];
      sections[idx] = {
        ...sections[idx],
        content: { ...sections[idx].content, [field]: value },
      };
      return { ...prev, sections };
    });
    setSaved(false);
  }

  function setSectionContent(idx: number, content: Record<string, unknown>) {
    setForm((prev) => {
      const sections = [...prev.sections];
      sections[idx] = { ...sections[idx], content };
      return { ...prev, sections };
    });
    setSaved(false);
  }

  // ── Save ──

  async function handleSave() {
    if (!form.title.trim()) {
      setError("כותרת חובה");
      return;
    }
    if (!form.slug.trim()) {
      setError("Slug חובה");
      return;
    }

    setSaving(true);
    setError(null);

    const input = {
      title: form.title,
      slug: form.slug,
      subtitle: form.subtitle,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      isPublished: form.isPublished,
      content: { sections: form.sections },
    };

    const result =
      mode === "create"
        ? await createPage(input)
        : await updatePage(id!, input);

    setSaving(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSaved(true);
    if (mode === "create") {
      router.push("/admin/pages");
    }
  }

  const inputCls =
    "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/pages"
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-white/50" />
        </Link>
        <h2 className="text-xl font-bold text-white">
          {mode === "create" ? "דף חדש" : "עריכת דף"}
        </h2>
        {mode === "edit" && form.isPublished && (
          <Link
            href={`/${form.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-brand-orange hover:text-brand-orange-hover transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            צפייה באתר
          </Link>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Basic fields */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">
              כותרת הדף *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => updateTitle(e.target.value)}
              className={inputCls}
              placeholder="למשל: אודות החברה"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              Slug *
            </label>
            <div className="flex items-center gap-2">
              <span className="text-white/30 text-sm">/</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugManual(true);
                  updateField("slug", e.target.value);
                }}
                dir="ltr"
                className={inputCls + " font-mono"}
                placeholder="about"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              כותרת משנה
            </label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
              className={inputCls}
              placeholder="תיאור קצר מתחת לכותרת"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-1">
              כותרת SEO
            </label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => updateField("seoTitle", e.target.value)}
              className={inputCls}
              placeholder="כותרת לתגית title (ברירת מחדל: כותרת הדף)"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              תיאור SEO
            </label>
            <textarea
              value={form.seoDescription}
              onChange={(e) => updateField("seoDescription", e.target.value)}
              rows={2}
              className={inputCls + " resize-y"}
              placeholder="תיאור meta description"
            />
          </div>

          {/* SEO preview */}
          <button
            type="button"
            onClick={() => setShowSeoPreview(!showSeoPreview)}
            className="text-xs text-white/30 hover:text-white/50 transition-colors"
          >
            {showSeoPreview ? "הסתר" : "הצג"} תצוגת Google
          </button>
          {showSeoPreview && (
            <div className="bg-white rounded-lg p-3 space-y-0.5" dir="ltr">
              <p className="text-blue-700 text-sm font-medium truncate">
                {form.seoTitle || form.title || "כותרת הדף"}
              </p>
              <p className="text-green-700 text-xs">
                example.com/{form.slug || "slug"}
              </p>
              <p className="text-gray-600 text-xs line-clamp-2">
                {form.seoDescription || "תיאור הדף יופיע כאן..."}
              </p>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => updateField("isPublished", !form.isPublished)}
              className={`relative w-10 h-5 rounded-full transition-colors ${
                form.isPublished ? "bg-green-500" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  form.isPublished ? "left-0.5" : "left-5"
                }`}
              />
            </button>
            <label className="text-sm text-white/60">מפורסם</label>
            {form.isPublished && (
              <Eye className="w-4 h-4 text-green-400" />
            )}
          </div>
        </div>
      </div>

      {/* ── Sections builder ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            תוכן הדף
          </h3>
          <button
            onClick={() => setShowTypePicker(true)}
            className="inline-flex items-center gap-1 text-sm text-brand-orange hover:text-brand-orange-hover font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            הוסף בלוק
          </button>
        </div>

        {form.sections.length === 0 && (
          <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/30 text-sm mb-3">
              אין בלוקים עדיין — הוסיפו את בלוק התוכן הראשון
            </p>
            <button
              onClick={() => setShowTypePicker(true)}
              className="inline-flex items-center gap-1 text-sm text-brand-orange hover:text-brand-orange-hover font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              הוסף בלוק
            </button>
          </div>
        )}

        {form.sections.map((section, idx) => {
          const meta = SECTION_TYPE_META[section.type];
          const Icon = ICON_MAP[meta?.icon] ?? AlignRight;

          return (
            <div
              key={section.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden"
            >
              {/* Section header bar */}
              <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/5 bg-white/[0.02]">
                <Icon className="w-4 h-4 text-brand-orange shrink-0" />
                <span className="text-sm font-medium text-white/70">
                  {meta?.label ?? section.type}
                </span>
                <div className="flex-1" />
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveSection(idx, "up")}
                    disabled={idx === 0}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למעלה"
                  >
                    <ChevronUp className="w-4 h-4 text-white/50" />
                  </button>
                  <button
                    onClick={() => moveSection(idx, "down")}
                    disabled={idx === form.sections.length - 1}
                    className="p-1 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למטה"
                  >
                    <ChevronDown className="w-4 h-4 text-white/50" />
                  </button>
                  <button
                    onClick={() => removeSection(idx)}
                    className="p-1 rounded hover:bg-red-500/20 transition-colors"
                    title="מחק בלוק"
                  >
                    <Trash2 className="w-4 h-4 text-white/30 hover:text-red-400 transition-colors" />
                  </button>
                </div>
              </div>

              {/* Section-specific editor */}
              <div className="p-4">
                <SectionEditor
                  section={section}
                  idx={idx}
                  inputCls={inputCls}
                  onUpdate={updateSectionContent}
                  onSetContent={setSectionContent}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Type picker modal */}
      {showTypePicker && (
        <TypePickerModal
          onSelect={addSection}
          onClose={() => setShowTypePicker(false)}
        />
      )}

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
          disabled={saving}
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-6 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "צור דף" : "שמור שינויים"}
        </button>
      </div>
    </div>
  );
}

// ── Type Picker Modal ──

function TypePickerModal({
  onSelect,
  onClose,
}: {
  onSelect: (type: PageSectionType) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">הוסף בלוק</h3>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-white/50" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {PAGE_SECTION_TYPES.map((type) => {
            const meta = SECTION_TYPE_META[type];
            const Icon = ICON_MAP[meta.icon] ?? AlignRight;
            return (
              <button
                key={type}
                onClick={() => onSelect(type)}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-brand-orange/50 hover:bg-brand-orange/5 transition-colors text-center group"
              >
                <Icon className="w-6 h-6 text-white/40 group-hover:text-brand-orange transition-colors" />
                <span className="text-sm font-medium text-white">
                  {meta.label}
                </span>
                <span className="text-[11px] text-white/30">
                  {meta.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Section Editor Router ──

function SectionEditor({
  section,
  idx,
  inputCls,
  onUpdate,
  onSetContent,
}: {
  section: FormSection;
  idx: number;
  inputCls: string;
  onUpdate: (idx: number, field: string, value: unknown) => void;
  onSetContent: (idx: number, content: Record<string, unknown>) => void;
}) {
  const c = section.content;

  switch (section.type) {
    case "text":
      return (
        <TextEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} onSetContent={onSetContent} />
      );
    case "hero":
      return (
        <HeroEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} />
      );
    case "image":
      return (
        <ImageEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} />
      );
    case "cta":
      return (
        <CtaEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} />
      );
    case "faq":
      return (
        <FaqEditor c={c} idx={idx} cls={inputCls} onSetContent={onSetContent} />
      );
    case "testimonials":
      return (
        <TestimonialsEditor c={c} idx={idx} cls={inputCls} onSetContent={onSetContent} />
      );
    case "gallery":
      return (
        <GalleryEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} onSetContent={onSetContent} />
      );
    case "two_columns":
      return (
        <TwoColumnsEditor c={c} idx={idx} cls={inputCls} onUpdate={onUpdate} />
      );
    default:
      return (
        <p className="text-white/30 text-sm">סוג בלוק לא מזוהה: {section.type}</p>
      );
  }
}

// ── Shared editor props ──

interface EditorProps {
  c: Record<string, unknown>;
  idx: number;
  cls: string;
  onUpdate: (idx: number, field: string, value: unknown) => void;
}

// ── Text Editor ──

function TextEditor({
  c,
  idx,
  cls,
  onUpdate,
  onSetContent,
}: Omit<EditorProps, "onUpdate"> & {
  onUpdate: (idx: number, field: string, value: unknown) => void;
  onSetContent: (idx: number, content: Record<string, unknown>) => void;
}) {
  const items = (c.items as string[]) ?? [];

  return (
    <div className="space-y-3">
      <Field label="כותרת">
        <input
          type="text"
          value={(c.title as string) ?? ""}
          onChange={(e) => onUpdate(idx, "title", e.target.value)}
          className={cls}
          placeholder="כותרת (אופציונלי)"
        />
      </Field>
      <Field label="תוכן טקסט">
        <textarea
          value={(c.content as string) ?? ""}
          onChange={(e) => onUpdate(idx, "content", e.target.value)}
          rows={4}
          className={cls + " resize-y"}
          placeholder="פסקת טקסט"
        />
      </Field>
      <Field label="פריטי רשימה">
        <div className="space-y-1.5">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-white/20 text-xs">•</span>
              <input
                type="text"
                value={item}
                onChange={(e) => {
                  const newItems = [...items];
                  newItems[i] = e.target.value;
                  onUpdate(idx, "items", newItems);
                }}
                className={cls + " flex-1"}
                placeholder="פריט"
              />
              <button
                onClick={() => {
                  const newItems = items.filter((_, j) => j !== i);
                  onUpdate(idx, "items", newItems);
                }}
                className="p-1 rounded hover:bg-red-500/20 transition-colors shrink-0"
              >
                <Trash2 className="w-3 h-3 text-white/30 hover:text-red-400" />
              </button>
            </div>
          ))}
          <button
            onClick={() => onUpdate(idx, "items", [...items, ""])}
            className="inline-flex items-center gap-0.5 text-[11px] text-brand-orange hover:text-brand-orange-hover transition-colors"
          >
            <Plus className="w-3 h-3" />
            הוסף פריט
          </button>
        </div>
      </Field>
      <Field label="טקסט סיום">
        <textarea
          value={(c.suffix as string) ?? ""}
          onChange={(e) => onUpdate(idx, "suffix", e.target.value)}
          rows={2}
          className={cls + " resize-y"}
          placeholder="טקסט אחרי הרשימה (אופציונלי)"
        />
      </Field>
    </div>
  );
}

// ── Hero Editor ──

function HeroEditor({ c, idx, cls, onUpdate }: EditorProps) {
  return (
    <div className="space-y-3">
      <Field label="כותרת ראשית">
        <input
          type="text"
          value={(c.heading as string) ?? ""}
          onChange={(e) => onUpdate(idx, "heading", e.target.value)}
          className={cls}
          placeholder="כותרת הבאנר"
        />
      </Field>
      <Field label="כותרת משנה">
        <input
          type="text"
          value={(c.subheading as string) ?? ""}
          onChange={(e) => onUpdate(idx, "subheading", e.target.value)}
          className={cls}
          placeholder="תת כותרת"
        />
      </Field>
      <Field label="נתיב תמונת רקע (Supabase Storage)">
        <input
          type="text"
          value={(c.imagePath as string) ?? ""}
          onChange={(e) => onUpdate(idx, "imagePath", e.target.value)}
          dir="ltr"
          className={cls + " font-mono"}
          placeholder="pages/hero-bg.jpg"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="טקסט כפתור">
          <input
            type="text"
            value={(c.ctaText as string) ?? ""}
            onChange={(e) => onUpdate(idx, "ctaText", e.target.value)}
            className={cls}
            placeholder="קרא עוד"
          />
        </Field>
        <Field label="קישור כפתור">
          <input
            type="text"
            value={(c.ctaHref as string) ?? ""}
            onChange={(e) => onUpdate(idx, "ctaHref", e.target.value)}
            dir="ltr"
            className={cls + " font-mono"}
            placeholder="/contact"
          />
        </Field>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={(c.overlay as boolean) ?? true}
          onChange={(e) => onUpdate(idx, "overlay", e.target.checked)}
          className="rounded"
        />
        <label className="text-xs text-white/40">שכבת כהה על התמונה</label>
      </div>
    </div>
  );
}

// ── Image Editor ──

function ImageEditor({ c, idx, cls, onUpdate }: EditorProps) {
  return (
    <div className="space-y-3">
      <Field label="נתיב תמונה (Supabase Storage)">
        <input
          type="text"
          value={(c.imagePath as string) ?? ""}
          onChange={(e) => onUpdate(idx, "imagePath", e.target.value)}
          dir="ltr"
          className={cls + " font-mono"}
          placeholder="pages/my-image.jpg"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="טקסט חלופי (Alt)">
          <input
            type="text"
            value={(c.alt as string) ?? ""}
            onChange={(e) => onUpdate(idx, "alt", e.target.value)}
            className={cls}
            placeholder="תיאור התמונה"
          />
        </Field>
        <Field label="כיתוב">
          <input
            type="text"
            value={(c.caption as string) ?? ""}
            onChange={(e) => onUpdate(idx, "caption", e.target.value)}
            className={cls}
            placeholder="כיתוב מתחת (אופציונלי)"
          />
        </Field>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={(c.fullWidth as boolean) ?? false}
          onChange={(e) => onUpdate(idx, "fullWidth", e.target.checked)}
          className="rounded"
        />
        <label className="text-xs text-white/40">רוחב מלא</label>
      </div>
    </div>
  );
}

// ── CTA Editor ──

function CtaEditor({ c, idx, cls, onUpdate }: EditorProps) {
  return (
    <div className="space-y-3">
      <Field label="כותרת">
        <input
          type="text"
          value={(c.heading as string) ?? ""}
          onChange={(e) => onUpdate(idx, "heading", e.target.value)}
          className={cls}
          placeholder="רוצים לדעת עוד?"
        />
      </Field>
      <Field label="טקסט">
        <textarea
          value={(c.text as string) ?? ""}
          onChange={(e) => onUpdate(idx, "text", e.target.value)}
          rows={2}
          className={cls + " resize-y"}
          placeholder="טקסט נוסף"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="טקסט כפתור">
          <input
            type="text"
            value={(c.buttonLabel as string) ?? ""}
            onChange={(e) => onUpdate(idx, "buttonLabel", e.target.value)}
            className={cls}
            placeholder="צור קשר"
          />
        </Field>
        <Field label="קישור כפתור">
          <input
            type="text"
            value={(c.buttonHref as string) ?? ""}
            onChange={(e) => onUpdate(idx, "buttonHref", e.target.value)}
            dir="ltr"
            className={cls + " font-mono"}
            placeholder="/contact"
          />
        </Field>
      </div>
      <Field label="סגנון">
        <select
          value={(c.variant as string) ?? "primary"}
          onChange={(e) => onUpdate(idx, "variant", e.target.value)}
          className={cls}
        >
          <option value="primary">ראשי (כתום)</option>
          <option value="secondary">משני (שקוף)</option>
        </select>
      </Field>
    </div>
  );
}

// ── FAQ Editor ──

function FaqEditor({
  c,
  idx,
  cls,
  onSetContent,
}: {
  c: Record<string, unknown>;
  idx: number;
  cls: string;
  onSetContent: (idx: number, content: Record<string, unknown>) => void;
}) {
  const items = (c.items as { question: string; answer: string }[]) ?? [];

  function updateItems(newItems: { question: string; answer: string }[]) {
    onSetContent(idx, { ...c, items: newItems });
  }

  return (
    <div className="space-y-3">
      <Field label="כותרת">
        <input
          type="text"
          value={(c.heading as string) ?? ""}
          onChange={(e) => onSetContent(idx, { ...c, heading: e.target.value })}
          className={cls}
          placeholder="שאלות נפוצות"
        />
      </Field>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="rounded-lg border border-white/5 bg-white/[0.02] p-3 space-y-2"
          >
            <div className="flex items-start gap-2">
              <input
                type="text"
                value={item.question}
                onChange={(e) => {
                  const newItems = [...items];
                  newItems[i] = { ...newItems[i], question: e.target.value };
                  updateItems(newItems);
                }}
                className={cls + " flex-1"}
                placeholder="שאלה"
              />
              <button
                onClick={() => updateItems(items.filter((_, j) => j !== i))}
                className="p-1 rounded hover:bg-red-500/20 transition-colors shrink-0 mt-1"
              >
                <Trash2 className="w-3 h-3 text-white/30 hover:text-red-400" />
              </button>
            </div>
            <textarea
              value={item.answer}
              onChange={(e) => {
                const newItems = [...items];
                newItems[i] = { ...newItems[i], answer: e.target.value };
                updateItems(newItems);
              }}
              rows={2}
              className={cls + " resize-y"}
              placeholder="תשובה"
            />
          </div>
        ))}
        <button
          onClick={() =>
            updateItems([...items, { question: "", answer: "" }])
          }
          className="inline-flex items-center gap-0.5 text-[11px] text-brand-orange hover:text-brand-orange-hover transition-colors"
        >
          <Plus className="w-3 h-3" />
          הוסף שאלה
        </button>
      </div>
    </div>
  );
}

// ── Testimonials Editor ──

function TestimonialsEditor({
  c,
  idx,
  cls,
  onSetContent,
}: {
  c: Record<string, unknown>;
  idx: number;
  cls: string;
  onSetContent: (idx: number, content: Record<string, unknown>) => void;
}) {
  const items = (c.items as { name: string; text: string; role: string }[]) ?? [];

  function updateItems(newItems: { name: string; text: string; role: string }[]) {
    onSetContent(idx, { ...c, items: newItems });
  }

  return (
    <div className="space-y-3">
      <Field label="כותרת">
        <input
          type="text"
          value={(c.heading as string) ?? ""}
          onChange={(e) => onSetContent(idx, { ...c, heading: e.target.value })}
          className={cls}
          placeholder="מה הלקוחות אומרים"
        />
      </Field>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="rounded-lg border border-white/5 bg-white/[0.02] p-3 space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={item.name}
                onChange={(e) => {
                  const newItems = [...items];
                  newItems[i] = { ...newItems[i], name: e.target.value };
                  updateItems(newItems);
                }}
                className={cls + " flex-1"}
                placeholder="שם"
              />
              <input
                type="text"
                value={item.role}
                onChange={(e) => {
                  const newItems = [...items];
                  newItems[i] = { ...newItems[i], role: e.target.value };
                  updateItems(newItems);
                }}
                className={cls + " w-32"}
                placeholder="תפקיד"
              />
              <button
                onClick={() => updateItems(items.filter((_, j) => j !== i))}
                className="p-1 rounded hover:bg-red-500/20 transition-colors shrink-0"
              >
                <Trash2 className="w-3 h-3 text-white/30 hover:text-red-400" />
              </button>
            </div>
            <textarea
              value={item.text}
              onChange={(e) => {
                const newItems = [...items];
                newItems[i] = { ...newItems[i], text: e.target.value };
                updateItems(newItems);
              }}
              rows={2}
              className={cls + " resize-y"}
              placeholder="טקסט ההמלצה"
            />
          </div>
        ))}
        <button
          onClick={() =>
            updateItems([...items, { name: "", text: "", role: "" }])
          }
          className="inline-flex items-center gap-0.5 text-[11px] text-brand-orange hover:text-brand-orange-hover transition-colors"
        >
          <Plus className="w-3 h-3" />
          הוסף המלצה
        </button>
      </div>
    </div>
  );
}

// ── Gallery Editor ──

function GalleryEditor({
  c,
  idx,
  cls,
  onUpdate,
  onSetContent,
}: {
  c: Record<string, unknown>;
  idx: number;
  cls: string;
  onUpdate: (idx: number, field: string, value: unknown) => void;
  onSetContent: (idx: number, content: Record<string, unknown>) => void;
}) {
  const images = (c.images as { path: string; alt: string }[]) ?? [];

  function updateImages(newImages: { path: string; alt: string }[]) {
    onSetContent(idx, { ...c, images: newImages });
  }

  return (
    <div className="space-y-3">
      <Field label="כותרת">
        <input
          type="text"
          value={(c.heading as string) ?? ""}
          onChange={(e) => onUpdate(idx, "heading", e.target.value)}
          className={cls}
          placeholder="גלריה"
        />
      </Field>
      <Field label="עמודות">
        <select
          value={String((c.columns as number) ?? 3)}
          onChange={(e) =>
            onUpdate(idx, "columns", parseInt(e.target.value))
          }
          className={cls + " w-24"}
        >
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
      </Field>
      <div className="space-y-2">
        {images.map((img, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={img.path}
              onChange={(e) => {
                const newImages = [...images];
                newImages[i] = { ...newImages[i], path: e.target.value };
                updateImages(newImages);
              }}
              dir="ltr"
              className={cls + " flex-1 font-mono"}
              placeholder="pages/gallery-1.jpg"
            />
            <input
              type="text"
              value={img.alt}
              onChange={(e) => {
                const newImages = [...images];
                newImages[i] = { ...newImages[i], alt: e.target.value };
                updateImages(newImages);
              }}
              className={cls + " w-32"}
              placeholder="alt"
            />
            <button
              onClick={() => updateImages(images.filter((_, j) => j !== i))}
              className="p-1 rounded hover:bg-red-500/20 transition-colors shrink-0"
            >
              <Trash2 className="w-3 h-3 text-white/30 hover:text-red-400" />
            </button>
          </div>
        ))}
        <button
          onClick={() =>
            updateImages([...images, { path: "", alt: "" }])
          }
          className="inline-flex items-center gap-0.5 text-[11px] text-brand-orange hover:text-brand-orange-hover transition-colors"
        >
          <Plus className="w-3 h-3" />
          הוסף תמונה
        </button>
      </div>
    </div>
  );
}

// ── Two Columns Editor ──

function TwoColumnsEditor({ c, idx, cls, onUpdate }: EditorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <p className="text-xs text-white/30 font-medium">צד ימין</p>
        <Field label="כותרת">
          <input
            type="text"
            value={(c.rightTitle as string) ?? ""}
            onChange={(e) => onUpdate(idx, "rightTitle", e.target.value)}
            className={cls}
          />
        </Field>
        <Field label="תוכן">
          <textarea
            value={(c.rightContent as string) ?? ""}
            onChange={(e) =>
              onUpdate(idx, "rightContent", e.target.value)
            }
            rows={4}
            className={cls + " resize-y"}
          />
        </Field>
      </div>
      <div className="space-y-3">
        <p className="text-xs text-white/30 font-medium">צד שמאל</p>
        <Field label="כותרת">
          <input
            type="text"
            value={(c.leftTitle as string) ?? ""}
            onChange={(e) => onUpdate(idx, "leftTitle", e.target.value)}
            className={cls}
          />
        </Field>
        <Field label="תוכן">
          <textarea
            value={(c.leftContent as string) ?? ""}
            onChange={(e) =>
              onUpdate(idx, "leftContent", e.target.value)
            }
            rows={4}
            className={cls + " resize-y"}
          />
        </Field>
      </div>
    </div>
  );
}

// ── Shared Field wrapper ──

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs text-white/40 mb-1">{label}</label>
      {children}
    </div>
  );
}
