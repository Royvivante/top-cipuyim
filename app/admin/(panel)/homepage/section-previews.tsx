import {
  Eye,
  EyeOff,
  ChevronDown,
  MessageCircle,
  Star as StarIcon,
  Phone,
} from "lucide-react";

// ── Shared icon options for WhyUs ──

export const ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "Shield", label: "🛡️ מגן" },
  { value: "Award", label: "🏆 פרס" },
  { value: "Clock", label: "🕐 שעון" },
  { value: "Crosshair", label: "🎯 מטרה מדויקת" },
  { value: "Star", label: "⭐ כוכב" },
  { value: "Heart", label: "❤️ לב" },
  { value: "Zap", label: "⚡ ברק" },
  { value: "CheckCircle", label: "✅ אישור" },
  { value: "ThumbsUp", label: "👍 לייק" },
  { value: "Truck", label: "🚚 משלוח" },
  { value: "Settings", label: "⚙️ הגדרות" },
  { value: "Users", label: "👥 לקוחות" },
  { value: "Phone", label: "📞 טלפון" },
  { value: "MapPin", label: "📍 מיקום" },
  { value: "Wrench", label: "🔧 מפתח ברגים" },
  { value: "Eye", label: "👁️ עין" },
  { value: "Sparkles", label: "✨ ניצוצות" },
  { value: "TrendingUp", label: "📈 מגמת עלייה" },
  { value: "Target", label: "🎯 יעד" },
  { value: "Gem", label: "💎 יהלום" },
];

// ── Utility ──

function str(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

// ── Shared preview building blocks ──

export function PreviewHeading({ text }: { text: string }) {
  return <h3 className="text-lg font-bold text-white mb-1">{text || "ללא כותרת"}</h3>;
}

export function PreviewSubheading({ text }: { text: string }) {
  return <p className="text-sm text-white/50">{text || "ללא תת-כותרת"}</p>;
}

// ── Section previews ──

export function FeaturedProductsPreview({ content }: { content: Record<string, unknown> }) {
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <div className="flex justify-center gap-3 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-20 h-24 bg-white/5 rounded-lg border border-white/10" />
        ))}
      </div>
      <span className="inline-block text-brand-orange text-xs font-semibold mt-2">
        {str(content.ctaAll) || "לכל המוצרים"} ←
      </span>
    </div>
  );
}

export function TestimonialsPreview({ content }: { content: Record<string, unknown> }) {
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <div className="flex justify-center gap-3 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-28 bg-white/5 rounded-lg border border-white/10 p-3 text-right">
            <div className="flex gap-0.5 mb-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <StarIcon key={s} className="w-2.5 h-2.5 fill-brand-orange text-brand-orange" />
              ))}
            </div>
            <div className="h-2 bg-white/10 rounded w-full mb-1" />
            <div className="h-2 bg-white/10 rounded w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqPreview({ content }: { content: Record<string, unknown> }) {
  const microCta = (content.microCta as Record<string, string>) ?? {};
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <div className="max-w-xs mx-auto space-y-2 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white/5 rounded-lg border border-white/10 px-3 py-2 flex items-center justify-between">
            <div className="h-2 bg-white/10 rounded w-2/3" />
            <ChevronDown className="w-3 h-3 text-white/20" />
          </div>
        ))}
      </div>
      {(microCta.text || microCta.buttonLabel) && (
        <div className="mt-4 pt-3 border-t border-white/10">
          {microCta.text && <p className="text-xs text-white/40">{microCta.text}</p>}
          {microCta.buttonLabel && (
            <span className="inline-flex items-center gap-1 text-xs text-green-400 font-semibold mt-1">
              <MessageCircle className="w-3 h-3" />
              {microCta.buttonLabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function CategoriesPreview({ content }: { content: Record<string, unknown> }) {
  const badges = (content.badges as Record<string, { label: string; variant: string }>) ?? {};
  const badgeList = Object.entries(badges);
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <div className="flex justify-center gap-3 mt-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-24 h-32 bg-white/5 rounded-lg border border-white/10 relative">
            {badgeList[i - 1] && (
              <span className={`absolute top-1.5 right-1.5 text-[8px] font-bold px-1.5 py-0.5 rounded-full text-white ${badgeList[i - 1][1].variant === "popular" ? "bg-brand-orange" : "bg-green-500"}`}>
                {badgeList[i - 1][1].label}
              </span>
            )}
          </div>
        ))}
      </div>
      {badgeList.length > 0 && (
        <p className="text-[10px] text-white/30">{badgeList.length} תגיות מוגדרות</p>
      )}
    </div>
  );
}

export function VehicleSelectorPreview({ content }: { content: Record<string, unknown> }) {
  const placeholders = (content.placeholders as Record<string, string>) ?? {};
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <div className="max-w-xs mx-auto bg-white/5 rounded-xl border border-white/10 p-4 mt-4">
        <div className="grid grid-cols-3 gap-2 mb-3">
          {["make", "model", "year"].map((key) => (
            <div key={key} className="bg-white/5 rounded-lg border border-white/10 px-2 py-1.5 text-[10px] text-white/30 text-center">
              {placeholders[key] || key}
            </div>
          ))}
        </div>
        <div className="bg-brand-orange/20 text-brand-orange rounded-lg py-2 text-xs font-semibold text-center">
          {str(content.cta) || "חפש"}
        </div>
      </div>
    </div>
  );
}

export function BottomCtaPreview({ content }: { content: Record<string, unknown> }) {
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <p className="text-sm text-white/50">{str(content.subtext)}</p>
      <div className="flex flex-col items-center gap-2 mt-4">
        <span className="inline-flex items-center gap-1.5 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-xs font-bold">
          {str(content.primaryCta) || "וואטסאפ"}
        </span>
        <span className="inline-flex items-center gap-1.5 border border-white/20 text-white/60 px-4 py-2 rounded-lg text-xs font-semibold">
          <Phone className="w-3 h-3" />
          {str(content.secondaryCta) || "התקשרו"}
        </span>
      </div>
    </div>
  );
}

export function WhyUsPreview({ content }: { content: Record<string, unknown> }) {
  const items = (content.items as Record<string, string>[]) ?? [];
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mt-4">
          {items.map((item, i) => {
            const iconOpt = ICON_OPTIONS.find((o) => o.value === item.iconName);
            return (
              <div key={i} className="bg-white/5 rounded-lg border border-white/10 p-3 text-center">
                <span className="text-lg">{iconOpt?.label.split(" ")[0] || "⭐"}</span>
                <p className="text-xs font-black text-white mt-1">{item.stat}</p>
                <p className="text-[10px] font-bold text-white/80">{item.title}</p>
                <p className="text-[9px] text-white/40 mt-0.5 line-clamp-2">{item.description}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HeroPreview({ content }: { content: Record<string, unknown> }) {
  const ctaPrimary = (content.ctaPrimary as Record<string, string>) ?? {};
  const ctaSecondary = (content.ctaSecondary as Record<string, string>) ?? {};
  return (
    <div className="space-y-3">
      <h3 className="text-xl font-bold text-white">{str(content.headline) || "כותרת ראשית"}</h3>
      <p className="text-sm text-white/50">{str(content.subheadline)}</p>
      {str(content.compatibility) && (
        <p className="text-xs text-brand-orange">{str(content.compatibility)}</p>
      )}
      <div className="flex gap-2 mt-3">
        {ctaPrimary.label && (
          <span className="bg-brand-orange/20 text-brand-orange px-3 py-1.5 rounded-lg text-xs font-bold">
            {ctaPrimary.label}
          </span>
        )}
        {ctaSecondary.label && (
          <span className="border border-white/20 text-white/60 px-3 py-1.5 rounded-lg text-xs font-semibold">
            {ctaSecondary.label}
          </span>
        )}
      </div>
    </div>
  );
}

export function BeforeAfterPreview({ content }: { content: Record<string, unknown> }) {
  const pairs = (content.pairs as Record<string, unknown>[]) ?? [];
  return (
    <div className="text-center space-y-3">
      <PreviewHeading text={str(content.heading)} />
      <PreviewSubheading text={str(content.subheading)} />
      <p className="text-xs text-white/30 mt-2">{pairs.length} זוגות לפני/אחרי</p>
      {str(content.cta) && (
        <span className="inline-block text-brand-orange text-xs font-semibold">{str(content.cta)}</span>
      )}
    </div>
  );
}

// ── SectionPreview dispatcher (used by section-editor) ──

export function SectionPreview({
  sectionKey,
  content,
}: {
  sectionKey: string;
  content: Record<string, unknown>;
}) {
  return (
    <div className="rounded-xl border border-brand-orange/20 overflow-hidden">
      <div className="px-4 py-2.5 bg-brand-orange/10 border-b border-brand-orange/20 flex items-center gap-2">
        <Eye className="w-4 h-4 text-brand-orange" />
        <span className="text-xs font-bold text-brand-orange">תצוגה מקדימה</span>
        <span className="text-[10px] text-white/30 mr-auto">השינויים מוצגים בזמן אמת</span>
      </div>
      <div className="bg-[#111] p-6" dir="rtl">
        {sectionKey === "featured_products" && <FeaturedProductsPreview content={content} />}
        {sectionKey === "testimonials" && <TestimonialsPreview content={content} />}
        {sectionKey === "faq" && <FaqPreview content={content} />}
        {sectionKey === "categories" && <CategoriesPreview content={content} />}
        {sectionKey === "vehicle_selector" && <VehicleSelectorPreview content={content} />}
        {sectionKey === "bottom_cta" && <BottomCtaPreview content={content} />}
        {sectionKey === "why_us" && <WhyUsPreview content={content} />}
        {sectionKey === "hero" && <HeroPreview content={content} />}
        {sectionKey === "before_after" && <BeforeAfterPreview content={content} />}
      </div>
    </div>
  );
}
