import { getSupabase } from "./helpers";

export interface GalleryPageConfig {
  hero: {
    badge: string;
    title: string;
    subtitle: string;
  };
  stats: {
    value: number;
    suffix: string;
    label: string;
    icon: string;
  }[];
  filterLabels: Record<string, string>;
  emptyStateText: string;
  cta: {
    heading: string;
    text: string;
    buttonLabel: string;
    buttonHref: string;
  };
  sections: string[];
  seo: {
    title: string;
    description: string;
  };
  serviceMeta: Record<
    string,
    {
      badge: string;
      title: string;
      subtitle: string;
      seoTitle: string;
      seoDescription: string;
    }
  >;
}

const DEFAULT_CONFIG: GalleryPageConfig = {
  hero: {
    badge: "הפורטפוליו שלנו",
    title: "העבודות שלנו",
    subtitle:
      "כל פרויקט הוא יצירה — PPF, חלונות כהים, ציפוי קרמי וראפינג ברמה הגבוהה ביותר",
  },
  stats: [
    { value: 500, suffix: "+", label: "פרויקטים שהושלמו", icon: "camera" },
    { value: 8, suffix: "+", label: "שנות ניסיון", icon: "calendar" },
    { value: 4.9, suffix: "", label: "דירוג ממוצע", icon: "star" },
    { value: 100, suffix: "%", label: "שביעות רצון", icon: "award" },
  ],
  filterLabels: {
    all: "הכל",
    ppf: "PPF",
    tinting: "חלונות כהים",
    ceramic: "ציפוי קרמי",
    wrapping: "ראפינג",
    accessories: "אביזרים",
  },
  emptyStateText: "אין פריטים להצגה בקטגוריה זו",
  cta: {
    heading: "רוצים תוצאה כזו גם לרכב שלכם?",
    text: "צרו איתנו קשר לייעוץ חינם והצעת מחיר מותאמת אישית",
    buttonLabel: "דברו איתנו בוואטסאפ",
    buttonHref: "https://wa.me/972501234567",
  },
  sections: ["hero", "stats", "filters", "grid", "cta"],
  seo: {
    title: "העבודות שלנו | TOP ציפויים",
    description:
      "גלריית הפרויקטים של TOP ציפויים — PPF, חלונות כהים, ציפוי קרמי, ראפינג ועוד. צפו בתוצאות לפני ואחרי.",
  },
  serviceMeta: {},
};

export async function getGalleryPageConfig(): Promise<GalleryPageConfig> {
  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("gallery_page_config")
    .select("content")
    .limit(1)
    .single();

  if (error || !data) return DEFAULT_CONFIG;

  const content = data.content as Record<string, unknown>;

  return {
    hero: (content.hero as GalleryPageConfig["hero"]) ?? DEFAULT_CONFIG.hero,
    stats:
      (content.stats as GalleryPageConfig["stats"]) ?? DEFAULT_CONFIG.stats,
    filterLabels:
      (content.filterLabels as GalleryPageConfig["filterLabels"]) ??
      DEFAULT_CONFIG.filterLabels,
    emptyStateText:
      (content.emptyStateText as string) ?? DEFAULT_CONFIG.emptyStateText,
    cta: (content.cta as GalleryPageConfig["cta"]) ?? DEFAULT_CONFIG.cta,
    sections:
      (content.sections as string[]) ?? DEFAULT_CONFIG.sections,
    seo: (content.seo as GalleryPageConfig["seo"]) ?? DEFAULT_CONFIG.seo,
    serviceMeta:
      (content.serviceMeta as GalleryPageConfig["serviceMeta"]) ??
      DEFAULT_CONFIG.serviceMeta,
  };
}
