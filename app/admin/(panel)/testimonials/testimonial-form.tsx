"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Check, Star } from "lucide-react";
import Link from "next/link";
import {
  createTestimonial,
  updateTestimonial,
} from "@/lib/actions/testimonials";

interface TestimonialFormData {
  name: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  service: string;
  rating: number;
  text: string;
  isApproved: boolean;
  sortOrder: number;
  avatarPath: string;
  vehicleImagePath: string;
}

export function TestimonialForm({
  mode,
  id,
  initial,
}: {
  mode: "create" | "edit";
  id?: string;
  initial?: TestimonialFormData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<TestimonialFormData>(
    initial ?? {
      name: "",
      vehicleMake: "",
      vehicleModel: "",
      vehicleYear: new Date().getFullYear(),
      service: "",
      rating: 5,
      text: "",
      isApproved: false,
      sortOrder: 0,
      avatarPath: "",
      vehicleImagePath: "",
    }
  );

  function update(field: keyof TestimonialFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError("שם חובה");
      return;
    }
    if (!form.text.trim()) {
      setError("טקסט המלצה חובה");
      return;
    }

    setSaving(true);
    setError(null);

    const input = {
      name: form.name,
      vehicleMake: form.vehicleMake,
      vehicleModel: form.vehicleModel,
      vehicleYear: form.vehicleYear,
      service: form.service,
      rating: form.rating,
      text: form.text,
      isApproved: form.isApproved,
      sortOrder: form.sortOrder,
      avatarPath: form.avatarPath,
      vehicleImagePath: form.vehicleImagePath,
    };

    const result =
      mode === "create"
        ? await createTestimonial(input)
        : await updateTestimonial(id!, input);

    setSaving(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSaved(true);
    if (mode === "create") {
      router.push("/admin/testimonials");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/testimonials"
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-white/50" />
        </Link>
        <h2 className="text-xl font-bold text-white">
          {mode === "create" ? "המלצה חדשה" : "עריכת המלצה"}
        </h2>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="space-y-8 max-w-2xl">
        {/* Basic info */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            פרטי הלקוח
          </h3>

          <div>
            <label className="block text-sm text-white/60 mb-1">שם *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm text-white/60 mb-1">יצרן</label>
              <input
                type="text"
                value={form.vehicleMake}
                onChange={(e) => update("vehicleMake", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">דגם</label>
              <input
                type="text"
                value={form.vehicleModel}
                onChange={(e) => update("vehicleModel", e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">שנה</label>
              <input
                type="number"
                value={form.vehicleYear}
                onChange={(e) =>
                  update("vehicleYear", parseInt(e.target.value) || 0)
                }
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">שירות</label>
            <input
              type="text"
              value={form.service}
              onChange={(e) => update("service", e.target.value)}
              placeholder="למשל: חלונות כהים, PPF..."
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-brand-orange transition-colors"
            />
          </div>
        </section>

        {/* Rating & Text */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            ההמלצה
          </h3>

          <div>
            <label className="block text-sm text-white/60 mb-2">דירוג</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => update("rating", star)}
                  className="p-0.5"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= form.rating
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-white/20 hover:text-yellow-400/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              טקסט ההמלצה *
            </label>
            <textarea
              value={form.text}
              onChange={(e) => update("text", e.target.value)}
              rows={4}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors resize-y"
            />
          </div>
        </section>

        {/* Settings */}
        <section className="space-y-4">
          <h3 className="text-sm font-semibold text-white/70 border-b border-white/10 pb-2">
            הגדרות
          </h3>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => update("isApproved", !form.isApproved)}
              className={`relative w-10 h-5 rounded-full transition-colors ${
                form.isApproved ? "bg-green-500" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  form.isApproved ? "left-0.5" : "left-5"
                }`}
              />
            </button>
            <label className="text-sm text-white/60">מאושר להצגה</label>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-1">
              סדר מיון
            </label>
            <input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                update("sortOrder", parseInt(e.target.value) || 0)
              }
              className="w-24 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
            />
          </div>
        </section>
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
          {mode === "create" ? "צור המלצה" : "שמור שינויים"}
        </button>
      </div>
    </div>
  );
}
