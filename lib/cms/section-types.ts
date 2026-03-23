// ── CMS Page Section Type Definitions ──
// Shared across admin form, public renderer, and validation.

export const PAGE_SECTION_TYPES = [
  "text",
  "hero",
  "image",
  "cta",
  "faq",
  "testimonials",
  "gallery",
  "two_columns",
] as const;

export type PageSectionType = (typeof PAGE_SECTION_TYPES)[number];

/** Metadata for the "add section" picker in admin */
export const SECTION_TYPE_META: Record<
  PageSectionType,
  { label: string; description: string; icon: string }
> = {
  text: {
    label: "טקסט",
    description: "כותרת, פסקה, רשימה",
    icon: "AlignRight",
  },
  hero: {
    label: "באנר ראשי",
    description: "כותרת גדולה עם רקע ו-CTA",
    icon: "Monitor",
  },
  image: {
    label: "תמונה",
    description: "תמונה עם כיתוב אופציונלי",
    icon: "ImageIcon",
  },
  cta: {
    label: "קריאה לפעולה",
    description: "כותרת, טקסט וכפתור",
    icon: "MousePointerClick",
  },
  faq: {
    label: "שאלות ותשובות",
    description: "רשימת שאלות ותשובות מתקפלת",
    icon: "HelpCircle",
  },
  testimonials: {
    label: "המלצות",
    description: "כרטיסי המלצות לקוחות",
    icon: "Quote",
  },
  gallery: {
    label: "גלריית תמונות",
    description: "רשת תמונות",
    icon: "LayoutGrid",
  },
  two_columns: {
    label: "שתי עמודות",
    description: "תוכן מפוצל לשני צדדים",
    icon: "Columns2",
  },
};

// ── Per-type content interfaces ──

export interface TextSectionContent {
  title: string;
  content: string;
  items: string[];
  suffix: string;
}

export interface HeroSectionContent {
  heading: string;
  subheading: string;
  imagePath: string;
  ctaText: string;
  ctaHref: string;
  overlay: boolean;
}

export interface ImageSectionContent {
  imagePath: string;
  alt: string;
  caption: string;
  fullWidth: boolean;
}

export interface CtaSectionContent {
  heading: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
  variant: "primary" | "secondary";
}

export interface FaqSectionContent {
  heading: string;
  items: { question: string; answer: string }[];
}

export interface TestimonialsSectionContent {
  heading: string;
  items: { name: string; text: string; role: string }[];
}

export interface GallerySectionContent {
  heading: string;
  images: { path: string; alt: string }[];
  columns: 2 | 3 | 4;
}

export interface TwoColumnsSectionContent {
  rightTitle: string;
  rightContent: string;
  leftTitle: string;
  leftContent: string;
}

/** A typed section as stored in the JSONB content field */
export interface TypedPageSection {
  id: string;
  type: PageSectionType;
  content: Record<string, unknown>;
}

/** Old legacy format — sections without a `type` field */
export interface LegacyPageSection {
  title?: string;
  content?: string;
  items?: string[];
  suffix?: string;
}

/** Return default content for a given section type */
export function getDefaultContent(type: PageSectionType): Record<string, unknown> {
  switch (type) {
    case "text":
      return { title: "", content: "", items: [], suffix: "" };
    case "hero":
      return { heading: "", subheading: "", imagePath: "", ctaText: "", ctaHref: "", overlay: true };
    case "image":
      return { imagePath: "", alt: "", caption: "", fullWidth: false };
    case "cta":
      return { heading: "", text: "", buttonLabel: "", buttonHref: "", variant: "primary" };
    case "faq":
      return { heading: "", items: [] };
    case "testimonials":
      return { heading: "", items: [] };
    case "gallery":
      return { heading: "", images: [], columns: 3 };
    case "two_columns":
      return { rightTitle: "", rightContent: "", leftTitle: "", leftContent: "" };
  }
}
