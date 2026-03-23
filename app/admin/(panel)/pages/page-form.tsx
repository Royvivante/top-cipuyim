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
} from "lucide-react";
import { createPage, updatePage } from "@/lib/actions/pages";

interface SectionData {
  title: string;
  content: string;
  items: string[];
  suffix: string;
}

interface PageFormData {
  title: string;
  slug: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  isPublished: boolean;
  sections: SectionData[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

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

  const [form, setForm] = useState<PageFormData>(
    initial ?? {
      title: "",
      slug: "",
      subtitle: "",
      seoTitle: "",
      seoDescription: "",
      isPublished: false,
      sections: [{ title: "", content: "", items: [], suffix: "" }],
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

  function updateSection(idx: number, field: keyof SectionData, value: unknown) {
    setForm((prev) => {
      const sections = [...prev.sections];
      sections[idx] = { ...sections[idx], [field]: value };
      return { ...prev, sections };
    });
    setSaved(false);
  }

  function addSection() {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        { title: "", content: "", items: [], suffix: "" },
      ],
    }));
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

  // ── Items helpers ──

  function addItem(sectionIdx: number) {
    setForm((prev) => {
      const sections = [...prev.sections];
      sections[sectionIdx] = {
        ...sections[sectionIdx],
        items: [...sections[sectionIdx].items, ""],
      };
      return { ...prev, sections };
    });
    setSaved(false);
  }

  function updateItem(sectionIdx: number, itemIdx: number, value: string) {
    setForm((prev) => {
      const sections = [...prev.sections];
      const items = [...sections[sectionIdx].items];
      items[itemIdx] = value;
      sections[sectionIdx] = { ...sections[sectionIdx], items };
      return { ...prev, sections };
    });
    setSaved(false);
  }

  function removeItem(sectionIdx: number, itemIdx: number) {
    setForm((prev) => {
      const sections = [...prev.sections];
      const items = sections[sectionIdx].items.filter(
        (_, i) => i !== itemIdx
      );
      sections[sectionIdx] = { ...sections[sectionIdx], items };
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
      content: {
        sections: form.sections.filter(
          (s) => s.title || s.content || s.items.length > 0
        ),
      },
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

      {/* Sections builder */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            תוכן הדף — סקשנים
          </h3>
          <button
            onClick={addSection}
            className="inline-flex items-center gap-1 text-sm text-brand-orange hover:text-brand-orange-hover font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            הוסף סקשן
          </button>
        </div>

        {form.sections.length === 0 && (
          <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
            <p className="text-white/30 text-sm mb-3">
              אין סקשנים עדיין
            </p>
            <button
              onClick={addSection}
              className="inline-flex items-center gap-1 text-sm text-brand-orange hover:text-brand-orange-hover font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              הוסף סקשן ראשון
            </button>
          </div>
        )}

        {form.sections.map((section, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-4"
          >
            {/* Section header */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/30 font-medium">
                סקשן {idx + 1}
              </span>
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
                  title="מחק סקשן"
                >
                  <Trash2 className="w-4 h-4 text-white/30 hover:text-red-400 transition-colors" />
                </button>
              </div>
            </div>

            {/* Section title */}
            <div>
              <label className="block text-xs text-white/40 mb-1">
                כותרת סקשן
              </label>
              <input
                type="text"
                value={section.title}
                onChange={(e) =>
                  updateSection(idx, "title", e.target.value)
                }
                className={inputCls}
                placeholder="כותרת (אופציונלי)"
              />
            </div>

            {/* Section content */}
            <div>
              <label className="block text-xs text-white/40 mb-1">
                תוכן טקסט
              </label>
              <textarea
                value={section.content}
                onChange={(e) =>
                  updateSection(idx, "content", e.target.value)
                }
                rows={4}
                className={inputCls + " resize-y"}
                placeholder="פסקת טקסט (אופציונלי)"
              />
            </div>

            {/* Section items */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/40">
                  פריטי רשימה
                </label>
                <button
                  onClick={() => addItem(idx)}
                  className="inline-flex items-center gap-0.5 text-[11px] text-brand-orange hover:text-brand-orange-hover transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  הוסף
                </button>
              </div>
              {section.items.length > 0 && (
                <div className="space-y-1.5">
                  {section.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center gap-2">
                      <span className="text-white/20 text-xs">•</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          updateItem(idx, itemIdx, e.target.value)
                        }
                        className={inputCls + " flex-1"}
                        placeholder="פריט ברשימה"
                      />
                      <button
                        onClick={() => removeItem(idx, itemIdx)}
                        className="p-1 rounded hover:bg-red-500/20 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3 h-3 text-white/30 hover:text-red-400 transition-colors" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section suffix */}
            <div>
              <label className="block text-xs text-white/40 mb-1">
                טקסט סיום (אחרי הרשימה)
              </label>
              <textarea
                value={section.suffix}
                onChange={(e) =>
                  updateSection(idx, "suffix", e.target.value)
                }
                rows={2}
                className={inputCls + " resize-y"}
                placeholder="טקסט נוסף אחרי הרשימה (אופציונלי)"
              />
            </div>
          </div>
        ))}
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
