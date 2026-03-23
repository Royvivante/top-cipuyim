"use client";

import { cn } from "@/lib/utils";

interface VariantOption {
  value: string;
  label: string;
  description: string;
}

interface VariantSelectorProps {
  label: string;
  options: VariantOption[];
  value: string;
  onChange: (value: string) => void;
  /** Which section this selector represents — used to render layout thumbnails */
  sectionKey?: string;
}

/** Tiny SVG layout thumbnails for variant options */
function VariantThumbnail({ sectionKey, variant, active }: { sectionKey?: string; variant: string; active: boolean }) {
  const fill = active ? "rgba(216,91,46,0.4)" : "rgba(255,255,255,0.12)";
  const stroke = active ? "rgba(216,91,46,0.6)" : "rgba(255,255,255,0.15)";

  // Hero variants
  if (sectionKey === "hero") {
    if (variant === "default") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="0" y="0" width="64" height="36" rx="2" fill={fill} opacity="0.5" />
          <rect x="4" y="14" width="24" height="3" rx="1" fill={stroke} />
          <rect x="4" y="20" width="18" height="2" rx="1" fill={stroke} opacity="0.5" />
          <rect x="4" y="26" width="14" height="4" rx="1.5" fill={stroke} />
        </svg>
      );
    }
    if (variant === "centered") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="0" y="0" width="64" height="36" rx="2" fill={fill} opacity="0.5" />
          <rect x="16" y="10" width="32" height="3" rx="1" fill={stroke} />
          <rect x="20" y="16" width="24" height="2" rx="1" fill={stroke} opacity="0.5" />
          <rect x="24" y="24" width="16" height="4" rx="1.5" fill={stroke} />
        </svg>
      );
    }
    if (variant === "split") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="34" y="2" width="28" height="32" rx="2" fill={fill} opacity="0.5" />
          <rect x="4" y="10" width="24" height="3" rx="1" fill={stroke} />
          <rect x="4" y="16" width="18" height="2" rx="1" fill={stroke} opacity="0.5" />
          <rect x="4" y="24" width="14" height="4" rx="1.5" fill={stroke} />
        </svg>
      );
    }
  }

  // Grid / Carousel patterns
  if (sectionKey === "categories" || sectionKey === "featuredProducts") {
    if (variant === "grid") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="2" y="2" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="23" y="2" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="44" y="2" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="2" y="20" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="23" y="20" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="44" y="20" width="18" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
        </svg>
      );
    }
    if (variant === "carousel") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="2" y="6" width="16" height="24" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="20" y="6" width="16" height="24" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="38" y="6" width="16" height="24" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="56" y="6" width="16" height="24" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" opacity="0.4" />
          {/* Arrow hint */}
          <path d="M60 18 L63 18" stroke={stroke} strokeWidth="1" strokeLinecap="round" />
          <path d="M62 16 L64 18 L62 20" stroke={stroke} strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    }
  }

  // Testimonials
  if (sectionKey === "testimonials") {
    if (variant === "cards") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="2" y="4" width="18" height="28" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="23" y="4" width="18" height="28" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="44" y="4" width="18" height="28" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          {/* Quote mark */}
          <text x="6" y="14" fontSize="8" fill={stroke} opacity="0.7">&ldquo;</text>
          <text x="27" y="14" fontSize="8" fill={stroke} opacity="0.7">&ldquo;</text>
          <text x="48" y="14" fontSize="8" fill={stroke} opacity="0.7">&ldquo;</text>
        </svg>
      );
    }
    if (variant === "carousel") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="8" y="4" width="48" height="28" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <text x="14" y="16" fontSize="8" fill={stroke} opacity="0.7">&ldquo;</text>
          <rect x="14" y="20" width="30" height="2" rx="1" fill={stroke} opacity="0.4" />
          <rect x="14" y="25" width="20" height="2" rx="1" fill={stroke} opacity="0.3" />
          {/* Dots */}
          <circle cx="28" cy="34" r="1.2" fill={stroke} />
          <circle cx="32" cy="34" r="1.2" fill={stroke} opacity="0.3" />
          <circle cx="36" cy="34" r="1.2" fill={stroke} opacity="0.3" />
        </svg>
      );
    }
    if (variant === "large-quote") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <text x="10" y="14" fontSize="14" fill={stroke} opacity="0.5">&ldquo;</text>
          <rect x="10" y="18" width="44" height="2.5" rx="1" fill={stroke} opacity="0.4" />
          <rect x="14" y="23" width="36" height="2" rx="1" fill={stroke} opacity="0.3" />
          {/* Nav arrows */}
          <path d="M4 18 L1 18" stroke={stroke} strokeWidth="1" strokeLinecap="round" />
          <path d="M2 16 L0 18 L2 20" stroke={stroke} strokeWidth="0.8" fill="none" strokeLinecap="round" />
          <path d="M60 18 L63 18" stroke={stroke} strokeWidth="1" strokeLinecap="round" />
          <path d="M62 16 L64 18 L62 20" stroke={stroke} strokeWidth="0.8" fill="none" strokeLinecap="round" />
        </svg>
      );
    }
  }

  // Why Us
  if (sectionKey === "whyUs") {
    if (variant === "grid") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="2" y="2" width="28" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="34" y="2" width="28" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="2" y="20" width="28" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="34" y="20" width="28" height="14" rx="2" fill={fill} stroke={stroke} strokeWidth="0.5" />
        </svg>
      );
    }
    if (variant === "list") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="8" y="2" width="48" height="7" rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="8" y="11" width="48" height="7" rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="8" y="20" width="48" height="7" rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.5" />
          <rect x="8" y="29" width="48" height="7" rx="1.5" fill={fill} stroke={stroke} strokeWidth="0.5" />
        </svg>
      );
    }
  }

  // Bottom CTA
  if (sectionKey === "bottomCta") {
    if (variant === "default") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="0" y="0" width="64" height="36" rx="2" fill={fill} opacity="0.3" />
          <rect x="16" y="8" width="32" height="3" rx="1" fill={stroke} />
          <rect x="20" y="14" width="24" height="2" rx="1" fill={stroke} opacity="0.4" />
          <rect x="22" y="22" width="20" height="5" rx="2" fill={stroke} opacity="0.7" />
        </svg>
      );
    }
    if (variant === "split") {
      return (
        <svg viewBox="0 0 64 36" className="w-full h-full">
          <rect x="0" y="0" width="64" height="36" rx="2" fill={fill} opacity="0.3" />
          <rect x="4" y="10" width="24" height="3" rx="1" fill={stroke} />
          <rect x="4" y="16" width="18" height="2" rx="1" fill={stroke} opacity="0.4" />
          <rect x="38" y="12" width="22" height="5" rx="2" fill={stroke} opacity="0.7" />
          <rect x="38" y="20" width="22" height="5" rx="2" fill={stroke} opacity="0.4" />
        </svg>
      );
    }
  }

  // Generic fallback
  return (
    <svg viewBox="0 0 64 36" className="w-full h-full">
      <rect x="4" y="4" width="56" height="28" rx="3" fill={fill} stroke={stroke} strokeWidth="0.5" />
    </svg>
  );
}

export function VariantSelector({ label, options, value, onChange, sectionKey }: VariantSelectorProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 md:p-5">
      <p className="text-sm font-bold text-white/90 mb-3">{label}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-lg border text-center transition-all",
              value === option.value
                ? "border-brand-orange bg-brand-orange/10 text-brand-orange"
                : "border-white/10 hover:border-white/20 hover:bg-white/5 text-white/60"
            )}
          >
            {/* SVG thumbnail */}
            <div className="w-full aspect-video">
              <VariantThumbnail
                sectionKey={sectionKey}
                variant={option.value}
                active={value === option.value}
              />
            </div>
            <span className="text-sm font-medium">{option.label}</span>
            <span className="text-[11px] text-white/40 leading-tight">{option.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
