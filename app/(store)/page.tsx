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
import { getHeroContent, getBeforeAfterContent } from "@/lib/supabase/queries/homepage";
import { getThemeConfig } from "@/lib/actions/theme";
import { DEFAULT_THEME } from "@/lib/theme/defaults";

export default async function HomePage() {
  const results = await Promise.allSettled([
    getBestSellers(),
    getCategories(),
    getTestimonials(),
    getAllVehicles(),
    getFaqs(),
    getSiteSettings(),
    getHeroContent(),
    getBeforeAfterContent(),
    getThemeConfig(),
  ]);

  const bestSellers = results[0].status === "fulfilled" ? results[0].value : [];
  const categories = results[1].status === "fulfilled" ? results[1].value : [];
  const testimonials = results[2].status === "fulfilled" ? results[2].value : [];
  const vehicleData = results[3].status === "fulfilled" ? results[3].value : [];
  const faqs = results[4].status === "fulfilled" ? results[4].value : [];
  const settings = results[5].status === "fulfilled"
    ? results[5].value
    : { phone: "050-7255522", phoneRaw: "+972507255522" } as Awaited<ReturnType<typeof getSiteSettings>>;
  const heroContent = results[6].status === "fulfilled" ? results[6].value : null;
  const beforeAfterContent = results[7].status === "fulfilled" ? results[7].value : null;
  const themeConfig = results[8].status === "fulfilled" ? results[8].value : null;
  const variants = themeConfig?.sectionVariants ?? DEFAULT_THEME.sectionVariants;

  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`HomePage query ${i} error:`, r.reason);
  });

  return (
    <>
      <AdminEditWrapper editHref="/admin/homepage/hero" label="עריכת הירו">
        <Hero content={heroContent} variant={variants.hero} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/vehicle_selector" label="עריכת בורר רכב">
        <VehicleSelector vehicleData={vehicleData} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/categories" label="עריכת קטגוריות">
        <Categories categories={categories} variant={variants.categories} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/before_after" label="עריכת לפני/אחרי">
        <BeforeAfter content={beforeAfterContent} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/featured_products" label="עריכת מוצרים מומלצים">
        <FeaturedProducts products={bestSellers} variant={variants.featuredProducts} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/testimonials" label="עריכת המלצות">
        <Testimonials testimonials={testimonials} variant={variants.testimonials} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/faq" label="עריכת שאלות נפוצות">
        <FaqSection items={faqs} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/why_us" label="עריכת למה אנחנו">
        <WhyUs variant={variants.whyUs} />
      </AdminEditWrapper>
      <AdminEditWrapper editHref="/admin/homepage/bottom_cta" label="עריכת CTA תחתון">
        <BottomCta phone={settings.phone} phoneRaw={settings.phoneRaw} variant={variants.bottomCta} />
      </AdminEditWrapper>
    </>
  );
}
