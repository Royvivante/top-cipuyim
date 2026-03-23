"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { getActivityLogs } from "@/lib/actions/activity";

interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

const ENTITY_LABELS: Record<string, string> = {
  products: "מוצרים",
  categories: "קטגוריות",
  homepage_sections: "סקשנים",
  gallery: "גלריה",
  testimonials: "המלצות",
  reviews: "ביקורות",
  faqs: "שאלות נפוצות",
  orders: "הזמנות",
  coupons: "קופונים",
  site_settings: "הגדרות",
  pages: "דפים",
  navigation: "ניווט",
  media_library: "מדיה",
};

const ACTION_COLORS: Record<string, string> = {
  create: "bg-green-500/20 text-green-400",
  update: "bg-blue-500/20 text-blue-400",
  delete: "bg-red-500/20 text-red-400",
  publish: "bg-orange-500/20 text-orange-400",
  unpublish: "bg-yellow-500/20 text-yellow-400",
  reorder: "bg-purple-500/20 text-purple-400",
  save_draft: "bg-blue-500/20 text-blue-400",
};

const ACTION_LABELS: Record<string, string> = {
  create: "יצירה",
  update: "עדכון",
  delete: "מחיקה",
  publish: "פרסום",
  unpublish: "ביטול פרסום",
  reorder: "סידור מחדש",
  save_draft: "שמירת טיוטה",
};

export function ActivityLogClient() {
  const [items, setItems] = useState<ActivityLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filters
  const [entityFilter, setEntityFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    const result = await getActivityLogs({
      entity: entityFilter || undefined,
      action: actionFilter || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      page,
      limit: 30,
    });
    setItems(result.items);
    setTotal(result.total);
    setLoading(false);
  }, [entityFilter, actionFilter, dateFrom, dateTo, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const totalPages = Math.ceil(total / 30);

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("he-IL", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={entityFilter}
          onChange={(e) => { setEntityFilter(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        >
          <option value="">כל הישויות</option>
          {Object.entries(ENTITY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        >
          <option value="">כל הפעולות</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        />
        <span className="text-xs text-white/30">עד</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-center text-white/30 py-16 text-sm">אין רשומות</p>
      ) : (
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="text-right px-4 py-3 text-xs font-semibold text-white/40">תאריך</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-white/40">פעולה</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-white/40">ישות</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-white/40">מזהה</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-white/40 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => {
                const isExpanded = expandedId === item.id;
                const actionColor = ACTION_COLORS[item.action] ?? "bg-white/10 text-white/50";
                const actionLabel = ACTION_LABELS[item.action] ?? item.action;
                const entityLabel = ENTITY_LABELS[item.entity] ?? item.entity;

                return (
                  <tr key={item.id} className="group">
                    <td className="px-4 py-3 text-xs text-white/50 whitespace-nowrap">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${actionColor}`}>
                        {actionLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/70">{entityLabel}</td>
                    <td className="px-4 py-3 text-white/30 font-mono text-xs truncate max-w-[120px]">
                      {item.entity_id ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {item.metadata && Object.keys(item.metadata).length > 0 && (
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="p-1 hover:bg-white/10 rounded transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-white/30" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-white/30" />
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Expanded metadata */}
          {expandedId && (() => {
            const item = items.find((i) => i.id === expandedId);
            if (!item || !item.metadata || Object.keys(item.metadata).length === 0) return null;
            return (
              <div className="px-4 py-3 bg-white/[0.02] border-t border-white/5">
                <pre dir="ltr" className="text-xs text-white/40 font-mono whitespace-pre-wrap">
                  {JSON.stringify(item.metadata, null, 2)}
                </pre>
              </div>
            );
          })()}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-30 transition-colors"
          >
            הקודם
          </button>
          <span className="text-sm text-white/40">
            עמוד {page} מתוך {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm text-white/50 hover:text-white bg-white/5 rounded-lg disabled:opacity-30 transition-colors"
          >
            הבא
          </button>
        </div>
      )}

      <p className="text-xs text-white/20 text-center">סה&quot;כ {total} רשומות</p>
    </div>
  );
}
