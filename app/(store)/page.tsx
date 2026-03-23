import { Hero } from "@/components/sections/hero";
import { VehicleSelector } from "@/components/sections/vehicle-selector";
import { Categories } from "@/components/sections/categories";
import { BeforeAfter } from "@/components/sections/before-after";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { Testimonials } from "@/components/sections/testimonials";
import { FaqSection } from "@/components/sections/faq-section";
import { WhyUs } from "@/components/sections/why-us";
import { BottomCta } from "@/components/sections/bottom-cta";
import { AdminEditWrapper } from "@/components/admin/admin-edit-wrapper";
import { getBestSellers } from "@/lib/supabase/queries/products";
import { getCategories } from "@/lib/supabase/queries/categories";
import { getTestimonials } from "@/lib/supabase/queries/testimonials";
import { getAllVehicles } from "@/lib/supabase/queries/vehicles";
import { getFaqs } from "@/lib/supabase/queries/faqs";
import { getSiteSettings } from "@/lib/supabase/queries/settings";
import {
  getAllVisibleSections,
  type HomepageSectionEntry,
  type HeroContent,
  type BeforeAfterContent,
  type BeforeAfterPair,
  type FeaturedProductsContent,
  type TestimonialsContent,
  type FaqSectionContent,
  type CategoriesContent,
  type VehicleSelectorContent,
  type BottomCtaContent,
  type WhyUsContent,
} from "@/lib/supabase/queries/homepage";
import { getThemeConfig } from "@/lib/actions/theme";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import { getImageUrl } from "@/lib/utils/image";

// ── Image URL resolution for sections with storage paths ──

function resolveHeroImages(content: Record<string, unknown>): HeroContent {
  const c = content as unknown as HeroContent;
  return {
    ...c,
    image: {
      ...c.image,
      path: c.image?.path ? getImageUrl(c.image.path) : "",
    },
  };
}

function resolveBeforeAfterImages(
  content: Record<string, unknown>
): BeforeAfterContent {
  const raw = content;

  let pairs: BeforeAfterPair[];
  if (Array.isArray(raw.pairs)) {
    pairs = raw.pairs as BeforeAfterPair[];
  } else if (raw.before && raw.after) {
    pairs = [
      {
        label: "",
        before: raw.before as BeforeAfterPair["before"],
        after: raw.after as BeforeAfterPair["after"],
      },
    ];
  } else {
    pairs = [];
  }

  const resolvedPairs = pairs.map((pair) => ({
    ...pair,
    before: {
      ...pair.before,
      path: pair.before.path ? getImageUrl(pair.before.path) : "",
    },
    after: {
      ...pair.after,
      path: pair.after.path ? getImageUrl(pair.after.path) : "",
    },
  }));

  return {
    heading: raw.heading as string,
    subheading: raw.subheading as string,
    cta: raw.cta as string,
    pairs: resolvedPairs,
  };
}

// ── Section label map for admin edit buttons ──

const SECTION_LABELS: Record<string, string> = {
  hero: "עריכת הירו",
  vehicle_selector: "עריכת בורר רכב",
  categories: "עריכת קטגוריות",
  before_after: "עריכת לפני/אחרי",
  featured_products: "עריכת מוצרים מומלצים",
  testimonials: "עריכת המלצות",
  faq: "עריכת שאלות נפוצות",
  why_us: "עריכת למה אנחנו",
  bottom_cta: "עריכת CTA תחתון",
};

export default async function HomePage() {
  const results = await Promise.allSettled([
    getAllVisibleSections(),
    getBestSellers(),
    getCategories(),
    getTestimonials(),
    getAllVehicles(),
    getFaqs(),
    getSiteSettings(),
    getThemeConfig(),
  ]);

  const sections =
    results[0].status === "fulfilled" ? results[0].value : [];
  const bestSellers =
    results[1].status === "fulfilled" ? results[1].value : [];
  const categories =
    results[2].status === "fulfilled" ? results[2].value : [];
  const testimonials =
    results[3].status === "fulfilled" ? results[3].value : [];
  const vehicleData =
    results[4].status === "fulfilled" ? results[4].value : [];
  const faqs =
    results[5].status === "fulfilled" ? results[5].value : [];
  const settings =
    results[6].status === "fulfilled"
      ? results[6].value
      : ({
          phone: "050-7255522",
          phoneRaw: "+972507255522",
        } as Awaited<ReturnType<typeof getSiteSettings>>);
  const themeConfig =
    results[7].status === "fulfilled" ? results[7].value : null;
  const variants =
    themeConfig?.sectionVariants ?? DEFAULT_THEME.sectionVariants;

  results.forEach((r, i) => {
    if (r.status === "rejected")
      console.error(`HomePage query ${i} error:`, r.reason);
  });

  // Map section_type to global theme variant key
  const variantKeyMap: Record<string, keyof typeof variants> = {
    hero: "hero",
    categories: "categories",
    featured_products: "featuredProducts",
    testimonials: "testimonials",
    why_us: "whyUs",
    bottom_cta: "bottomCta",
  };

  function renderSection(section: HomepageSectionEntry) {
    const { sectionType, content, key, variant: sectionVariant } = section;
    const label = SECTION_LABELS[sectionType] ?? "עריכה";

    // Per-section variant takes priority over global theme variant
    const globalKey = variantKeyMap[sectionType];
    const globalVariant = globalKey ? variants[globalKey] : undefined;

    switch (sectionType) {
      case "hero":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <Hero
              content={resolveHeroImages(content)}
              variant={(sectionVariant ?? globalVariant) as "default" | "centered" | "split"}
            />
          </AdminEditWrapper>
        );

      case "vehicle_selector":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <VehicleSelector
              vehicleData={vehicleData}
              content={content as unknown as VehicleSelectorContent}
            />
          </AdminEditWrapper>
        );

      case "categories":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <Categories
              categories={categories}
              variant={(sectionVariant ?? globalVariant) as "grid" | "carousel"}
              content={content as unknown as CategoriesContent}
            />
          </AdminEditWrapper>
        );

      case "before_after":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <BeforeAfter content={resolveBeforeAfterImages(content)} />
          </AdminEditWrapper>
        );

      case "featured_products":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <FeaturedProducts
              products={bestSellers}
              variant={(sectionVariant ?? globalVariant) as "grid" | "carousel"}
              content={content as unknown as FeaturedProductsContent}
            />
          </AdminEditWrapper>
        );

      case "testimonials":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <Testimonials
              testimonials={testimonials}
              variant={(sectionVariant ?? globalVariant) as "cards" | "carousel" | "large-quote"}
              content={content as unknown as TestimonialsContent}
            />
          </AdminEditWrapper>
        );

      case "faq":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <FaqSection
              items={faqs}
              content={content as unknown as FaqSectionContent}
            />
          </AdminEditWrapper>
        );

      case "why_us":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <WhyUs
              variant={(sectionVariant ?? globalVariant) as "grid" | "list"}
              content={content as unknown as WhyUsContent}
            />
          </AdminEditWrapper>
        );

      case "bottom_cta":
        return (
          <AdminEditWrapper editHref={`/admin/homepage/${key}`} label={label}>
            <BottomCta
              phone={settings.phone}
              phoneRaw={settings.phoneRaw}
              variant={(sectionVariant ?? globalVariant) as "default" | "split"}
              content={content as unknown as BottomCtaContent}
            />
          </AdminEditWrapper>
        );

      default:
        return null;
    }
  }

  return (
    <>
      {sections.map((section) => (
        <div key={section.key}>{renderSection(section)}</div>
      ))}
    </>
  );
}
