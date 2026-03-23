import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGalleryItemsByService } from "@/lib/supabase/queries/gallery";
import { getGalleryPageConfig } from "@/lib/supabase/queries/gallery-config";
import { GalleryClient } from "../gallery-client";

const VALID_TYPES = ["ppf", "tinting", "ceramic", "wrapping", "accessories"];

// Fallback service meta if not configured in DB
const FALLBACK_META: Record<
  string,
  { badge: string; title: string; subtitle: string; seoTitle: string; seoDescription: string }
> = {
  ppf: {
    badge: "ציפוי PPF",
    title: "עבודות PPF",
    subtitle: "הגנה שקופה על צבע הרכב — ציפוי PPF ברמה הגבוהה ביותר עם אחריות מלאה",
    seoTitle: "עבודות PPF | TOP ציפויים",
    seoDescription: "גלריית עבודות ציפוי PPF של TOP ציפויים — הגנה שקופה על צבע הרכב.",
  },
  tinting: {
    badge: "חלונות כהים",
    title: "עבודות חלונות כהים",
    subtitle: "התקנת פילם חלונות כהים לרכב — הגנה מקרני UV, פרטיות ומראה יוקרתי",
    seoTitle: "חלונות כהים לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות חלונות כהים של TOP ציפויים.",
  },
  ceramic: {
    badge: "ציפוי קרמי",
    title: "עבודות ציפוי קרמי",
    subtitle: "ציפוי קרמי מתקדם לרכב — ברק עמוק, הגנה לאורך זמן ותחזוקה קלה",
    seoTitle: "ציפוי קרמי לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות ציפוי קרמי של TOP ציפויים.",
  },
  wrapping: {
    badge: "ראפינג",
    title: "עבודות ראפינג",
    subtitle: "עטיפת רכב מלאה או חלקית — שינוי צבע, מגן צבע ועיצוב אישי",
    seoTitle: "ראפינג לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות ראפינג של TOP ציפויים.",
  },
  accessories: {
    badge: "אביזרים",
    title: "אביזרים לרכב",
    subtitle: "מגוון אביזרים איכותיים לרכב — שדרגו את הרכב שלכם עם TOP ציפויים",
    seoTitle: "אביזרים לרכב | TOP ציפויים",
    seoDescription: "גלריית אביזרים לרכב של TOP ציפויים.",
  },
};

export function generateStaticParams() {
  return VALID_TYPES.map((serviceType) => ({ serviceType }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ serviceType: string }>;
}): Promise<Metadata> {
  const { serviceType } = await params;
  const config = await getGalleryPageConfig();
  const meta = config.serviceMeta[serviceType] || FALLBACK_META[serviceType];
  if (!meta) return {};

  return {
    title: meta.seoTitle,
    description: meta.seoDescription,
  };
}

export default async function ServiceGalleryPage({
  params,
}: {
  params: Promise<{ serviceType: string }>;
}) {
  const { serviceType } = await params;

  if (!VALID_TYPES.includes(serviceType)) {
    notFound();
  }

  const [items, config] = await Promise.all([
    getGalleryItemsByService(serviceType as "ppf" | "tinting" | "ceramic" | "wrapping" | "accessories"),
    getGalleryPageConfig(),
  ]);

  const meta = config.serviceMeta[serviceType] || FALLBACK_META[serviceType];

  return (
    <GalleryClient
      items={items}
      config={config}
      initialFilter={serviceType as "ppf" | "tinting" | "ceramic" | "wrapping" | "accessories"}
      heroProps={meta ? {
        badge: meta.badge,
        title: meta.title,
        subtitle: meta.subtitle,
      } : undefined}
      hideFilterBar
    />
  );
}
