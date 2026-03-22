"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, Clock, Globe, Save, Check, Loader2 } from "lucide-react";
import { updateSiteSettings } from "@/lib/actions/settings";

interface SettingsFormProps {
  settings: Record<string, unknown>;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const hours = (settings.hours as Record<string, string>) ?? {};
  const social = (settings.social as Record<string, string>) ?? {};
  const shipping = (settings.shipping as Record<string, unknown>) ?? {};
  const seo = (settings.seo as Record<string, unknown>) ?? {};

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [form, setForm] = useState({
    nameHe: (settings.nameHe as string) ?? "",
    name: (settings.name as string) ?? "",
    tagline: (settings.tagline as string) ?? "",
    phone: (settings.phone as string) ?? "",
    phoneRaw: (settings.phoneRaw as string) ?? "",
    email: (settings.email as string) ?? "",
    address: (settings.address as string) ?? "",
    whatsappNumber: (settings.whatsappNumber as string) ?? "",
    whatsappDefaultMessage: (settings.whatsappDefaultMessage as string) ?? "",
    footerTagline: (settings.footerTagline as string) ?? "",
    hoursWeekdays: hours.weekdays ?? "",
    hoursFriday: hours.friday ?? "",
    hoursSaturday: hours.saturday ?? "",
    socialFacebook: social.facebook ?? "",
    socialInstagram: social.instagram ?? "",
    socialTiktok: social.tiktok ?? "",
    socialYoutube: social.youtube ?? "",
    shippingFreeThreshold: String(shipping.freeThreshold ?? ""),
    shippingEstimatedDays: (shipping.estimatedDays as string) ?? "",
    seoDefaultTitle: (seo.defaultTitle as string) ?? "",
    seoDescription: (seo.description as string) ?? "",
    seoCanonicalUrl: (seo.canonicalUrl as string) ?? "",
  });

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    setError("");

    const payload = {
      nameHe: form.nameHe,
      name: form.name,
      tagline: form.tagline,
      phone: form.phone,
      phoneRaw: form.phoneRaw,
      email: form.email,
      address: form.address,
      whatsappNumber: form.whatsappNumber,
      whatsappDefaultMessage: form.whatsappDefaultMessage,
      footerTagline: form.footerTagline,
      hours: {
        weekdays: form.hoursWeekdays,
        friday: form.hoursFriday,
        saturday: form.hoursSaturday,
      },
      social: {
        facebook: form.socialFacebook,
        instagram: form.socialInstagram,
        tiktok: form.socialTiktok,
        youtube: form.socialYoutube,
      },
      shipping: {
        freeThreshold: Number(form.shippingFreeThreshold) || 0,
        estimatedDays: form.shippingEstimatedDays,
      },
      seo: {
        defaultTitle: form.seoDefaultTitle,
        description: form.seoDescription,
        canonicalUrl: form.seoCanonicalUrl,
      },
    };

    const result = await updateSiteSettings(payload);

    if (result.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } else {
      setError(result.error ?? "שגיאה בשמירה");
    }

    setSaving(false);
  }

  return (
    <div className="space-y-6">
      {/* General */}
      <SettingsSection title="כללי">
        <SettingsField label="שם האתר (עברית)" value={form.nameHe} onChange={(v) => update("nameHe", v)} />
        <SettingsField label="שם האתר (אנגלית)" value={form.name} onChange={(v) => update("name", v)} dir="ltr" />
        <SettingsField label="סלוגן" value={form.tagline} onChange={(v) => update("tagline", v)} />
        <SettingsField label="תיאור בפוטר" value={form.footerTagline} onChange={(v) => update("footerTagline", v)} />
      </SettingsSection>

      {/* Contact */}
      <SettingsSection title="פרטי קשר">
        <SettingsField label="טלפון" value={form.phone} onChange={(v) => update("phone", v)} icon={Phone} dir="ltr" />
        <SettingsField label="טלפון (raw)" value={form.phoneRaw} onChange={(v) => update("phoneRaw", v)} dir="ltr" />
        <SettingsField label="אימייל" value={form.email} onChange={(v) => update("email", v)} icon={Mail} dir="ltr" />
        <SettingsField label="כתובת" value={form.address} onChange={(v) => update("address", v)} icon={MapPin} />
        <SettingsField label="וואטסאפ" value={form.whatsappNumber} onChange={(v) => update("whatsappNumber", v)} dir="ltr" />
        <SettingsField label="הודעת וואטסאפ" value={form.whatsappDefaultMessage} onChange={(v) => update("whatsappDefaultMessage", v)} />
      </SettingsSection>

      {/* Hours */}
      <SettingsSection title="שעות פעילות">
        <SettingsField label="א׳–ה׳" value={form.hoursWeekdays} onChange={(v) => update("hoursWeekdays", v)} icon={Clock} dir="ltr" />
        <SettingsField label="ו׳" value={form.hoursFriday} onChange={(v) => update("hoursFriday", v)} dir="ltr" />
        <SettingsField label="שבת" value={form.hoursSaturday} onChange={(v) => update("hoursSaturday", v)} />
      </SettingsSection>

      {/* Social */}
      <SettingsSection title="רשתות חברתיות">
        <SettingsField label="Facebook" value={form.socialFacebook} onChange={(v) => update("socialFacebook", v)} icon={Globe} dir="ltr" />
        <SettingsField label="Instagram" value={form.socialInstagram} onChange={(v) => update("socialInstagram", v)} dir="ltr" />
        <SettingsField label="TikTok" value={form.socialTiktok} onChange={(v) => update("socialTiktok", v)} dir="ltr" />
        <SettingsField label="YouTube" value={form.socialYoutube} onChange={(v) => update("socialYoutube", v)} dir="ltr" />
      </SettingsSection>

      {/* Shipping */}
      <SettingsSection title="משלוחים">
        <SettingsField label="סף משלוח חינם (₪)" value={form.shippingFreeThreshold} onChange={(v) => update("shippingFreeThreshold", v)} type="number" dir="ltr" />
        <SettingsField label="ימי משלוח משוערים" value={form.shippingEstimatedDays} onChange={(v) => update("shippingEstimatedDays", v)} dir="ltr" />
      </SettingsSection>

      {/* SEO */}
      <SettingsSection title="SEO">
        <SettingsField label="כותרת ברירת מחדל" value={form.seoDefaultTitle} onChange={(v) => update("seoDefaultTitle", v)} />
        <SettingsField label="תיאור" value={form.seoDescription} onChange={(v) => update("seoDescription", v)} />
        <SettingsField label="כתובת קנונית" value={form.seoCanonicalUrl} onChange={(v) => update("seoCanonicalUrl", v)} dir="ltr" />
      </SettingsSection>

      {/* Save bar */}
      <div className="sticky bottom-0 bg-[#0a0a0a]/90 backdrop-blur-sm border-t border-white/10 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          {saved && (
            <p className="flex items-center gap-1.5 text-sm text-green-400">
              <Check className="w-4 h-4" />
              נשמר בהצלחה
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? "שומר..." : "שמור שינויים"}
        </button>
      </div>
    </div>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      <div className="px-4 py-3 bg-white/5 border-b border-white/10">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div className="divide-y divide-white/5">{children}</div>
    </div>
  );
}

interface SettingsFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: React.ElementType;
  type?: string;
  dir?: "ltr" | "rtl";
}

function SettingsField({ label, value, onChange, icon: Icon, type = "text", dir }: SettingsFieldProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      {Icon && <Icon className="w-4 h-4 text-white/30 shrink-0" />}
      <label className="text-sm text-white/50 w-36 shrink-0">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={dir}
        className="flex-1 bg-transparent border-b border-white/10 focus:border-brand-orange text-sm text-white py-1 px-0 outline-none transition-colors placeholder:text-white/20"
      />
    </div>
  );
}
