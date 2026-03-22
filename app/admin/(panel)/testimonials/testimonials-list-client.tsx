"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  Loader2,
  Trash2,
  Star,
} from "lucide-react";
import {
  toggleTestimonialApproval,
  deleteTestimonial,
} from "@/lib/actions/testimonials";
import { useRouter } from "next/navigation";

interface AdminTestimonial {
  id: string;
  name: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  service: string;
  rating: number;
  text: string;
  isApproved: boolean;
  sortOrder: number;
  updatedAt: string;
}

export function TestimonialsListClient({
  testimonials,
}: {
  testimonials: AdminTestimonial[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "approved" | "pending">("all");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = testimonials;

    if (filter === "approved") list = list.filter((t) => t.isApproved);
    else if (filter === "pending") list = list.filter((t) => !t.isApproved);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.text.toLowerCase().includes(q) ||
          t.service.toLowerCase().includes(q) ||
          t.vehicleMake.toLowerCase().includes(q) ||
          t.vehicleModel.toLowerCase().includes(q)
      );
    }

    return list;
  }, [testimonials, search, filter]);

  async function handleToggleApproval(id: string, current: boolean) {
    setTogglingId(id);
    await toggleTestimonialApproval(id, !current);
    router.refresh();
    setTogglingId(null);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    await deleteTestimonial(id);
    setConfirmDeleteId(null);
    setDeletingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full sm:max-w-xs">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <input
            type="text"
            placeholder="חיפוש המלצה..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
          {(["all", "approved", "pending"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                filter === f
                  ? "bg-white/10 text-white"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              {f === "all" ? "הכל" : f === "approved" ? "מאושר" : "ממתין"}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <span className="text-sm text-white/40">
          {filtered.length} מתוך {testimonials.length}
        </span>

        <Link
          href="/admin/testimonials/new"
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          המלצה חדשה
        </Link>
      </div>

      {/* List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <p className="text-center text-white/40 py-12">
            {search || filter !== "all"
              ? "לא נמצאו המלצות תואמות"
              : "אין המלצות עדיין"}
          </p>
        ) : (
          filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:border-white/20 transition-colors"
            >
              <div className="flex items-start gap-3">
                {/* Approval status */}
                <button
                  onClick={() => handleToggleApproval(t.id, t.isApproved)}
                  disabled={togglingId === t.id}
                  className="p-1 rounded hover:bg-white/10 transition-colors disabled:opacity-50 mt-0.5 shrink-0"
                  title={t.isApproved ? "בטל אישור" : "אשר"}
                >
                  {togglingId === t.id ? (
                    <Loader2 className="w-5 h-5 text-white/30 animate-spin" />
                  ) : t.isApproved ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-yellow-500" />
                  )}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">
                      {t.name}
                    </span>
                    <span className="text-xs text-white/30">
                      {t.vehicleMake} {t.vehicleModel} {t.vehicleYear}
                    </span>
                    <span className="text-xs bg-white/10 text-white/50 px-1.5 py-0.5 rounded">
                      {t.service}
                    </span>
                    <span className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < t.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-white/20"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-white/60 mt-1 line-clamp-2">
                    {t.text}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/admin/testimonials/${t.id}`}
                    className="text-brand-orange hover:text-brand-orange-hover text-sm font-medium transition-colors"
                  >
                    עריכה
                  </Link>
                  {confirmDeleteId === t.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(t.id)}
                        disabled={deletingId === t.id}
                        className="text-xs text-red-400 hover:text-red-300 font-bold transition-colors disabled:opacity-50"
                      >
                        {deletingId === t.id ? (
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
                      onClick={() => setConfirmDeleteId(t.id)}
                      className="p-1 rounded hover:bg-white/10 transition-colors"
                      title="מחק"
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
