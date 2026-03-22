"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Check } from "lucide-react";
import Link from "next/link";
import { createFaq, updateFaq } from "@/lib/actions/faqs";

interface FaqFormData {
  question: string;
  answer: string;
  sortOrder: number;
  isVisible: boolean;
}

export function FaqForm({
  mode,
  id,
  initial,
}: {
  mode: "create" | "edit";
  id?: string;
  initial?: FaqFormData;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<FaqFormData>(
    initial ?? {
      question: "",
      answer: "",
      sortOrder: 0,
      isVisible: true,
    }
  );

  function update(field: keyof FaqFormData, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSave() {
    if (!form.question.trim()) {
      setError("שאלה חובה");
      return;
    }
    if (!form.answer.trim()) {
      setError("תשובה חובה");
      return;
    }

    setSaving(true);
    setError(null);

    const input = {
      question: form.question,
      answer: form.answer,
      sortOrder: form.sortOrder,
      isVisible: form.isVisible,
    };

    const result =
      mode === "create" ? await createFaq(input) : await updateFaq(id!, input);

    setSaving(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSaved(true);
    if (mode === "create") {
      router.push("/admin/faqs");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/faqs"
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-white/50" />
        </Link>
        <h2 className="text-xl font-bold text-white">
          {mode === "create" ? "שאלה חדשה" : "עריכת שאלה"}
        </h2>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-sm text-white/60 mb-1">שאלה *</label>
          <input
            type="text"
            value={form.question}
            onChange={(e) => update("question", e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1">תשובה *</label>
          <textarea
            value={form.answer}
            onChange={(e) => update("answer", e.target.value)}
            rows={6}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-orange transition-colors resize-y"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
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

          <div className="flex items-center gap-3 pt-6">
            <button
              type="button"
              onClick={() => update("isVisible", !form.isVisible)}
              className={`relative w-10 h-5 rounded-full transition-colors ${
                form.isVisible ? "bg-green-500" : "bg-white/20"
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  form.isVisible ? "left-0.5" : "left-5"
                }`}
              />
            </button>
            <label className="text-sm text-white/60">נראה באתר</label>
          </div>
        </div>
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
          {mode === "create" ? "צור שאלה" : "שמור שינויים"}
        </button>
      </div>
    </div>
  );
}
