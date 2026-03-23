import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGalleryItemsByService } from "@/lib/supabase/queries/gallery";
import { GalleryClient } from "../gallery-client";

const SERVICE_META: Record<
  string,
  { badge: string; title: string; subtitle: string; seoTitle: string; seoDescription: string }
> = {
  ppf: {
    badge: "ציפוי PPF",
    title: "עבודות PPF",
    subtitle: "הגנה שקופה על צבע הרכב — ציפוי PPF ברמה הגבוהה ביותר עם אחריות מלאה",
    seoTitle: "עבודות PPF | TOP ציפויים",
    seoDescription: "גלריית עבודות ציפוי PPF של TOP ציפויים — הגנה שקופה על צבע הרכב. צפו בתוצאות לפני ואחרי.",
  },
  tinting: {
    badge: "חלונות כהים",
    title: "עבודות חלונות כהים",
    subtitle: "התקנת פילם חלונות כהים לרכב — הגנה מקרני UV, פרטיות ומראה יוקרתי",
    seoTitle: "חלונות כהים לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות חלונות כהים של TOP ציפויים — פילם חלונות באיכות גבוהה עם אחריות.",
  },
  ceramic: {
    badge: "ציפוי קרמי",
    title: "עבודות ציפוי קרמי",
    subtitle: "ציפוי קרמי מתקדם לרכב — ברק עמוק, הגנה לאורך זמן ותחזוקה קלה",
    seoTitle: "ציפוי קרמי לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות ציפוי קרמי של TOP ציפויים — ברק מושלם והגנה מתקדמת לצבע הרכב.",
  },
  wrapping: {
    badge: "ראפינג",
    title: "עבודות ראפינג",
    subtitle: "עטיפת רכב מלאה או חלקית — שינוי צבע, מגן צבע ועיצוב אישי",
    seoTitle: "ראפינג לרכב | TOP ציפויים",
    seoDescription: "גלריית עבודות ראפינג של TOP ציפויים — עטיפת רכב מקצועית בצבעים וטקסטורות מגוונות.",
  },
  accessories: {
    badge: "אביזרים",
    title: "אביזרים לרכב",
    subtitle: "מגוון אביזרים איכותיים לרכב — שדרגו את הרכב שלכם עם TOP ציפויים",
    seoTitle: "אביזרים לרכב | TOP ציפויים",
    seoDescription: "גלריית אביזרים לרכב של TOP ציפויים — אביזרים איכותיים להגנה ועיצוב הרכב.",
  },
};

const VALID_TYPES = Object.keys(SERVICE_META);

export function generateStaticParams() {
  return VALID_TYPES.map((serviceType) => ({ serviceType }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ serviceType: string }>;
}): Promise<Metadata> {
  const { serviceType } = await params;
  const meta = SERVICE_META[serviceType];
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

  const meta = SERVICE_META[serviceType];
  const items = await getGalleryItemsByService(serviceType as "ppf" | "tinting" | "ceramic" | "wrapping" | "accessories");

  return (
    <GalleryClient
      items={items}
      initialFilter={serviceType as "ppf" | "tinting" | "ceramic" | "wrapping" | "accessories"}
      heroProps={{
        badge: meta.badge,
        title: meta.title,
        subtitle: meta.subtitle,
      }}
      hideFilterBar
    />
  );
}
