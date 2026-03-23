"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Palette,
  Type,
  Layers,
  LayoutGrid,
  SlidersHorizontal,
  Save,
  Upload,
  RotateCcw,
  Loader2,
  SwatchBook,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ThemeConfig } from "@/lib/theme/types";
import { DEFAULT_THEME, THEME_PRESETS } from "@/lib/theme/defaults";
import { applyTheme } from "@/lib/theme/apply-theme";
import { deriveHoverColor, deriveActiveColor, validateThemeContrast, type ContrastError } from "@/lib/theme/color-utils";
import { saveThemeDraft, publishTheme, resetTheme } from "@/lib/actions/theme";
import { ColorPickerField } from "./components/color-picker-field";
import { PresetPicker } from "./components/preset-picker";
import { VariantSelector } from "./components/variant-selector";

const TABS = [
  { id: "colors", label: "צבעים", icon: Palette },
  { id: "typography", label: "טיפוגרפיה", icon: Type },
  { id: "components", label: "רכיבים", icon: Layers },
  { id: "layout", label: "פריסה", icon: LayoutGrid },
  { id: "variants", label: "סגנון סקציות", icon: SlidersHorizontal },
] as const;

type TabId = (typeof TABS)[number]["id"];

interface DesignEditorClientProps {
  publishedTheme: ThemeConfig;
  draftTheme: ThemeConfig | null;
}

export function DesignEditorClient({
  publishedTheme,
  draftTheme,
}: DesignEditorClientProps) {
  const [activeTab, setActiveTab] = useState<TabId>("colors");
  const [theme, setTheme] = useState<ThemeConfig>(draftTheme ?? publishedTheme);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [showPresetPicker, setShowPresetPicker] = useState(false);
  const [showConfirmPublish, setShowConfirmPublish] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const hasDraft = draftTheme !== null;
  const isDirty = JSON.stringify(theme) !== JSON.stringify(publishedTheme);
  const contrastErrors = validateThemeContrast(theme.colors);
  const hasContrastErrors = contrastErrors.length > 0;

  // Live preview — apply theme changes to document
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Restore published theme on unmount
  useEffect(() => {
    return () => {
      applyTheme(publishedTheme);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const updateColors = useCallback(
    (key: keyof ThemeConfig["colors"], value: string) => {
      setTheme((prev) => {
        const colors = { ...prev.colors, [key]: value };
        // Auto-derive hover/active from primary
        if (key === "brandPrimary") {
          colors.brandPrimaryHover = deriveHoverColor(value);
          colors.brandPrimaryActive = deriveActiveColor(value);
        }
        return { ...prev, colors };
      });
    },
    []
  );

  const updateTypography = useCallback(
    (key: keyof ThemeConfig["typography"], value: string) => {
      setTheme((prev) => ({
        ...prev,
        typography: { ...prev.typography, [key]: value },
      }));
    },
    []
  );

  const updateComponents = useCallback(
    (key: keyof ThemeConfig["components"], value: string) => {
      setTheme((prev) => ({
        ...prev,
        components: { ...prev.components, [key]: value },
      }));
    },
    []
  );

  const updateLayout = useCallback(
    (key: keyof ThemeConfig["layout"], value: string | number) => {
      setTheme((prev) => ({
        ...prev,
        layout: { ...prev.layout, [key]: value },
      }));
    },
    []
  );

  const updateVariant = useCallback(
    (key: keyof ThemeConfig["sectionVariants"], value: string) => {
      setTheme((prev) => ({
        ...prev,
        sectionVariants: { ...prev.sectionVariants, [key]: value },
      }));
    },
    []
  );

  async function handleSaveDraft() {
    setSaving(true);
    const result = await saveThemeDraft(theme);
    setSaving(false);
    showToast(result.success ? "הטיוטה נשמרה" : result.error ?? "שגיאה");
  }

  async function handlePublish() {
    setPublishing(true);
    const result = await publishTheme(theme);
    setPublishing(false);
    setShowConfirmPublish(false);
    showToast(result.success ? "הנושא פורסם בהצלחה" : result.error ?? "שגיאה");
  }

  async function handleReset() {
    const result = await resetTheme();
    if (result.success) {
      setTheme(DEFAULT_THEME);
      applyTheme(DEFAULT_THEME);
      showToast("הנושא אופס לברירת מחדל");
    } else {
      showToast(result.error ?? "שגיאה");
    }
    setShowConfirmReset(false);
  }

  function handlePresetSelect(presetKey: string) {
    const preset = THEME_PRESETS[presetKey];
    if (preset) {
      setTheme(preset.theme);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Tabs */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-white/10 overflow-x-auto shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
              activeTab === tab.id
                ? "bg-brand-orange/10 text-brand-orange"
                : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            {tab.id === "colors" && hasContrastErrors && (
              <span className="w-2 h-2 rounded-full bg-red-500" />
            )}
          </button>
        ))}
        {/* Badges */}
        {hasContrastErrors && (
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium whitespace-nowrap">
            בעיות ניגודיות
          </span>
        )}
        {(hasDraft || isDirty) && (
          <span className={cn("text-[11px] px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange font-medium whitespace-nowrap", !hasContrastErrors && "mr-auto")}>
            טיוטה לא מפורסמת
          </span>
        )}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {activeTab === "colors" && (
            <ColorsTab
              colors={theme.colors}
              onChange={updateColors}
              onOpenPresets={() => setShowPresetPicker(true)}
              contrastErrors={contrastErrors}
            />
          )}
          {activeTab === "typography" && (
            <TypographyTab
              typography={theme.typography}
              onChange={updateTypography}
            />
          )}
          {activeTab === "components" && (
            <ComponentsTab
              components={theme.components}
              onChange={updateComponents}
            />
          )}
          {activeTab === "layout" && (
            <LayoutTab layout={theme.layout} onChange={updateLayout} />
          )}
          {activeTab === "variants" && (
            <VariantsTab
              variants={theme.sectionVariants}
              onChange={updateVariant}
            />
          )}
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#111] shrink-0 flex-wrap">
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          שמור טיוטה
        </button>
        <button
          type="button"
          onClick={() => {
            if (hasContrastErrors) {
              setActiveTab("colors");
              showToast("יש בעיות ניגודיות — תקנו לפני פרסום");
              return;
            }
            setShowConfirmPublish(true);
          }}
          disabled={publishing || hasContrastErrors}
          title={hasContrastErrors ? "יש בעיות ניגודיות — לא ניתן לפרסם" : undefined}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50",
            hasContrastErrors
              ? "bg-white/5 text-white/30 border border-white/10 cursor-not-allowed"
              : "bg-brand-orange hover:bg-brand-orange-hover text-white"
          )}
        >
          {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          פרסם שינויים
        </button>
        <button
          type="button"
          onClick={() => setShowConfirmReset(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white/40 hover:text-white/70 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          איפוס
        </button>
        <button
          type="button"
          onClick={() => setShowPresetPicker(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white/40 hover:text-white/70 transition-colors mr-auto"
        >
          <SwatchBook className="w-4 h-4" />
          ערכות נושא
        </button>
      </div>

      {/* Preset picker modal */}
      {showPresetPicker && (
        <PresetPicker
          onSelect={handlePresetSelect}
          onClose={() => setShowPresetPicker(false)}
        />
      )}

      {/* Publish confirmation */}
      {showConfirmPublish && (
        <ConfirmDialog
          title="פרסם נושא"
          message="האם לפרסם את שינויי העיצוב? השינויים ייכנסו לתוקף באתר מיד."
          confirmLabel="פרסם"
          onConfirm={handlePublish}
          onCancel={() => setShowConfirmPublish(false)}
          loading={publishing}
        />
      )}

      {/* Reset confirmation */}
      {showConfirmReset && (
        <ConfirmDialog
          title="איפוס נושא"
          message="האם לאפס את כל שינויי העיצוב לברירת מחדל? פעולה זו בלתי הפיכה."
          confirmLabel="אפס"
          variant="danger"
          onConfirm={handleReset}
          onCancel={() => setShowConfirmReset(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-white/10 backdrop-blur-md text-white text-sm font-medium border border-white/10 animate-[fade-in_0.2s_ease-out]">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════
   Tab Panels
   ══════════════════════════════════════════════ */

function ColorsTab({
  colors,
  onChange,
  onOpenPresets,
  contrastErrors,
}: {
  colors: ThemeConfig["colors"];
  onChange: (key: keyof ThemeConfig["colors"], value: string) => void;
  onOpenPresets: () => void;
  contrastErrors: ContrastError[];
}) {
  return (
    <>
      {/* Contrast error banner */}
      {contrastErrors.length > 0 && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 space-y-3">
          <p className="text-sm font-bold text-red-400">
            ניגודיות לא מספקת — לא ניתן לפרסם
          </p>
          <ul className="space-y-2">
            {contrastErrors.map((err, i) => (
              <li key={i} className="flex items-center gap-2 text-xs text-white/70">
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className="inline-block w-4 h-4 rounded border border-white/20"
                    style={{ backgroundColor: err.textColor }}
                  />
                  <span className="text-white/40">על</span>
                  <span
                    className="inline-block w-4 h-4 rounded border border-white/20"
                    style={{ backgroundColor: err.bgColor }}
                  />
                </div>
                <span>
                  {err.textLabel} על {err.bgLabel} — יחס {err.ratio}:1
                  {err.ratio < 2 ? " (כמעט בלתי קריא)" : " (נמוך מדי)"}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-white/40">
            נדרש יחס ניגודיות של 3:1 לפחות. שנו את צבעי הטקסט או הרקע.
          </p>
        </div>
      )}

      <SectionCard title="צבע ראשי" description="הצבע המרכזי של האתר — כפתורים, קישורים, הדגשות">
        <ColorPickerField
          label="צבע ראשי (Brand)"
          value={colors.brandPrimary}
          onChange={(v) => onChange("brandPrimary", v)}
          contrastAgainst={colors.surfaceDark}
        />
        <ColorPickerField
          label="Hover"
          value={colors.brandPrimaryHover}
          onChange={(v) => onChange("brandPrimaryHover", v)}
        />
        <ColorPickerField
          label="Active"
          value={colors.brandPrimaryActive}
          onChange={(v) => onChange("brandPrimaryActive", v)}
        />
        <button
          type="button"
          onClick={onOpenPresets}
          className="mt-2 text-xs text-brand-orange hover:underline"
        >
          טען מערכת נושא מוכנה
        </button>
      </SectionCard>

      <SectionCard title="משטחים" description="צבעי הרקע והשטחים באתר">
        <ColorPickerField label="רקע כהה" value={colors.surfaceDark} onChange={(v) => onChange("surfaceDark", v)} />
        <ColorPickerField label="רקע כהה יותר" value={colors.surfaceDarker} onChange={(v) => onChange("surfaceDarker", v)} />
        <ColorPickerField label="קווים" value={colors.surfaceLine} onChange={(v) => onChange("surfaceLine", v)} />
        <ColorPickerField label="משטח מורם" value={colors.surfaceElevated} onChange={(v) => onChange("surfaceElevated", v)} />
      </SectionCard>

      <SectionCard title="טקסט" description="צבעי הטקסט הראשי והמשני">
        <ColorPickerField
          label="טקסט ראשי"
          value={colors.textPrimary}
          onChange={(v) => onChange("textPrimary", v)}
          contrastAgainst={colors.surfaceDark}
        />
        <ColorPickerField
          label="טקסט משני"
          value={colors.textSecondary}
          onChange={(v) => onChange("textSecondary", v)}
          contrastAgainst={colors.surfaceDark}
        />
      </SectionCard>

      <SectionCard title="סטטוסים" description="צבעים להודעות מערכת — הצלחה, אזהרה, שגיאה">
        <ColorPickerField label="הצלחה" value={colors.statusSuccess} onChange={(v) => onChange("statusSuccess", v)} />
        <ColorPickerField label="אזהרה" value={colors.statusWarning} onChange={(v) => onChange("statusWarning", v)} />
        <ColorPickerField label="שגיאה" value={colors.statusError} onChange={(v) => onChange("statusError", v)} />
      </SectionCard>
    </>
  );
}

function TypographyTab({
  typography,
  onChange,
}: {
  typography: ThemeConfig["typography"];
  onChange: (key: keyof ThemeConfig["typography"], value: string) => void;
}) {
  const fontOptions = [
    { value: "heebo", label: "Heebo" },
    { value: "inter", label: "Inter" },
    { value: "rubik", label: "Rubik" },
    { value: "assistant", label: "Assistant" },
  ];

  return (
    <>
      <SectionCard title="גופנים" description="בחרו גופנים לכותרות ולטקסט רגיל">
        <SelectField
          label="גופן כותרות"
          value={typography.headingFont}
          options={fontOptions}
          onChange={(v) => onChange("headingFont", v)}
        />
        <SelectField
          label="גופן גוף"
          value={typography.bodyFont}
          options={fontOptions}
          onChange={(v) => onChange("bodyFont", v)}
        />
      </SectionCard>

      <SectionCard title="משקל כותרות" description="עובי הטקסט בכותרות — ערך גבוה יותר = כותרת עבה יותר">
        <div className="flex gap-2">
          {(
            [
              { value: "600", label: "רגיל", en: "600" },
              { value: "700", label: "בולט", en: "700" },
              { value: "800", label: "עבה", en: "800" },
              { value: "900", label: "כבד", en: "900" },
            ] as const
          ).map((w) => (
            <button
              key={w.value}
              type="button"
              onClick={() => onChange("headingWeight", w.value)}
              className={cn(
                "flex-1 py-2 rounded-lg border text-sm transition-colors",
                typography.headingWeight === w.value
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5"
              )}
            >
              <span className="block font-medium">{w.label}</span>
              <span className="block text-[10px] text-white/30 font-mono text-ltr">{w.en}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="גודל Hero" description="גודל הכותרת הראשית בראש העמוד">
        <div className="flex gap-2">
          {(["sm", "md", "lg"] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onChange("heroSize", size)}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium border transition-colors",
                typography.heroSize === size
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5"
              )}
            >
              {size === "sm" ? "קטן" : size === "md" ? "בינוני" : "גדול"}
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Live text preview */}
      <SectionCard title="תצוגה מקדימה">
        <div className="space-y-3 p-3 rounded-lg bg-white/[0.03] border border-white/5">
          <p
            className="text-2xl leading-tight"
            style={{ fontWeight: Number(typography.headingWeight) }}
          >
            כותרת לדוגמה — TOP ציפויים
          </p>
          <p className="text-base text-white/70 leading-relaxed">
            טקסט גוף לדוגמה. כל ציפוי נחתך במדויק לדגם הרכב שלכם — ללא קיצורי דרך, ללא שאריות.
          </p>
        </div>
      </SectionCard>
    </>
  );
}

function ComponentsTab({
  components,
  onChange,
}: {
  components: ThemeConfig["components"];
  onChange: (key: keyof ThemeConfig["components"], value: string) => void;
}) {
  const radiusMap: Record<string, string> = {
    none: "0px",
    sm: "4px",
    md: "8px",
    lg: "12px",
    full: "9999px",
  };

  return (
    <>
      <SectionCard title="עיגול כפתורים" description="רמת העיגול בפינות הכפתורים">
        <div className="flex gap-2">
          {(["none", "sm", "md", "lg", "full"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChange("buttonRadius", r)}
              className={cn(
                "flex-1 py-2 border text-sm transition-colors",
                components.buttonRadius === r
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5",
                r === "none" && "rounded-none",
                r === "sm" && "rounded-sm",
                r === "md" && "rounded-md",
                r === "lg" && "rounded-lg",
                r === "full" && "rounded-full"
              )}
            >
              {r === "none" ? "חד" : r === "sm" ? "קטן" : r === "md" ? "בינוני" : r === "lg" ? "גדול" : "עגול"}
            </button>
          ))}
        </div>
        {/* Button preview */}
        <div className="flex items-center justify-center gap-3 p-3 mt-1 rounded-lg bg-white/[0.03] border border-white/5">
          <div
            className="px-5 py-2 bg-brand-orange text-white text-sm font-medium"
            style={{ borderRadius: radiusMap[components.buttonRadius] }}
          >
            כפתור לדוגמה
          </div>
          <div
            className="px-5 py-2 border border-white/20 text-white/60 text-sm font-medium"
            style={{ borderRadius: radiusMap[components.buttonRadius] }}
          >
            כפתור משני
          </div>
        </div>
      </SectionCard>

      <SectionCard title="עיגול כרטיסים" description="רמת העיגול בפינות כרטיסי מוצר ותוכן">
        <div className="flex gap-2">
          {(["none", "sm", "md", "lg"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChange("cardRadius", r)}
              className={cn(
                "flex-1 py-2 border text-sm transition-colors",
                components.cardRadius === r
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5",
                r === "none" && "rounded-none",
                r === "sm" && "rounded-sm",
                r === "md" && "rounded-md",
                r === "lg" && "rounded-lg"
              )}
            >
              {r === "none" ? "חד" : r === "sm" ? "קטן" : r === "md" ? "בינוני" : "גדול"}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="סגנון כרטיסים" description="המראה הכללי של כרטיסי מוצר ותוכן">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              { value: "flat", label: "שטוח", desc: "ללא גבולות וצל" },
              { value: "glass", label: "זכוכית", desc: "שקוף עם אפקט טשטוש" },
              { value: "bordered", label: "מסוגר", desc: "גבול דק סביב הכרטיס" },
              { value: "elevated", label: "מורם", desc: "צל עדין מתחת" },
            ] as const
          ).map((style) => {
            const cardRadius = radiusMap[components.cardRadius] ?? "8px";
            return (
              <button
                key={style.value}
                type="button"
                onClick={() => onChange("cardStyle", style.value)}
                className={cn(
                  "relative flex flex-col items-center gap-2 p-3 rounded-lg border transition-all",
                  components.cardStyle === style.value
                    ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                    : "border-white/10 text-white/50 hover:bg-white/5"
                )}
              >
                {/* Mini card preview */}
                <div
                  className="w-full h-16 mb-1"
                  style={{
                    borderRadius: cardRadius,
                    ...(style.value === "flat" && {
                      background: "rgba(255,255,255,0.04)",
                    }),
                    ...(style.value === "glass" && {
                      background: "rgba(255,255,255,0.06)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }),
                    ...(style.value === "bordered" && {
                      background: "transparent",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }),
                    ...(style.value === "elevated" && {
                      background: "rgba(255,255,255,0.04)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                    }),
                  }}
                >
                  <div className="p-2 space-y-1">
                    <div className="h-1.5 w-3/4 rounded-full bg-white/15" />
                    <div className="h-1 w-1/2 rounded-full bg-white/10" />
                  </div>
                </div>
                <span className="text-sm font-medium">{style.label}</span>
                <span className="text-[11px] text-white/40">{style.desc}</span>
              </button>
            );
          })}
        </div>
      </SectionCard>
    </>
  );
}

function LayoutTab({
  layout,
  onChange,
}: {
  layout: ThemeConfig["layout"];
  onChange: (key: keyof ThemeConfig["layout"], value: string | number) => void;
}) {
  return (
    <>
      <SectionCard title="עמודות מוצרים" description="מספר כרטיסי מוצר בשורה (במסכים גדולים)">
        <div className="flex gap-2">
          {([2, 3, 4] as const).map((cols) => (
            <button
              key={cols}
              type="button"
              onClick={() => onChange("productGridCols", cols)}
              className={cn(
                "flex-1 rounded-lg border text-sm font-medium transition-colors p-2",
                layout.productGridCols === cols
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5"
              )}
            >
              {/* Mini grid illustration */}
              <div className="flex gap-1 mb-1.5 justify-center">
                {Array.from({ length: cols }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-6 rounded-sm",
                      layout.productGridCols === cols ? "bg-brand-orange/30" : "bg-white/10"
                    )}
                    style={{ width: `${100 / cols - 4}%`, minWidth: "12px" }}
                  />
                ))}
              </div>
              <span className="text-xs">{cols} עמודות</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="רוחב מקסימלי" description="הרוחב המקסימלי של תוכן האתר">
        <SelectField
          label="רוחב קונטיינר"
          value={layout.containerMax}
          options={[
            { value: "72rem", label: "צר (72rem / 1152px)" },
            { value: "80rem", label: "רגיל (80rem / 1280px)" },
            { value: "90rem", label: "רחב (90rem / 1440px)" },
            { value: "96rem", label: "מלא (96rem / 1536px)" },
          ]}
          onChange={(v) => onChange("containerMax", v)}
        />
        {/* Width preview bar */}
        <div className="mt-2 relative h-3 bg-white/[0.03] rounded-full border border-white/5 overflow-hidden">
          <div
            className="absolute inset-y-0 right-0 bg-brand-orange/20 rounded-full transition-all duration-300"
            style={{
              width:
                layout.containerMax === "72rem"
                  ? "60%"
                  : layout.containerMax === "80rem"
                    ? "75%"
                    : layout.containerMax === "90rem"
                      ? "90%"
                      : "100%",
            }}
          />
        </div>
      </SectionCard>

      <SectionCard title="מרווח סקציות" description="הריווח האנכי בין סקציות בעמוד הבית">
        <div className="flex gap-2">
          {(["compact", "normal", "spacious"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onChange("sectionSpacing", s)}
              className={cn(
                "flex-1 rounded-lg border text-sm font-medium transition-colors p-2",
                layout.sectionSpacing === s
                  ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                  : "border-white/10 text-white/50 hover:bg-white/5"
              )}
            >
              {/* Spacing illustration */}
              <div className="flex flex-col items-center mb-1">
                <div className="w-full h-2 rounded-sm bg-white/10" />
                <div
                  className={cn(
                    "w-px transition-all",
                    layout.sectionSpacing === s ? "bg-brand-orange/30" : "bg-white/5"
                  )}
                  style={{
                    height:
                      s === "compact" ? "4px" : s === "normal" ? "10px" : "18px",
                  }}
                />
                <div className="w-full h-2 rounded-sm bg-white/10" />
              </div>
              <span className="text-xs">
                {s === "compact" ? "צפוף" : s === "normal" ? "רגיל" : "מרווח"}
              </span>
            </button>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

function VariantsTab({
  variants,
  onChange,
}: {
  variants: ThemeConfig["sectionVariants"];
  onChange: (key: keyof ThemeConfig["sectionVariants"], value: string) => void;
}) {
  return (
    <>
      <VariantSelector
        label="Hero — באנר ראשי"
        sectionKey="hero"
        value={variants.hero}
        onChange={(v) => onChange("hero", v)}
        options={[
          { value: "default", label: "ברירת מחדל", description: "טקסט בצד, תמונה ברקע מלא" },
          { value: "centered", label: "ממורכז", description: "טקסט וכפתור במרכז המסך" },
          { value: "split", label: "מפוצל", description: "טקסט ותמונה זה לצד זה" },
        ]}
      />
      <VariantSelector
        label="קטגוריות"
        sectionKey="categories"
        value={variants.categories}
        onChange={(v) => onChange("categories", v)}
        options={[
          { value: "grid", label: "רשת", description: "כרטיסים ברשת מסודרת" },
          { value: "carousel", label: "קרוסלה", description: "גלילה אופקית עם הצצה" },
        ]}
      />
      <VariantSelector
        label="מוצרים מומלצים"
        sectionKey="featuredProducts"
        value={variants.featuredProducts}
        onChange={(v) => onChange("featuredProducts", v)}
        options={[
          { value: "grid", label: "רשת", description: "כרטיסי מוצר ברשת" },
          { value: "carousel", label: "קרוסלה", description: "גלילה אופקית עם הצצה" },
        ]}
      />
      <VariantSelector
        label="המלצות לקוחות"
        sectionKey="testimonials"
        value={variants.testimonials}
        onChange={(v) => onChange("testimonials", v)}
        options={[
          { value: "cards", label: "כרטיסים", description: "רשת כרטיסי ציטוט" },
          { value: "carousel", label: "קרוסלה", description: "גלילה אופקית עם נקודות" },
          { value: "large-quote", label: "ציטוט גדול", description: "ציטוט בודד עם חיצי ניווט" },
        ]}
      />
      <VariantSelector
        label="למה אנחנו"
        sectionKey="whyUs"
        value={variants.whyUs}
        onChange={(v) => onChange("whyUs", v)}
        options={[
          { value: "grid", label: "רשת", description: "כרטיסים ברשת 2×2" },
          { value: "list", label: "רשימה", description: "פריסה אנכית עם אייקונים" },
        ]}
      />
      <VariantSelector
        label="CTA תחתון — קריאה לפעולה"
        sectionKey="bottomCta"
        value={variants.bottomCta}
        onChange={(v) => onChange("bottomCta", v)}
        options={[
          { value: "default", label: "ברירת מחדל", description: "טקסט וכפתורים ממורכזים" },
          { value: "split", label: "מפוצל", description: "טקסט בצד, כפתורים בצד" },
        ]}
      />
    </>
  );
}

/* ══════════════════════════════════════════════
   Shared UI primitives
   ══════════════════════════════════════════════ */

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 md:p-5 space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white/90">{title}</h3>
        {description && (
          <p className="text-[11px] text-white/40 mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white/70 min-w-[6rem]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-white/80 cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ConfirmDialog({
  title,
  message,
  confirmLabel,
  variant = "primary",
  loading,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  variant?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative bg-[#1a1a1a] border border-white/10 rounded-xl p-6 w-full max-w-sm">
        <h3 className="text-base font-bold text-white mb-2">{title}</h3>
        <p className="text-sm text-white/60 mb-5">{message}</p>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            ביטול
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "px-4 py-2 text-sm rounded-lg font-medium transition-colors disabled:opacity-50",
              variant === "danger"
                ? "bg-red-600 hover:bg-red-500 text-white"
                : "bg-brand-orange hover:bg-brand-orange-hover text-white"
            )}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin inline ml-1" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
