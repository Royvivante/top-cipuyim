"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Loader2,
  Trash2,
} from "lucide-react";
import {
  toggleFaqVisibility,
  deleteFaq,
  moveFaqOrder,
} from "@/lib/actions/faqs";
import { useRouter } from "next/navigation";

interface AdminFaq {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
  updatedAt: string;
}

export function FaqsListClient({ faqs }: { faqs: AdminFaq[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleToggleVisibility(id: string, current: boolean) {
    setLoadingId(id);
    setLoadingAction("visibility");
    await toggleFaqVisibility(id, !current);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setLoadingId(id);
    setLoadingAction("move");
    await moveFaqOrder(id, direction);
    router.refresh();
    setLoadingId(null);
    setLoadingAction(null);
  }

  async function handleDelete(id: string) {
    setLoadingId(id);
    setLoadingAction("delete");
    await deleteFaq(id);
    setConfirmDeleteId(null);
    setLoadingId(null);
    setLoadingAction(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* New FAQ button */}
      <div className="flex justify-end">
        <Link
          href="/admin/faqs/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          שאלה חדשה
        </Link>
      </div>

      {/* List */}
      <div className="space-y-2">
        {faqs.length === 0 ? (
          <p className="text-center text-white/40 py-12">
            אין שאלות נפוצות עדיין
          </p>
        ) : (
          faqs.map((faq, idx) => {
            const isLoading = loadingId === faq.id;
            return (
              <div
                key={faq.id}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
              >
                {/* Reorder buttons */}
                <div className="flex flex-col gap-0.5 shrink-0 mt-0.5">
                  <button
                    onClick={() => handleMove(faq.id, "up")}
                    disabled={idx === 0 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למעלה"
                  >
                    <ChevronUp className="w-3.5 h-3.5 text-white/50" />
                  </button>
                  <button
                    onClick={() => handleMove(faq.id, "down")}
                    disabled={idx === faqs.length - 1 || isLoading}
                    className="p-0.5 rounded hover:bg-white/10 disabled:opacity-20 transition-colors"
                    title="הזז למטה"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-white/50" />
                  </button>
                </div>

                {/* Sort order badge */}
                <span className="text-xs font-mono text-white/20 bg-white/5 px-2 py-1 rounded w-7 text-center shrink-0 mt-0.5">
                  {faq.sortOrder}
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white line-clamp-1">
                    {faq.question}
                  </h3>
                  <p className="text-xs text-white/40 mt-1 line-clamp-2">
                    {faq.answer}
                  </p>
                </div>

                {/* Loading spinner */}
                {isLoading && (
                  <Loader2 className="w-4 h-4 text-white/30 animate-spin shrink-0 mt-1" />
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Visibility toggle */}
                  <button
                    onClick={() =>
                      handleToggleVisibility(faq.id, faq.isVisible)
                    }
                    disabled={isLoading}
                    className="p-1.5 rounded hover:bg-white/10 transition-colors disabled:opacity-50"
                    title={faq.isVisible ? "הסתר" : "הצג"}
                  >
                    {isLoading && loadingAction === "visibility" ? (
                      <Loader2 className="w-4 h-4 text-white/30 animate-spin" />
                    ) : faq.isVisible ? (
                      <Eye className="w-4 h-4 text-green-400" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-white/30" />
                    )}
                  </button>

                  {/* Edit */}
                  <Link
                    href={`/admin/faqs/${faq.id}`}
                    className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors"
                  >
                    עריכה
                  </Link>

                  {/* Delete */}
                  {confirmDeleteId === faq.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(faq.id)}
                        disabled={isLoading}
                        className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                      >
                        {isLoading && loadingAction === "delete" ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "אישור"
                        )}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-white/40 hover:text-white/60 transition-colors"
                      >
                        ביטול
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(faq.id)}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                      title="מחק"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
