"use client";

import { useState, useCallback } from "react";
import {
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  GripVertical,
  Eye,
  EyeOff,
} from "lucide-react";
import { updateGalleryPageConfig } from "@/lib/actions/gallery-config";
import type { GalleryPageConfig } from "@/lib/supabase/queries/gallery-config";

const SECTION_LABELS: Record<string, string> = {
  hero: "הירו (באנר עליון)",
  stats: "סטטיסטיקות",
  filters: "סרגל פילטרים",
  grid: "גריד עבודות",
  cta: "קריאה לפעולה (CTA)",
};

const ALL_SECTIONS = ["hero", "stats", "filters", "grid", "cta"];

const ICON_OPTIONS = [
  { value: "camera", label: "מצלמה" },
  { value: "calendar", label: "לוח שנה" },
  { value: "star", label: "כוכב" },
  { value: "award", label: "פרס" },
  { value: "users", label: "משתמשים" },
  { value: "heart", label: "לב" },
  { value: "zap", label: "ברק" },
  { value: "shield", label: "מגן" },
];

const SERVICE_KEYS = ["ppf", "tinting", "ceramic", "wrapping", "accessories"];
const SERVICE_LABELS: Record<string, string> = {
  ppf: "PPF",
  tinting: "חלונות כהים",
  ceramic: "ציפוי קרמי",
  wrapping: "ראפינג",
  accessories: "אביזרים",
};

interface Props {
  initial: GalleryPageConfig;
}

export function GalleryPageEditorClient({ initial }: Props) {
  const [config, setConfig] = useState<GalleryPageConfig>(initial);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [openSection, setOpenSection] = useState<string | null>("hero");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  async function handleSave() {
    setSaving(true);
    const result = await updateGalleryPageConfig(config);
    setSaving(false);
    if (result.success) {
      showToast("נשמר בהצלחה!");
    } else {
      showToast(`שגיאה: ${result.error}`);
    }
  }

  function updateHero(field: string, value: string) {
    setConfig((c) => ({
      ...c,
      hero: { ...c.hero, [field]: value },
    }));
  }

  function updateCta(field: string, value: string) {
    setConfig((c) => ({
      ...c,
      cta: { ...c.cta, [field]: value },
    }));
  }

  function updateSeo(field: string, value: string) {
    setConfig((c) => ({
      ...c,
      seo: { ...c.seo, [field]: value },
    }));
  }

  function updateStat(index: number, field: string, value: string | number) {
    setConfig((c) => {
      const stats = [...c.stats];
      stats[index] = { ...stats[index], [field]: value };
      return { ...c, stats };
    });
  }

  function addStat() {
    setConfig((c) => ({
      ...c,
      stats: [
        ...c.stats,
        { value: 0, suffix: "", label: "", icon: "star" },
      ],
    }));
  }

  function removeStat(index: number) {
    setConfig((c) => ({
      ...c,
      stats: c.stats.filter((_, i) => i !== index),
    }));
  }

  function updateFilterLabel(key: string, value: string) {
    setConfig((c) => ({
      ...c,
      filterLabels: { ...c.filterLabels, [key]: value },
    }));
  }

  function toggleSection(sectionKey: string) {
    setConfig((c) => {
      const sections = [...c.sections];
      const idx = sections.indexOf(sectionKey);
      if (idx >= 0) {
        sections.splice(idx, 1);
      } else {
        sections.push(sectionKey);
      }
      return { ...c, sections };
    });
  }

  function moveSectionOrder(index: number, dir: "up" | "down") {
    setConfig((c) => {
      const sections = [...c.sections];
      const swapIdx = dir === "up" ? index - 1 : index + 1;
      if (swapIdx < 0 || swapIdx >= sections.length) return c;
      [sections[index], sections[swapIdx]] = [sections[swapIdx], sections[index]];
      return { ...c, sections };
    });
  }

  function updateServiceMeta(
    serviceKey: string,
    field: string,
    value: string
  ) {
    setConfig((c) => {
      const existing = c.serviceMeta[serviceKey] || {
        badge: "",
        title: "",
        subtitle: "",
        seoTitle: "",
        seoDescription: "",
      };
      return {
        ...c,
        serviceMeta: {
          ...c.serviceMeta,
          [serviceKey]: {
            ...existing,
            [field]: value,
          },
        },
      };
    });
  }

  const inputCls =
    "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors";

  const toggle = (key: string) =>
    setOpenSection((v) => (v === key ? null : key));

  return (
    <div className="space-y-4 pb-24">
      {/* ── Hero ── */}
      <CollapsibleCard
        title="הירו (באנר עליון)"
        isOpen={openSection === "hero"}
        onToggle={() => toggle("hero")}
      >
        <div className="space-y-4">
          <Field label="תג (Badge)">
            <input
              className={inputCls}
              value={config.hero.badge}
              onChange={(e) => updateHero("badge", e.target.value)}
            />
          </Field>
          <Field label="כותרת">
            <input
              className={inputCls}
              value={config.hero.title}
              onChange={(e) => updateHero("title", e.target.value)}
            />
          </Field>
          <Field label="תת כותרת">
            <textarea
              className={inputCls}
              rows={2}
              value={config.hero.subtitle}
              onChange={(e) => updateHero("subtitle", e.target.value)}
            />
          </Field>
        </div>
      </CollapsibleCard>

      {/* ── Stats ── */}
      <CollapsibleCard
        title="סטטיסטיקות"
        isOpen={openSection === "stats"}
        onToggle={() => toggle("stats")}
      >
        <div className="space-y-4">
          {config.stats.map((stat, i) => (
            <div
              key={i}
              className="bg-white/[0.02] border border-white/5 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/70">
                  סטטיסטיקה {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeStat(i)}
                  className="text-red-400 hover:text-red-300 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="ערך">
                  <input
                    type="number"
                    step="any"
                    className={inputCls}
                    value={stat.value}
                    onChange={(e) =>
                      updateStat(i, "value", parseFloat(e.target.value) || 0)
                    }
                  />
                </Field>
                <Field label="סיומת">
                  <input
                    className={inputCls}
                    value={stat.suffix}
                    onChange={(e) => updateStat(i, "suffix", e.target.value)}
                    placeholder='למשל: +, %'
                  />
                </Field>
              </div>
              <Field label="תווית">
                <input
                  className={inputCls}
                  value={stat.label}
                  onChange={(e) => updateStat(i, "label", e.target.value)}
                />
              </Field>
              <Field label="אייקון">
                <select
                  className={inputCls}
                  value={stat.icon}
                  onChange={(e) => updateStat(i, "icon", e.target.value)}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          ))}
          <button
            type="button"
            onClick={addStat}
            className="flex items-center gap-2 text-sm text-brand-orange hover:text-brand-orange-hover transition-colors"
          >
            <Plus className="w-4 h-4" />
            הוסף סטטיסטיקה
          </button>
        </div>
      </CollapsibleCard>

      {/* ── Filter Labels ── */}
      <CollapsibleCard
        title="תוויות פילטרים"
        isOpen={openSection === "filters"}
        onToggle={() => toggle("filters")}
      >
        <div className="space-y-3">
          {Object.entries(config.filterLabels).map(([key, label]) => (
            <Field key={key} label={`${key}`}>
              <input
                className={inputCls}
                value={label}
                onChange={(e) => updateFilterLabel(key, e.target.value)}
              />
            </Field>
          ))}
          <Field label="טקסט מצב ריק">
            <input
              className={inputCls}
              value={config.emptyStateText}
              onChange={(e) =>
                setConfig((c) => ({ ...c, emptyStateText: e.target.value }))
              }
            />
          </Field>
        </div>
      </CollapsibleCard>

      {/* ── CTA ── */}
      <CollapsibleCard
        title="קריאה לפעולה (CTA)"
        isOpen={openSection === "cta"}
        onToggle={() => toggle("cta")}
      >
        <div className="space-y-4">
          <Field label="כותרת">
            <input
              className={inputCls}
              value={config.cta.heading}
              onChange={(e) => updateCta("heading", e.target.value)}
            />
          </Field>
          <Field label="טקסט">
            <textarea
              className={inputCls}
              rows={2}
              value={config.cta.text}
              onChange={(e) => updateCta("text", e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="טקסט כפתור">
              <input
                className={inputCls}
                value={config.cta.buttonLabel}
                onChange={(e) => updateCta("buttonLabel", e.target.value)}
              />
            </Field>
            <Field label="קישור כפתור">
              <input
                className={inputCls}
                dir="ltr"
                value={config.cta.buttonHref}
                onChange={(e) => updateCta("buttonHref", e.target.value)}
              />
            </Field>
          </div>
        </div>
      </CollapsibleCard>

      {/* ── Section Order ── */}
      <CollapsibleCard
        title="סדר סקשנים ונראות"
        isOpen={openSection === "order"}
        onToggle={() => toggle("order")}
      >
        <div className="space-y-2">
          {config.sections.map((sectionKey, i) => (
            <div
              key={sectionKey}
              className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded-lg px-4 py-3"
            >
              <GripVertical className="w-4 h-4 text-white/30 shrink-0" />
              <span className="text-sm text-white flex-1">
                {SECTION_LABELS[sectionKey] || sectionKey}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveSectionOrder(i, "up")}
                  disabled={i === 0}
                  className="p-1 text-white/40 hover:text-white disabled:opacity-20"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveSectionOrder(i, "down")}
                  disabled={i === config.sections.length - 1}
                  className="p-1 text-white/40 hover:text-white disabled:opacity-20"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleSection(sectionKey)}
                  className="p-1 text-red-400 hover:text-red-300"
                  title="הסתר סקשן"
                >
                  <EyeOff className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Hidden sections */}
          {ALL_SECTIONS.filter((s) => !config.sections.includes(s)).map(
            (sectionKey) => (
              <div
                key={sectionKey}
                className="flex items-center gap-3 bg-white/[0.01] border border-white/5 rounded-lg px-4 py-3 opacity-50"
              >
                <Eye className="w-4 h-4 text-white/20 shrink-0" />
                <span className="text-sm text-white/40 flex-1">
                  {SECTION_LABELS[sectionKey] || sectionKey} (מוסתר)
                </span>
                <button
                  type="button"
                  onClick={() => toggleSection(sectionKey)}
                  className="p-1 text-green-400 hover:text-green-300"
                  title="הצג סקשן"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            )
          )}
        </div>
      </CollapsibleCard>

      {/* ── SEO ── */}
      <CollapsibleCard
        title="SEO"
        isOpen={openSection === "seo"}
        onToggle={() => toggle("seo")}
      >
        <div className="space-y-4">
          <Field label="כותרת SEO">
            <input
              className={inputCls}
              value={config.seo.title}
              onChange={(e) => updateSeo("title", e.target.value)}
            />
          </Field>
          <Field label="תיאור SEO">
            <textarea
              className={inputCls}
              rows={2}
              value={config.seo.description}
              onChange={(e) => updateSeo("description", e.target.value)}
            />
          </Field>
          {/* Google-style preview */}
          <div className="bg-white/[0.02] rounded-xl p-4 space-y-1">
            <p className="text-xs text-white/40 mb-2">תצוגה מקדימה בגוגל:</p>
            <p className="text-[#8ab4f8] text-base truncate">
              {config.seo.title || "כותרת העמוד"}
            </p>
            <p className="text-green-400/70 text-xs" dir="ltr">
              top-cipuyim.co.il/gallery
            </p>
            <p className="text-white/50 text-sm line-clamp-2">
              {config.seo.description || "תיאור העמוד..."}
            </p>
          </div>
        </div>
      </CollapsibleCard>

      {/* ── Service Meta ── */}
      <CollapsibleCard
        title="מטא שירותים (דפי /gallery/[service])"
        isOpen={openSection === "serviceMeta"}
        onToggle={() => toggle("serviceMeta")}
      >
        <p className="text-xs text-white/40 mb-4">
          תוכן הירו ו-SEO לכל דף שירות (/gallery/ppf, /gallery/tinting וכו&apos;)
        </p>
        <div className="space-y-4">
          {SERVICE_KEYS.map((key) => {
            const meta = config.serviceMeta[key] || {
              badge: "",
              title: "",
              subtitle: "",
              seoTitle: "",
              seoDescription: "",
            };
            return (
              <details
                key={key}
                className="bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden"
              >
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-white flex items-center justify-between">
                  {SERVICE_LABELS[key]}
                  <ChevronDown className="w-4 h-4 text-white/40" />
                </summary>
                <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                  <Field label="תג (Badge)">
                    <input
                      className={inputCls}
                      value={meta.badge}
                      onChange={(e) =>
                        updateServiceMeta(key, "badge", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="כותרת">
                    <input
                      className={inputCls}
                      value={meta.title}
                      onChange={(e) =>
                        updateServiceMeta(key, "title", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="תת כותרת">
                    <textarea
                      className={inputCls}
                      rows={2}
                      value={meta.subtitle}
                      onChange={(e) =>
                        updateServiceMeta(key, "subtitle", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="כותרת SEO">
                    <input
                      className={inputCls}
                      value={meta.seoTitle}
                      onChange={(e) =>
                        updateServiceMeta(key, "seoTitle", e.target.value)
                      }
                    />
                  </Field>
                  <Field label="תיאור SEO">
                    <textarea
                      className={inputCls}
                      rows={2}
                      value={meta.seoDescription}
                      onChange={(e) =>
                        updateServiceMeta(key, "seoDescription", e.target.value)
                      }
                    />
                  </Field>
                </div>
              </details>
            );
          })}
        </div>
      </CollapsibleCard>

      {/* ── Save Bar ── */}
      <div className="fixed bottom-0 inset-x-0 md:right-0 md:left-64 bg-[#111]/95 backdrop-blur border-t border-white/10 px-6 py-3 flex items-center justify-between z-40">
        <div>
          {toast && (
            <span
              className={`text-sm ${
                toast.startsWith("שגיאה") ? "text-red-400" : "text-green-400"
              }`}
            >
              {toast}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "שומר..." : "שמור שינויים"}
        </button>
      </div>
    </div>
  );
}

// ── Reusable Components ──

function CollapsibleCard({
  title,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-surface-elevated/50 border border-white/5 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
      >
        <span className="text-base font-semibold text-white">{title}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-white/40" />
        ) : (
          <ChevronDown className="w-5 h-5 text-white/40" />
        )}
      </button>
      {isOpen && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm text-white/60 mb-1 block">{label}</span>
      {children}
    </label>
  );
}
