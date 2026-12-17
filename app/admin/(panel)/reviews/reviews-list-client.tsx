"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  Star,
  ExternalLink,
} from "lucide-react";
import { toggleReviewApproval, deleteReview } from "@/lib/actions/reviews";

interface AdminReview {
  id: string;
  name: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  rating: number;
  text: string;
  date: string;
  isApproved: boolean;
  productId: string;
  productName: string;
  productSlug: string | null;
}

type StatusFilter = "all" | "approved" | "pending";

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: "הכל",
  approved: "מאושר",
  pending: "ממתין",
};

function formatDate(value: string) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("he-IL");
}

export function ReviewsListClient({ reviews }: { reviews: AdminReview[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [productId, setProductId] = useState("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const products = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of reviews) map.set(r.productId, r.productName);
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "he"));
  }, [reviews]);

  const filtered = useMemo(() => {
    let list = reviews;

    if (status === "approved") list = list.filter((r) => r.isApproved);
    else if (status === "pending") list = list.filter((r) => !r.isApproved);

    if (productId !== "all") list = list.filter((r) => r.productId === productId);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.text.toLowerCase().includes(q) ||
          r.productName.toLowerCase().includes(q) ||
          r.vehicleMake.toLowerCase().includes(q) ||
          r.vehicleModel.toLowerCase().includes(q)
      );
    }

    return list;
  }, [reviews, search, status, productId]);

  async function handleToggleApproval(id: string, current: boolean) {
    setActionError(null);
    setTogglingId(id);
    const res = await toggleReviewApproval(id, !current);
    if (!res.success) setActionError(res.error ?? "שגיאה בעדכון הביקורת");
    router.refresh();
    setTogglingId(null);
  }

  async function handleDelete(id: string) {
    setActionError(null);
    setDeletingId(id);
    const res = await deleteReview(id);
    if (!res.success) setActionError(res.error ?? "שגיאה במחיקת הביקורת");
    setConfirmDeleteId(null);
    setDeletingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-wrap">
        <div className="relative flex-1 w-full sm:max-w-xs">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input
            type="text"
            placeholder="חיפוש ביקורת..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
          {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setStatus(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                status === f
                  ? "bg-white/10 text-white"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              {STATUS_LABELS[f]}
            </button>
          ))}
        </div>

        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          aria-label="סינון לפי מוצר"
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors max-w-[16rem]"
        >
          <option value="all" className="bg-neutral-900">
            כל המוצרים
          </option>
          {products.map(([id, name]) => (
            <option key={id} value={id} className="bg-neutral-900">
              {name}
            </option>
          ))}
        </select>

        <div className="flex-1" />

        <span className="text-sm text-white/40">
          {filtered.length} מתוך {reviews.length}
        </span>
      </div>

      {actionError && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {actionError}
        </p>
      )}

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <p className="text-center text-white/40 py-12">
            {search || status !== "all" || productId !== "all"
              ? "לא נמצאו ביקורות תואמות"
              : "אין ביקורות עדיין"}
          </p>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => handleToggleApproval(r.id, r.isApproved)}
                  disabled={togglingId === r.id}
                  className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50 mt-0.5 shrink-0"
                  title={r.isApproved ? "בטל אישור" : "אשר"}
                  aria-label={r.isApproved ? "בטל אישור" : "אשר"}
                >
                  {togglingId === r.id ? (
                    <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
                  ) : r.isApproved ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-yellow-500" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">
                      {r.name}
                    </span>
                    <span className="text-xs text-white/30">
                      {r.vehicleMake} {r.vehicleModel} {r.vehicleYear}
                    </span>
                    <span className="flex items-center gap-0.5" aria-label={`${r.rating} כוכבים`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < r.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-white/20"
                          }`}
                        />
                      ))}
                    </span>
                    <span className="text-xs text-white/30">
                      {formatDate(r.date)}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-xs">
                    <span className="bg-white/10 text-white/60 px-1.5 py-0.5 rounded">
                      {r.productName}
                    </span>
                    {r.productSlug && (
                      <Link
                        href={`/products/${r.productSlug}`}
                        target="_blank"
                        className="text-white/30 hover:text-white/60 transition-colors"
                        title="צפה במוצר באתר"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                  <p className="text-sm text-white/60 mt-1.5 line-clamp-3">
                    {r.text}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {confirmDeleteId === r.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deletingId === r.id}
                        className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                      >
                        {deletingId === r.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "מחק לצמיתות"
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
                      onClick={() => setConfirmDeleteId(r.id)}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                      title="מחק"
                      aria-label="מחק"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-white/30 hover:text-red-400 transition-colors" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
