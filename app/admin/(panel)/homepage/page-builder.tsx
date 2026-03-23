"use client";

import React, { useState, useCallback, useRef, memo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Eye,
  EyeOff,
  Globe,
  GlobeLock,
  Copy,
  Trash2,
  Plus,
  Pencil,
  Loader2,
  ExternalLink,
  X,
  Layout,
  Image,
  Car,
  Grid3X3,
  Star,
  MessageSquare,
  HelpCircle,
  Award,
  Phone,
  Undo2,
  Redo2,
  Palette,
  CheckCheck,
  Layers,
  Lightbulb,
  ArrowRight,
  ChevronLeft,
  Bookmark,
  AlertTriangle,
  Info,
  Sparkles,
} from "lucide-react";
import {
  reorderSections,
  toggleSectionVisibility,
  toggleSectionPublished,
  duplicateSection,
  deleteSection,
  addSection,
  updateSectionVariant,
  bulkPublishSections,
  saveAsTemplate,
  deleteCustomTemplate,
} from "@/lib/actions/homepage";
import { AIPanel } from "./ai-panel";
import type { SectionContext } from "@/lib/ai/types";
import {
  HeroPreview,
  FeaturedProductsPreview,
  TestimonialsPreview,
  FaqPreview,
  CategoriesPreview,
  VehicleSelectorPreview,
  BottomCtaPreview,
  WhyUsPreview,
  BeforeAfterPreview,
} from "./section-previews";
import {
  SECTION_TEMPLATES,
  getSmartSuggestions,
  getMergedTemplates,
  type SectionTemplate,
  type CustomSectionTemplate,
  type SmartSuggestion,
  type SuggestionType,
} from "./section-templates";

// ── Types ──

interface AdminSection {
  id: string;
  key: string;
  sectionType: string;
  title: string;
  content: Record<string, unknown>;
  is_published: boolean;
  is_visible: boolean;
  sort_order: number;
  hasDraft: boolean;
  updated_at: string;
  variant: string | null;
}

// ── Section type metadata ──

const SECTION_META: Record<
  string,
  { label: string; icon: typeof Layout; color: string }
> = {
  hero: { label: "באנר ראשי", icon: Image, color: "text-purple-400" },
  vehicle_selector: { label: "בורר רכבים", icon: Car, color: "text-blue-400" },
  categories: { label: "קטגוריות", icon: Grid3X3, color: "text-emerald-400" },
  before_after: { label: "לפני ואחרי", icon: Image, color: "text-pink-400" },
  featured_products: { label: "מוצרים מובילים", icon: Star, color: "text-yellow-400" },
  testimonials: { label: "ביקורות לקוחות", icon: MessageSquare, color: "text-sky-400" },
  faq: { label: "שאלות נפוצות", icon: HelpCircle, color: "text-orange-400" },
  why_us: { label: "למה אנחנו", icon: Award, color: "text-indigo-400" },
  bottom_cta: { label: "קריאה לפעולה", icon: Phone, color: "text-green-400" },
};

const ADDABLE_TYPES = [
  "hero",
  "featured_products",
  "categories",
  "testimonials",
  "faq",
  "why_us",
  "bottom_cta",
  "vehicle_selector",
  "before_after",
];

// ── Variant options per section type (Hebrew labels) ──

const SECTION_VARIANTS: Record<string, { value: string; label: string }[]> = {
  hero: [
    { value: "default", label: "ברירת מחדל" },
    { value: "centered", label: "ממורכז" },
    { value: "split", label: "מחולק" },
  ],
  categories: [
    { value: "grid", label: "רשת" },
    { value: "carousel", label: "קרוסלה" },
  ],
  featured_products: [
    { value: "grid", label: "רשת" },
    { value: "carousel", label: "קרוסלה" },
  ],
  testimonials: [
    { value: "cards", label: "כרטיסים" },
    { value: "carousel", label: "קרוסלה" },
    { value: "large-quote", label: "ציטוט גדול" },
  ],
  why_us: [
    { value: "grid", label: "רשת" },
    { value: "list", label: "רשימה" },
  ],
  bottom_cta: [
    { value: "default", label: "ברירת מחדל" },
    { value: "split", label: "מחולק" },
  ],
};

// ── Undo/Redo types ──

interface HistoryEntry {
  action: string;
  label: string;
  previousSections: AdminSection[];
  timestamp: number;
}

const MAX_HISTORY = 20;

// ── Main Component ──

export function PageBuilder({
  sections: initialSections,
  customTemplates,
}: {
  sections: AdminSection[];
  customTemplates: CustomSectionTemplate[];
}) {
  const router = useRouter();
  const [sections, setSections] = useState(initialSections);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<AdminSection | null>(null);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<"builder" | "preview">("builder");
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<Set<string>>(new Set());
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState<AdminSection | null>(null);
  const [showAIPanel, setShowAIPanel] = useState(false);

  // Undo/Redo stacks
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [future, setFuture] = useState<HistoryEntry[]>([]);

  // Double-click guard
  const actionInProgressRef = useRef(false);

  // Keep sections ref stable for callbacks
  const sectionsRef = useRef(sections);
  sectionsRef.current = sections;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ── Push to history ──
  const pushHistory = useCallback((action: string, label: string) => {
    setHistory((prev) => {
      const entry: HistoryEntry = {
        action,
        label,
        previousSections: sectionsRef.current,
        timestamp: Date.now(),
      };
      const next = [...prev, entry];
      if (next.length > MAX_HISTORY) next.shift();
      return next;
    });
    setFuture([]);
  }, []);

  // ── Undo ──
  const handleUndo = useCallback(async () => {
    if (actionInProgressRef.current) return;
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const rest = prev.slice(0, -1);

      // Push current state to future
      setFuture((f) => [
        ...f,
        {
          action: last.action,
          label: last.label,
          previousSections: sectionsRef.current,
          timestamp: Date.now(),
        },
      ]);

      // Restore previous sections
      setSections(last.previousSections);

      // Re-sync server with the restored order
      const items = last.previousSections.map((s, i) => ({
        id: s.id,
        sortOrder: i,
      }));
      reorderSections(items).then(() => router.refresh());

      return rest;
    });
  }, [router]);

  // ── Redo ──
  const handleRedo = useCallback(async () => {
    if (actionInProgressRef.current) return;
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const rest = prev.slice(0, -1);

      // Push current state to history
      setHistory((h) => [
        ...h,
        {
          action: last.action,
          label: last.label,
          previousSections: sectionsRef.current,
          timestamp: Date.now(),
        },
      ]);

      // Apply the future state
      setSections(last.previousSections);

      const items = last.previousSections.map((s, i) => ({
        id: s.id,
        sortOrder: i,
      }));
      reorderSections(items).then(() => router.refresh());

      return rest;
    });
  }, [router]);

  // ── Double-click guarded action wrapper ──
  const guardedAction = useCallback(
    async (fn: () => Promise<void>) => {
      if (actionInProgressRef.current) return;
      actionInProgressRef.current = true;
      try {
        await fn();
      } finally {
        actionInProgressRef.current = false;
      }
    },
    []
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const currentSections = sectionsRef.current;
      const oldIndex = currentSections.findIndex((s) => s.id === active.id);
      const newIndex = currentSections.findIndex((s) => s.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      pushHistory("reorder", "שינוי סדר");
      const reordered = arrayMove(currentSections, oldIndex, newIndex);
      setSections(reordered);

      setSaving(true);
      await reorderSections(
        reordered.map((s, i) => ({ id: s.id, sortOrder: i }))
      );
      setSaving(false);
      router.refresh();
    },
    [router, pushHistory]
  );

  const handleToggleVisibility = useCallback(
    (sectionId: string) => {
      guardedAction(async () => {
        const section = sectionsRef.current.find((s) => s.id === sectionId);
        if (!section) return;
        pushHistory("visibility", section.is_visible ? "הסתרת סקשן" : "הצגת סקשן");
        setLoadingId(sectionId);
        setSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, is_visible: !s.is_visible } : s))
        );
        await toggleSectionVisibility(sectionId, !section.is_visible);
        router.refresh();
        setLoadingId(null);
      });
    },
    [guardedAction, pushHistory, router]
  );

  const handleTogglePublished = useCallback(
    (sectionId: string) => {
      guardedAction(async () => {
        const section = sectionsRef.current.find((s) => s.id === sectionId);
        if (!section) return;
        pushHistory("publish", section.is_published ? "ביטול פרסום" : "פרסום סקשן");
        setLoadingId(sectionId);
        setSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, is_published: !s.is_published } : s))
        );
        await toggleSectionPublished(sectionId, !section.is_published);
        router.refresh();
        setLoadingId(null);
      });
    },
    [guardedAction, pushHistory, router]
  );

  const handleDuplicate = useCallback(
    (sectionId: string) => {
      guardedAction(async () => {
        setLoadingId(sectionId);
        await duplicateSection(sectionId);
        router.refresh();
        setLoadingId(null);
      });
    },
    [guardedAction, router]
  );

  const handleDelete = useCallback(async () => {
    if (!deleteConfirm) return;
    await guardedAction(async () => {
      setLoadingId(deleteConfirm.id);
      await deleteSection(deleteConfirm.id);
      setDeleteConfirm(null);
      router.refresh();
      setLoadingId(null);
    });
  }, [deleteConfirm, guardedAction, router]);

  const handleAddSection = useCallback(
    (type: string, template?: SectionTemplate) => {
      guardedAction(async () => {
        setSaving(true);
        setShowAddModal(false);
        const result = await addSection(type, template ? {
          templateContent: template.content,
          variant: template.variant,
          templateId: template.id,
        } : undefined);
        setSaving(false);
        if (result.success) {
          router.refresh();
        }
      });
    },
    [guardedAction, router]
  );

  const handleVariantChange = useCallback(
    (sectionId: string, variant: string | null) => {
      guardedAction(async () => {
        setLoadingId(sectionId);
        setSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, variant } : s))
        );
        await updateSectionVariant(sectionId, variant);
        router.refresh();
        setLoadingId(null);
      });
    },
    [guardedAction, router]
  );

  const handleBulkPublish = useCallback(async () => {
    const unpublished = sectionsRef.current.filter((s) => !s.is_published);
    if (unpublished.length === 0) return;
    await guardedAction(async () => {
      setSaving(true);
      setBulkConfirm(false);
      await bulkPublishSections(unpublished.map((s) => s.id));
      setSaving(false);
      router.refresh();
    });
  }, [guardedAction, router]);

  const unpublishedCount = sections.filter((s) => !s.is_published).length;
  const visibleSections = sections.filter((s) => s.is_visible);
  const hiddenCount = sections.length - visibleSections.length;
  const lastAction = history.length > 0 ? history[history.length - 1].label : null;

  // Smart suggestions — content-aware analysis
  const sectionsForAnalysis = sections.map((s) => ({
    sectionType: s.sectionType,
    content: s.content,
    is_published: s.is_published,
    is_visible: s.is_visible,
    sort_order: s.sort_order,
  }));
  const suggestions = getSmartSuggestions(sectionsForAnalysis).filter(
    (s) => !dismissedSuggestions.has(s.id)
  );

  const handleDismissSuggestion = useCallback((id: string) => {
    setDismissedSuggestions((prev) => new Set([...prev, id]));
  }, []);

  const handleAcceptSuggestion = useCallback(
    (suggestion: SmartSuggestion) => {
      setDismissedSuggestions((prev) => new Set([...prev, suggestion.id]));
      if (suggestion.type === "missing") {
        setShowAddModal(true);
      }
    },
    []
  );

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">בונה עמוד הבית</h2>
          <p className="text-sm text-white/40 mt-0.5">
            {viewMode === "builder" ? "גררו לשינוי סדר, לחצו לעריכה" : "תצוגה מקדימה של העמוד"}
            {saving && (
              <span className="inline-flex items-center gap-1 text-brand-orange mr-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                שומר...
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Undo/Redo */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-20"
              title={lastAction ? `ביטול: ${lastAction}` : "ביטול"}
            >
              <Undo2 className="w-4 h-4 text-white/50" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-20"
              title="חזרה"
            >
              <Redo2 className="w-4 h-4 text-white/50" />
            </button>
            {lastAction && (
              <span className="text-[10px] text-white/25 mr-1 hidden sm:inline">{lastAction}</span>
            )}
          </div>

          {/* Bulk publish */}
          {unpublishedCount > 0 && (
            <button
              type="button"
              onClick={() => setBulkConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-green-500/30 rounded-lg text-green-400 hover:bg-green-500/10 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              פרסם הכל ({unpublishedCount})
            </button>
          )}

          {/* View mode toggle */}
          <button
            type="button"
            onClick={() => setViewMode((v) => (v === "builder" ? "preview" : "builder"))}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-white/10 rounded-lg text-white/50 hover:text-white hover:border-white/20 transition-colors"
          >
            {viewMode === "builder" ? (
              <>
                <Layers className="w-3.5 h-3.5" />
                תצוגת עמוד
              </>
            ) : (
              <>
                <Layout className="w-3.5 h-3.5" />
                חזרה לבנייה
              </>
            )}
          </button>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-white/10 rounded-lg text-white/50 hover:text-white hover:border-white/20 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            צפה באתר
          </Link>
          <button
            type="button"
            onClick={() => setShowAIPanel(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-purple-500/30 rounded-lg text-purple-400 hover:bg-purple-500/10 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            עוזר AI
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            הוסף סקשן
          </button>
        </div>
      </div>

      {/* Smart Suggestions */}
      {viewMode === "builder" && suggestions.length > 0 && (
        <div className="space-y-2">
          {suggestions.map((suggestion) => {
            const meta = SECTION_META[suggestion.sectionType];
            const styleMap: Record<SuggestionType, { border: string; bg: string; iconBg: string; text: string; btnBg: string; btnHover: string; icon: typeof Lightbulb }> = {
              missing: { border: "border-amber-500/20", bg: "bg-amber-500/5", iconBg: "bg-amber-500/10", text: "text-amber-400", btnBg: "bg-amber-500/20", btnHover: "hover:bg-amber-500/30", icon: Lightbulb },
              position: { border: "border-blue-500/20", bg: "bg-blue-500/5", iconBg: "bg-blue-500/10", text: "text-blue-400", btnBg: "bg-blue-500/20", btnHover: "hover:bg-blue-500/30", icon: Info },
              content: { border: "border-red-500/20", bg: "bg-red-500/5", iconBg: "bg-red-500/10", text: "text-red-400", btnBg: "bg-red-500/20", btnHover: "hover:bg-red-500/30", icon: AlertTriangle },
              status: { border: "border-white/10", bg: "bg-white/5", iconBg: "bg-white/10", text: "text-white/40", btnBg: "bg-white/10", btnHover: "hover:bg-white/15", icon: Info },
            };
            const s = styleMap[suggestion.type];
            const SuggestionIcon = s.icon;
            return (
              <div
                key={suggestion.id}
                className={`flex items-center gap-3 rounded-xl border ${s.border} ${s.bg} px-4 py-3`}
              >
                <div className={`shrink-0 w-8 h-8 rounded-lg ${s.iconBg} flex items-center justify-center`}>
                  <SuggestionIcon className={`w-4 h-4 ${s.text}`} />
                </div>
                <p className="flex-1 text-sm text-white/60">{suggestion.message}</p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {suggestion.type === "missing" && (
                    <button
                      type="button"
                      onClick={() => handleAcceptSuggestion(suggestion)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold ${s.btnBg} ${s.text} rounded-lg ${s.btnHover} transition-colors`}
                    >
                      <Plus className="w-3 h-3" />
                      הוסף {meta?.label}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDismissSuggestion(suggestion.id)}
                    className="p-1 rounded hover:bg-white/10 transition-colors"
                    title="הסתר"
                  >
                    <X className="w-3.5 h-3.5 text-white/20" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View: Builder or Preview */}
      {viewMode === "builder" ? (
        <>
          {/* Section list with drag-and-drop */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {sections.map((section) => (
                  <MemoSortableSectionCard
                    key={section.id}
                    section={section}
                    isLoading={loadingId === section.id}
                    onToggleVisibility={handleToggleVisibility}
                    onTogglePublished={handleTogglePublished}
                    onDuplicate={handleDuplicate}
                    onDelete={setDeleteConfirm}
                    onVariantChange={handleVariantChange}
                    onSaveAsTemplate={setShowSaveTemplateModal}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {sections.length === 0 && (
            <div className="text-center py-16">
              <Layout className="w-12 h-12 text-white/10 mx-auto mb-3" />
              <p className="text-white/30 text-sm">אין סקשנים. הוסיפו סקשן ראשון!</p>
            </div>
          )}
        </>
      ) : (
        <PagePreview sections={visibleSections} hiddenCount={hiddenCount} />
      )}

      {/* Add Section Modal (two-step: type → template) */}
      {showAddModal && (
        <AddSectionModal
          onAdd={handleAddSection}
          onClose={() => setShowAddModal(false)}
          customTemplates={customTemplates}
        />
      )}

      {/* Save as Template Modal */}
      {showSaveTemplateModal && (
        <SaveTemplateModal
          section={showSaveTemplateModal}
          onClose={() => setShowSaveTemplateModal(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <DeleteConfirmModal
          section={deleteConfirm}
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(null)}
          isLoading={loadingId === deleteConfirm.id}
        />
      )}

      {/* Bulk Publish Confirmation Modal */}
      {bulkConfirm && (
        <BulkPublishModal
          count={unpublishedCount}
          onConfirm={handleBulkPublish}
          onCancel={() => setBulkConfirm(false)}
          isLoading={saving}
        />
      )}

      {/* AI Panel */}
      <AIPanel
        isOpen={showAIPanel}
        onClose={() => setShowAIPanel(false)}
        sections={sections.map((s): SectionContext => ({
          id: s.id,
          key: s.key,
          sectionType: s.sectionType,
          title: s.title,
          content: s.content,
          is_published: s.is_published,
          is_visible: s.is_visible,
          sort_order: s.sort_order,
          variant: s.variant,
        }))}
      />
    </>
  );
}

// ── Full Page Preview ──

function PagePreview({
  sections,
  hiddenCount,
}: {
  sections: AdminSection[];
  hiddenCount: number;
}) {
  return (
    <div className="space-y-0 rounded-xl border border-white/10 overflow-hidden bg-[#0a0a0a]">
      <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 flex items-center gap-2">
        <Eye className="w-4 h-4 text-brand-orange" />
        <span className="text-xs font-bold text-brand-orange">תצוגה מקדימה של העמוד</span>
        <span className="text-[10px] text-white/30 mr-auto">
          {sections.length} סקשנים מוצגים
        </span>
      </div>
      <div dir="rtl">
        {sections.map((section) => {
          const meta = SECTION_META[section.sectionType];
          return (
            <div key={section.id} className="border-b border-white/5 last:border-b-0">
              <div className="px-3 py-1.5 bg-white/[0.02] flex items-center justify-between">
                <span className="text-[10px] text-white/25 font-medium">
                  {meta?.label || section.sectionType}
                  {section.variant && (
                    <span className="text-white/15 mr-1">({section.variant})</span>
                  )}
                </span>
                <Link
                  href={`/admin/homepage/${section.key}`}
                  className="text-[10px] text-brand-orange/50 hover:text-brand-orange transition-colors"
                >
                  ערוך
                </Link>
              </div>
              <div className="p-6">
                <SectionPreviewDispatch sectionType={section.sectionType} content={section.content} />
              </div>
            </div>
          );
        })}
      </div>
      {hiddenCount > 0 && (
        <div className="px-4 py-3 bg-white/[0.02] border-t border-white/10 text-center">
          <span className="text-xs text-white/25">
            <EyeOff className="w-3 h-3 inline ml-1" />
            {hiddenCount} סקשנים מוסתרים
          </span>
        </div>
      )}
    </div>
  );
}

function SectionPreviewDispatch({
  sectionType,
  content,
}: {
  sectionType: string;
  content: Record<string, unknown>;
}) {
  switch (sectionType) {
    case "hero":
      return <HeroPreview content={content} />;
    case "featured_products":
      return <FeaturedProductsPreview content={content} />;
    case "testimonials":
      return <TestimonialsPreview content={content} />;
    case "faq":
      return <FaqPreview content={content} />;
    case "categories":
      return <CategoriesPreview content={content} />;
    case "vehicle_selector":
      return <VehicleSelectorPreview content={content} />;
    case "bottom_cta":
      return <BottomCtaPreview content={content} />;
    case "why_us":
      return <WhyUsPreview content={content} />;
    case "before_after":
      return <BeforeAfterPreview content={content} />;
    default:
      return <p className="text-xs text-white/20 text-center">סקשן לא מוכר</p>;
  }
}

// ── Sortable Section Card ──

function SortableSectionCard({
  section,
  isLoading,
  onToggleVisibility,
  onTogglePublished,
  onDuplicate,
  onDelete,
  onVariantChange,
  onSaveAsTemplate,
}: {
  section: AdminSection;
  isLoading: boolean;
  onToggleVisibility: (id: string) => void;
  onTogglePublished: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (section: AdminSection) => void;
  onVariantChange: (id: string, variant: string | null) => void;
  onSaveAsTemplate: (section: AdminSection) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.9 : section.is_visible ? 1 : 0.5,
  };

  const meta = SECTION_META[section.sectionType];
  const Icon = meta?.icon ?? Layout;
  const iconColor = meta?.color ?? "text-white/40";
  const label = section.title || meta?.label || section.sectionType;
  const variants = SECTION_VARIANTS[section.sectionType];
  const contentPreview = section.content
    ? ((section.content.heading ?? section.content.headline ?? "") as string)
    : "";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 rounded-xl border bg-white/5 px-3 py-3 transition-colors ${
        isDragging
          ? "border-brand-orange/40 shadow-lg shadow-brand-orange/10 bg-white/10"
          : section.hasDraft
            ? "border-white/10 hover:border-white/20 border-r-2 border-r-yellow-500/30"
            : "border-white/10 hover:border-white/20"
      }`}
    >
      {/* Drag handle */}
      <button
        type="button"
        className="shrink-0 cursor-grab active:cursor-grabbing p-1 rounded hover:bg-white/10 touch-none"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4 text-white/30" />
      </button>

      {/* Icon */}
      <div className={`shrink-0 w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center ${iconColor}`}>
        <Icon className="w-4.5 h-4.5" strokeWidth={1.8} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-white truncate">{label}</h3>
          {section.hasDraft && (
            <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded font-bold shrink-0">
              טיוטה
            </span>
          )}
          {!section.is_visible && (
            <span className="text-[10px] bg-white/10 text-white/30 px-1.5 py-0.5 rounded font-bold shrink-0">
              מוסתר
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          {contentPreview && (
            <p className="text-xs text-white/25 truncate">{contentPreview}</p>
          )}
          {/* Inline variant picker */}
          {variants && (
            <div className="hidden group-hover:flex items-center gap-1 shrink-0">
              <Palette className="w-3 h-3 text-white/20" />
              <select
                value={section.variant ?? ""}
                onChange={(e) =>
                  onVariantChange(section.id, e.target.value || null)
                }
                className="bg-transparent text-[10px] text-white/40 border-none outline-none cursor-pointer hover:text-white/60 appearance-none pr-0"
                onClick={(e) => e.stopPropagation()}
              >
                <option value="" className="bg-[#111]">
                  ברירת מחדל (גלובלי)
                </option>
                {variants.map((v) => (
                  <option key={v.value} value={v.value} className="bg-[#111]">
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
        {isLoading && (
          <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
        )}

        {/* Visibility */}
        <button
          type="button"
          onClick={() => onToggleVisibility(section.id)}
          disabled={isLoading}
          className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
          title={section.is_visible ? "הסתר מהעמוד" : "הצג בעמוד"}
        >
          {section.is_visible ? (
            <Eye className="w-4 h-4 text-green-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-white/30" />
          )}
        </button>

        {/* Published */}
        <button
          type="button"
          onClick={() => onTogglePublished(section.id)}
          disabled={isLoading}
          className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
          title={section.is_published ? "בטל פרסום" : "פרסם"}
        >
          {section.is_published ? (
            <Globe className="w-4 h-4 text-green-400" />
          ) : (
            <GlobeLock className="w-4 h-4 text-white/30" />
          )}
        </button>

        {/* Save as Template */}
        <button
          type="button"
          onClick={() => onSaveAsTemplate(section)}
          disabled={isLoading}
          className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
          title="שמור כתבנית"
        >
          <Bookmark className="w-3.5 h-3.5 text-white/30 hover:text-brand-orange" />
        </button>

        {/* Duplicate */}
        <button
          type="button"
          onClick={() => onDuplicate(section.id)}
          disabled={isLoading}
          className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
          title="שכפל"
        >
          <Copy className="w-3.5 h-3.5 text-white/30 hover:text-white/60" />
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={() => onDelete(section)}
          disabled={isLoading}
          className="p-1.5 rounded hover:bg-red-500/20 transition-colors disabled:opacity-50"
          title="מחק"
        >
          <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
        </button>

        {/* Edit */}
        <Link
          href={`/admin/homepage/${section.key}`}
          className="inline-flex items-center gap-1 text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors px-2 py-1"
        >
          <Pencil className="w-3.5 h-3.5" />
          ערוך
        </Link>
      </div>
    </div>
  );
}

const MemoSortableSectionCard = memo(SortableSectionCard, (prev, next) => {
  return (
    prev.section.id === next.section.id &&
    prev.section.is_visible === next.section.is_visible &&
    prev.section.is_published === next.section.is_published &&
    prev.section.hasDraft === next.section.hasDraft &&
    prev.section.sort_order === next.section.sort_order &&
    prev.section.variant === next.section.variant &&
    prev.section.title === next.section.title &&
    prev.isLoading === next.isLoading &&
    prev.onToggleVisibility === next.onToggleVisibility &&
    prev.onTogglePublished === next.onTogglePublished &&
    prev.onDuplicate === next.onDuplicate &&
    prev.onDelete === next.onDelete &&
    prev.onVariantChange === next.onVariantChange &&
    prev.onSaveAsTemplate === next.onSaveAsTemplate
  );
});
MemoSortableSectionCard.displayName = "MemoSortableSectionCard";

// ── Add Section Modal (two-step: pick type → pick template) ──

function AddSectionModal({
  onAdd,
  onClose,
  customTemplates,
}: {
  onAdd: (type: string, template?: SectionTemplate) => void;
  onClose: () => void;
  customTemplates: CustomSectionTemplate[];
}) {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(null);
  const mergedTemplates = getMergedTemplates(SECTION_TEMPLATES, customTemplates);
  const templates = selectedType ? mergedTemplates[selectedType] ?? [] : [];

  function handlePickTemplate(template: SectionTemplate) {
    if (!selectedType) return;
    onAdd(selectedType, template);
  }

  function handleSkipTemplate() {
    if (!selectedType) return;
    onAdd(selectedType);
  }

  async function handleDeleteCustomTemplate(e: React.MouseEvent, templateId: string) {
    e.stopPropagation();
    setDeletingTemplateId(templateId);
    const result = await deleteCustomTemplate(templateId);
    if (result.success) {
      router.refresh();
    }
    setDeletingTemplateId(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-[#111] border-b border-white/10 px-5 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            {selectedType && (
              <button
                type="button"
                onClick={() => setSelectedType(null)}
                className="p-1 rounded hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-white/50" />
              </button>
            )}
            <h3 className="text-lg font-bold text-white">
              {selectedType
                ? `בחרו תבנית — ${SECTION_META[selectedType]?.label}`
                : "הוסף סקשן חדש"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-white/50" />
          </button>
        </div>

        {!selectedType ? (
          /* Step 1: Pick section type */
          <div className="p-5 grid grid-cols-2 gap-3">
            {ADDABLE_TYPES.map((type) => {
              const meta = SECTION_META[type];
              if (!meta) return null;
              const Icon = meta.icon;
              const templateCount = mergedTemplates[type]?.length ?? 0;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    templateCount > 1
                      ? setSelectedType(type)
                      : onAdd(type, mergedTemplates[type]?.[0])
                  }
                  className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/5 hover:border-brand-orange/30 hover:bg-white/10 transition-all text-right"
                >
                  <div className={`shrink-0 w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center ${meta.color}`}>
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-white block">{meta.label}</span>
                    {templateCount > 1 && (
                      <span className="text-[10px] text-white/30">{templateCount} תבניות</span>
                    )}
                  </div>
                  {templateCount > 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-white/20 mr-auto" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          /* Step 2: Pick template with visual preview */
          <div className="p-5 space-y-4">
            {templates.map((template) => (
              <div
                key={template.id}
                className="w-full text-right rounded-xl border border-white/10 bg-white/5 hover:border-brand-orange/30 hover:bg-white/10 transition-all overflow-hidden cursor-pointer"
                onClick={() => handlePickTemplate(template)}
              >
                {/* Template info */}
                <div className="px-4 py-3 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white">{template.label}</h4>
                      <p className="text-xs text-white/40 mt-0.5">{template.description}</p>
                    </div>
                    {template.isCustom && (
                      <span className="text-[10px] bg-brand-orange/20 text-brand-orange px-2 py-0.5 rounded-full font-bold shrink-0">
                        מותאמת אישית
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {template.variant && (
                      <span className="text-[10px] bg-white/10 text-white/40 px-2 py-0.5 rounded-full">
                        {template.variant}
                      </span>
                    )}
                    {template.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteCustomTemplate(e, template.id)}
                        disabled={deletingTemplateId === template.id}
                        className="p-1 rounded hover:bg-red-500/20 transition-colors disabled:opacity-50"
                        title="מחק תבנית"
                      >
                        {deletingTemplateId === template.id ? (
                          <Loader2 className="w-3.5 h-3.5 text-white/30 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
                {/* Live preview of template content */}
                <div className="p-4 bg-[#0a0a0a]" dir="rtl">
                  <SectionPreviewDispatch
                    sectionType={selectedType}
                    content={template.content}
                  />
                </div>
              </div>
            ))}

            {/* Skip templates option */}
            <button
              type="button"
              onClick={handleSkipTemplate}
              className="w-full py-3 border border-dashed border-white/15 rounded-xl text-sm text-white/30 hover:text-white/50 hover:border-white/25 transition-colors"
            >
              התחל מאפס (ללא תבנית)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Delete Confirmation Modal ──

function DeleteConfirmModal({
  section,
  onConfirm,
  onCancel,
  isLoading,
}: {
  section: AdminSection;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const meta = SECTION_META[section.sectionType];
  const label = section.title || meta?.label || section.sectionType;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
        <Trash2 className="w-10 h-10 text-red-400/50 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">מחיקת סקשן</h3>
        <p className="text-sm text-white/50 mb-6">
          בטוחים שרוצים למחוק את <strong className="text-white">&ldquo;{label}&rdquo;</strong>? הפעולה לא ניתנת לביטול.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 border border-white/10 rounded-lg text-sm text-white/60 hover:text-white hover:border-white/20 transition-colors"
          >
            ביטול
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            מחק
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Save as Template Modal ──

function SaveTemplateModal({
  section,
  onClose,
}: {
  section: AdminSection;
  onClose: () => void;
}) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = SECTION_META[section.sectionType];
  const sectionLabel = section.title || meta?.label || section.sectionType;

  async function handleSave() {
    if (!label.trim()) {
      setError("שם התבנית לא יכול להיות ריק");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await saveAsTemplate(section.id, label.trim());
    if (result.success) {
      router.refresh();
      onClose();
    } else {
      setError(result.error ?? "שגיאה בשמירת התבנית");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6">
        <Bookmark className="w-10 h-10 text-brand-orange/50 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-1 text-center">שמירה כתבנית</h3>
        <p className="text-sm text-white/50 mb-4 text-center">
          שמרו את &ldquo;{sectionLabel}&rdquo; כתבנית לשימוש חוזר
        </p>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
          placeholder="שם התבנית..."
          className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-orange/40 mb-3"
          autoFocus
          dir="rtl"
        />
        {error && (
          <p className="text-xs text-red-400 mb-3 text-center">{error}</p>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 px-4 py-2.5 border border-white/10 rounded-lg text-sm text-white/60 hover:text-white hover:border-white/20 transition-colors"
          >
            ביטול
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !label.trim()}
            className="flex-1 px-4 py-2.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            שמור
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Bulk Publish Confirmation Modal ──

function BulkPublishModal({
  count,
  onConfirm,
  onCancel,
  isLoading,
}: {
  count: number;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
        <CheckCheck className="w-10 h-10 text-green-400/50 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-white mb-2">פרסום כל הסקשנים</h3>
        <p className="text-sm text-white/50 mb-6">
          {count} סקשנים לא מפורסמים ייכנסו לאוויר. ממשיכים?
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 border border-white/10 rounded-lg text-sm text-white/60 hover:text-white hover:border-white/20 transition-colors"
          >
            ביטול
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            פרסם הכל
          </button>
        </div>
      </div>
    </div>
  );
}
