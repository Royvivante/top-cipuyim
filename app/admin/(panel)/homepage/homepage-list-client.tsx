"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Globe,
  GlobeLock,
  ChevronUp,
  ChevronDown,
  Loader2,
  Copy,
} from "lucide-react";
import {
  toggleSectionVisibility,
  toggleSectionPublished,
  moveSectionOrder,
  duplicateSection,
} from "@/lib/actions/homepage";
import { useRouter } from "next/navigation";

interface AdminSection {
  id: string;
  key: string;
  title: string;
  is_published: boolean;
  is_visible: boolean;
  sort_order: number;
  hasDraft: boolean;
  updated_at: string;
}

const SECTION_LABELS: Record<string, string> = {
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

export function HomepageListClient({
  sections,
}: {
  sections: AdminSection[];
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  async function handleToggleVisibility(id: string, current: boolean) {
    setLoadingId(id);
    setLoadingAction("visibility");
    await toggleSectionVisibility(id, !current);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleTogglePublished(id: string, current: boolean) {
    setLoadingId(id);
    setLoadingAction("published");
    await toggleSectionPublished(id, !current);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setLoadingId(id);
    setLoadingAction("move");
    await moveSectionOrder(id, direction);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleDuplicate(id: string) {
    setLoadingId(id);
    setLoadingAction("duplicate");
    await duplicateSection(id);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  return (
    <div className="space-y-2">
      {sections.length === 0 ? (
        <p className="text-center text-white/40 py-12">אין סקשנים</p>
      ) : (
        sections.map((section, idx) => {
          const isLoading = loadingId === section.id;
          return (
            <div
              key={section.id}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
            >
              {/* Reorder buttons */}
              <div className="flex flex-col gap-0.5 shrink-0">
                <button
                  onClick={() => handleMove(section.id, "up")}
                  disabled={idx === 0 || isLoading}
                  className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                  title="הזז למעלה"
                >
                  <ChevronUp className="w-3.5 h-3.5 text-white/50" />
                </button>
                <button
                  onClick={() => handleMove(section.id, "down")}
                  disabled={idx === sections.length - 1 || isLoading}
                  className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                  title="הזז למטה"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-white/50" />
                </button>
              </div>

              {/* Sort order badge */}
              <span className="text-xs font-mono text-white/20 bg-white/5 px-2 py-1 rounded w-7 text-center shrink-0">
                {section.sort_order}
              </span>

              {/* Title and key */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white truncate">
                    {section.title || SECTION_LABELS[section.key] || section.key}
                  </h3>
                  {section.hasDraft && (
                    <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-1.5 py-0.5 rounded font-bold shrink-0">
                      טיוטה
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/30 font-mono">{section.key}</p>
              </div>

              {/* Loading spinner */}
              {isLoading && (
                <Loader2 className="w-4 h-4 text-white/30 animate-spin shrink-0" />
              )}

              {/* Status toggles */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Published toggle */}
                <button
                  onClick={() =>
                    handleTogglePublished(section.id, section.is_published)
                  }
                  disabled={isLoading}
                  className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                  title={section.is_published ? "בטל פרסום" : "פרסם"}
                >
                  {isLoading && loadingAction === "published" ? (
                    <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                  ) : section.is_published ? (
                    <Globe className="w-4 h-4 text-green-400" />
                  ) : (
                    <GlobeLock className="w-4 h-4 text-white/30" />
                  )}
                </button>

                {/* Visible toggle */}
                <button
                  onClick={() =>
                    handleToggleVisibility(section.id, section.is_visible)
                  }
                  disabled={isLoading}
                  className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                  title={section.is_visible ? "הסתר" : "הצג"}
                >
                  {isLoading && loadingAction === "visibility" ? (
                    <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                  ) : section.is_visible ? (
                    <Eye className="w-4 h-4 text-green-400" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-white/30" />
                  )}
                </button>

                {/* Duplicate */}
                <button
                  onClick={() => handleDuplicate(section.id)}
                  disabled={isLoading}
                  className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                  title="שכפל"
                >
                  {isLoading && loadingAction === "duplicate" ? (
                    <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/30 hover:text-white/60" />
                  )}
                </button>

                {/* Edit link */}
                <Link
                  href={`/admin/homepage/${section.key}`}
                  className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors mr-1"
                >
                  עריכה
                </Link>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
