"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2, Tag, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { createCoupon, updateCoupon, deleteCoupon } from "@/lib/actions/coupons";
import { useRouter } from "next/navigation";

interface Coupon {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  used_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
  created_at: string | null;
}

interface Props {
  coupons: Coupon[];
}

const emptyCoupon = {
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 10,
  minOrderAmount: 0,
  maxUses: null as number | null,
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

export function CouponsClient({ coupons }: Props) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyCoupon);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function openCreate() {
    setEditId(null);
    setForm(emptyCoupon);
    setShowModal(true);
  }

  function openEdit(coupon: Coupon) {
    setEditId(coupon.id);
    setForm({
      code: coupon.code,
      discountType: coupon.discount_type as "percentage" | "fixed",
      discountValue: coupon.discount_value,
      minOrderAmount: coupon.min_order_amount,
      maxUses: coupon.max_uses,
      startsAt: coupon.starts_at ? coupon.starts_at.slice(0, 16) : "",
      expiresAt: coupon.expires_at ? coupon.expires_at.slice(0, 16) : "",
      isActive: coupon.is_active,
    });
    setShowModal(true);
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    const input = {
      code: form.code,
      discountType: form.discountType,
      discountValue: form.discountValue,
      minOrderAmount: form.minOrderAmount,
      maxUses: form.maxUses,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : undefined,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
      isActive: form.isActive,
    };

    const result = editId
      ? await updateCoupon(editId, input)
      : await createCoupon(input);

    setSaving(false);

    if (result.success) {
      setMessage({ type: "success", text: editId ? "הקופון עודכן" : "הקופון נוצר" });
      setShowModal(false);
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error ?? "שגיאה" });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("האם למחוק את הקופון?")) return;
    const result = await deleteCoupon(id);
    if (result.success) {
      router.refresh();
    }
  }

  async function handleToggle(coupon: Coupon) {
    await updateCoupon(coupon.id, { isActive: !coupon.is_active });
    router.refresh();
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-brand-orange" />
            קופונים
          </h2>
          <p className="text-sm text-white/50 mt-1">ניהול קודי הנחה</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          קופון חדש
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium",
            message.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          )}
        >
          {message.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      {/* Table */}
      {coupons.length === 0 ? (
        <div className="text-center py-16 text-white/40">
          <Tag className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>אין קופונים עדיין</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th className="text-right py-3 px-4 text-white/50 font-medium">קוד</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סוג</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">ערך</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">מינ׳ הזמנה</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">שימושים</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">סטטוס</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">תוקף</th>
                <th className="text-right py-3 px-4 text-white/50 font-medium">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {coupons.map((coupon) => {
                const isExpired = coupon.expires_at && new Date(coupon.expires_at) < new Date();
                const isExhausted = coupon.max_uses != null && coupon.used_count >= coupon.max_uses;

                return (
                  <tr key={coupon.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 text-white font-bold font-accent text-ltr">{coupon.code}</td>
                    <td className="py-3 px-4 text-white/70">
                      {coupon.discount_type === "percentage" ? "אחוזים" : "סכום קבוע"}
                    </td>
                    <td className="py-3 px-4 text-white font-accent text-ltr">
                      {coupon.discount_type === "percentage"
                        ? `${coupon.discount_value}%`
                        : `₪${coupon.discount_value}`}
                    </td>
                    <td className="py-3 px-4 text-white/70 tabular-nums-ltr">
                      {coupon.min_order_amount > 0 ? `₪${coupon.min_order_amount}` : "—"}
                    </td>
                    <td className="py-3 px-4 text-white/70 font-accent text-ltr">
                      {coupon.used_count}{coupon.max_uses != null ? `/${coupon.max_uses}` : ""}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggle(coupon)}
                        className={cn(
                          "text-xs font-medium px-2.5 py-1 rounded-full border cursor-pointer transition-colors",
                          isExpired
                            ? "bg-red-500/10 text-red-400 border-red-500/20"
                            : isExhausted
                              ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                              : coupon.is_active
                                ? "bg-green-500/10 text-green-400 border-green-500/20"
                                : "bg-white/5 text-white/40 border-white/10"
                        )}
                      >
                        {isExpired ? "פג תוקף" : isExhausted ? "מוצה" : coupon.is_active ? "פעיל" : "מושבת"}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-white/50 text-xs font-accent text-ltr">
                      {coupon.expires_at
                        ? new Date(coupon.expires_at).toLocaleDateString("he-IL")
                        : "ללא הגבלה"}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(coupon)}
                          className="text-white/40 hover:text-brand-orange transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(coupon.id)}
                          className="text-white/40 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111] border border-white/10 rounded-xl p-6 w-full max-w-md mx-4 space-y-4">
            <h3 className="text-lg font-bold text-white">
              {editId ? "עריכת קופון" : "קופון חדש"}
            </h3>

            {/* Code */}
            <div>
              <label className="block text-sm text-white/60 mb-1">קוד קופון</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                dir="ltr"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent uppercase"
                placeholder="SAVE20"
              />
            </div>

            {/* Type + Value */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-white/60 mb-1">סוג הנחה</label>
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value as "percentage" | "fixed" })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange"
                >
                  <option value="percentage">אחוזים (%)</option>
                  <option value="fixed">סכום קבוע (₪)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">ערך</label>
                <input
                  type="number"
                  min={0}
                  step={form.discountType === "percentage" ? 1 : 0.01}
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                  dir="ltr"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent"
                />
              </div>
            </div>

            {/* Min order + Max uses */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-white/60 mb-1">מינ׳ הזמנה (₪)</label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                  dir="ltr"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">מקס׳ שימושים</label>
                <input
                  type="number"
                  min={0}
                  value={form.maxUses ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maxUses: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  dir="ltr"
                  placeholder="ללא הגבלה"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent"
                />
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-white/60 mb-1">תחילת תוקף</label>
                <input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                  dir="ltr"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">סוף תוקף</label>
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  dir="ltr"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-orange font-accent"
                />
              </div>
            </div>

            {/* Active toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="w-4 h-4 accent-brand-orange"
              />
              <span className="text-sm text-white/70">פעיל</span>
            </label>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving || !form.code.trim()}
                className="flex-1 bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-40 text-white text-sm font-semibold py-2.5 rounded-lg transition-all"
              >
                {saving ? "שומר..." : editId ? "עדכן" : "צור"}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm font-semibold py-2.5 rounded-lg transition-all"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
