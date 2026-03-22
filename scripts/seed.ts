/**
 * Seed script for TOP Cipuyim Supabase database.
 *
 * Reads existing static data from data/*.ts files and inserts into Supabase.
 * Maps old string IDs (prod-1, cat-1, etc.) to new UUIDs via lookup maps.
 *
 * Usage:
 *   npx tsx scripts/seed.ts
 *
 * Requires .env.local with:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY  (service role key bypasses RLS)
 */

import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/database.types";

// ── Load env ──
import { config } from "dotenv";
config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local"
  );
  process.exit(1);
}

const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey);

// ── Static data imports ──
// These match the existing data files exactly.

import { categories } from "../data/categories";
import { products } from "../data/products";
import { vehicles } from "../data/vehicles";
import { reviews } from "../data/reviews";
import { testimonials } from "../data/testimonials";
import { siteConfig } from "../lib/site-config";

// ── ID lookup maps ──
const categoryIdMap = new Map<string, string>(); // slug → uuid
const makeIdMap = new Map<string, string>(); // name → uuid
const modelIdMap = new Map<string, string>(); // "make|model" → uuid
const productIdMap = new Map<string, string>(); // old id (prod-1) → uuid

// ── Helpers ──
function bail(label: string, error: unknown): never {
  console.error(`[SEED ERROR] ${label}:`, error);
  process.exit(1);
}

// ── Seed functions ──

async function seedCategories() {
  console.log("Seeding categories...");

  for (const cat of categories) {
    // Strip the leading /images/ prefix to store as relative path
    const imagePath = cat.image.replace(/^\/images\//, "");

    const { data, error } = await supabase
      .from("categories")
      .insert({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image_path: imagePath,
      })
      .select("id")
      .single();

    if (error) bail(`category ${cat.slug}`, error);
    categoryIdMap.set(cat.slug, data.id);
  }

  console.log(`  Inserted ${categories.length} categories`);
}

async function seedVehicles() {
  console.log("Seeding vehicle makes & models...");

  let modelCount = 0;

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];

    const { data: makeData, error: makeError } = await supabase
      .from("vehicle_makes")
      .insert({
        name: v.make,
        sort_order: i,
      })
      .select("id")
      .single();

    if (makeError) bail(`make ${v.make}`, makeError);
    makeIdMap.set(v.make, makeData.id);

    for (const model of v.models) {
      const years = model.years;
      const yearFrom = Math.min(...years);
      const yearTo = Math.max(...years);

      const { data: modelData, error: modelError } = await supabase
        .from("vehicle_models")
        .insert({
          make_id: makeData.id,
          name: model.name,
          year_from: yearFrom,
          year_to: yearTo,
        })
        .select("id")
        .single();

      if (modelError) bail(`model ${v.make} ${model.name}`, modelError);
      modelIdMap.set(`${v.make}|${model.name}`, modelData.id);
      modelCount++;
    }
  }

  console.log(
    `  Inserted ${vehicles.length} makes and ${modelCount} models`
  );
}

async function seedProducts() {
  console.log("Seeding products...");

  for (const prod of products) {
    const categoryId = categoryIdMap.get(prod.categorySlug);
    if (!categoryId) bail(`product ${prod.id}`, `category slug ${prod.categorySlug} not found`);

    const { data, error } = await supabase
      .from("products")
      .insert({
        name: prod.name,
        slug: prod.slug,
        short_description: prod.shortDescription,
        full_description: prod.fullDescription,
        price: prod.price,
        sale_price: prod.salePrice ?? null,
        stock: prod.stock,
        category_id: categoryId,
        brand: prod.brand ?? null,
        requires_installation: prod.requiresInstallation,
        delivery_days: prod.deliveryDays,
        sku: prod.sku,
        tags: prod.tags,
        is_best_seller: prod.isBestSeller,
        is_new: prod.isNew,
        rating: prod.rating,
        review_count: prod.reviewCount,
        purchases_this_month: prod.purchasesThisMonth,
      })
      .select("id")
      .single();

    if (error) bail(`product ${prod.slug}`, error);
    productIdMap.set(prod.id, data.id);

    // Insert images
    if (prod.images.length > 0) {
      const imageRows = prod.images.map((img, idx) => ({
        product_id: data.id,
        src: img.src.replace(/^\/images\//, ""),
        alt: img.alt,
        sort_order: idx,
      }));

      const { error: imgError } = await supabase
        .from("product_images")
        .insert(imageRows);

      if (imgError) bail(`images for ${prod.slug}`, imgError);
    }

    // Insert vehicle compatibility
    if (prod.vehicleCompatibility.length > 0) {
      const compatRows: Array<{
        product_id: string;
        make_id: string;
        model_id: string;
        year_from: number;
        year_to: number;
      }> = [];

      for (const vc of prod.vehicleCompatibility) {
        const makeId = makeIdMap.get(vc.make);
        const modelId = modelIdMap.get(`${vc.make}|${vc.model}`);

        if (!makeId || !modelId) {
          console.warn(
            `  Warning: vehicle ${vc.make} ${vc.model} not found for product ${prod.slug}, skipping`
          );
          continue;
        }

        compatRows.push({
          product_id: data.id,
          make_id: makeId,
          model_id: modelId,
          year_from: vc.yearFrom,
          year_to: vc.yearTo,
        });
      }

      if (compatRows.length > 0) {
        const { error: compatError } = await supabase
          .from("product_vehicle_compatibility")
          .insert(compatRows);

        if (compatError)
          bail(`compatibility for ${prod.slug}`, compatError);
      }
    }
  }

  console.log(`  Inserted ${products.length} products with images & compatibility`);
}

async function seedTestimonials() {
  console.log("Seeding testimonials...");

  for (let i = 0; i < testimonials.length; i++) {
    const t = testimonials[i];

    const { error } = await supabase.from("testimonials").insert({
      name: t.name,
      avatar_path: t.avatar?.replace(/^\/images\//, "") ?? null,
      vehicle_image_path: t.vehicleImage?.replace(/^\/images\//, "") ?? null,
      vehicle_make: t.vehicleMake,
      vehicle_model: t.vehicleModel,
      vehicle_year: t.vehicleYear,
      service: t.service,
      rating: t.rating,
      text: t.text,
      is_approved: true, // All existing testimonials are approved
      sort_order: i,
    });

    if (error) bail(`testimonial ${t.id}`, error);
  }

  console.log(`  Inserted ${testimonials.length} testimonials (all approved)`);
}

async function seedReviews() {
  console.log("Seeding reviews...");

  for (const rev of reviews) {
    const productId = productIdMap.get(rev.productId);
    if (!productId) {
      console.warn(
        `  Warning: product ${rev.productId} not found for review ${rev.id}, skipping`
      );
      continue;
    }

    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      name: rev.name,
      vehicle_make: rev.vehicleMake,
      vehicle_model: rev.vehicleModel,
      vehicle_year: rev.vehicleYear,
      rating: rev.rating,
      text: rev.text,
      is_approved: true, // All existing reviews are approved
      date: rev.date,
    });

    if (error) bail(`review ${rev.id}`, error);
  }

  console.log(`  Inserted ${reviews.length} reviews (all approved)`);
}

async function seedFaqs() {
  console.log("Seeding FAQs...");

  const faqItems = [
    {
      question: "כמה זמן לוקחת התקנה של חלונות כהים?",
      answer:
        "התקנת חלונות כהים לרוב הדגמים לוקחת בין שעה לשעתיים. ציפוי קרמי פרימיום עשוי לקחת קצת יותר בגלל זמן ייבוש. ניתן להמתין בסטודיו או להשאיר את הרכב ולאסוף מאוחר יותר.",
    },
    {
      question: "האם יש אחריות על ההתקנה?",
      answer:
        "כן. כל שירותי ההתקנה שלנו מגיעים עם אחריות מלאה על חומרים ועבודה. חלונות כהים — 2-5 שנים (לפי סוג הציפוי), ציפוי PPF — עד 10 שנים, ציפוי קרמי — עד 5 שנים. אם משהו לא תקין — אנחנו מטפלים בלי שאלות.",
    },
    {
      question: "איך יודעים אם המוצר מתאים לרכב שלי?",
      answer:
        "כל המוצרים באתר כוללים רשימת תאימות מדויקת לפי יצרן, דגם ושנה. ניתן להשתמש בבורר הרכב בדף הבית כדי לסנן רק מוצרים שמתאימים לרכב שלכם. אם לא בטוחים — שלחו הודעה ונבדוק עבורכם.",
    },
    {
      question: "מה זמן האספקה למוצרים שנשלחים?",
      answer:
        "מוצרים במלאי נשלחים תוך 1-2 ימי עסקים. אביזרים גדולים (מדרכות צד, גגונים, מגני קדמי) — 5-7 ימי עסקים. משלוח חינם מעל ₪300. ניתן גם לאסוף מהסטודיו בפתח תקווה.",
    },
    {
      question: "האם ציפוי חלונות כהים חוקי בישראל?",
      answer:
        "חלונות צדדיים ואחוריים — מותר בכל רמת כהות. שמשה קדמית — מותר ציפוי שקוף (VLT 70% ומעלה) בלבד לפי החוק. אנחנו מייעצים לכל לקוח בהתאם לדרישות החוק הישראלי.",
    },
    {
      question: "מה ההבדל בין ציפוי קרמי לציפוי רגיל?",
      answer:
        "ציפוי קרמי מבוסס ננו-טכנולוגיה ומספק דחיית חום גבוהה יותר (עד 60%), חסימת UV של 99% ועמידות מעולה לאורך שנים. ציפוי רגיל חסכוני יותר ומספק הגנה בסיסית מפני UV. שניהם מותקנים מקצועית.",
    },
    {
      question: "האם אפשר להסיר ציפוי או עיטוף בהמשך?",
      answer:
        "כן. כל הציפויים והעיטופים שלנו ניתנים להסרה ללא פגיעה בצבע המקורי של הרכב. הסרה מקצועית של עיטוף מלא לוקחת מספר שעות ועולה בהתאם לגודל הרכב.",
    },
  ];

  for (let i = 0; i < faqItems.length; i++) {
    const faq = faqItems[i];
    const { error } = await supabase.from("faqs").insert({
      question: faq.question,
      answer: faq.answer,
      sort_order: i,
    });

    if (error) bail(`faq #${i}`, error);
  }

  console.log(`  Inserted ${faqItems.length} FAQs`);
}

async function seedSiteSettings() {
  console.log("Seeding site settings...");

  const { error } = await supabase
    .from("site_settings")
    .update({
      data: {
        name: siteConfig.name,
        nameHe: siteConfig.nameHe,
        tagline: siteConfig.tagline,
        whatsappNumber: siteConfig.whatsappNumber,
        whatsappDefaultMessage: siteConfig.whatsappDefaultMessage,
        phone: siteConfig.phone,
        phoneRaw: siteConfig.phoneRaw,
        email: siteConfig.email,
        address: siteConfig.address,
        hours: {
          weekdays: siteConfig.hours.weekdays,
          friday: siteConfig.hours.friday,
          saturday: siteConfig.hours.saturday,
        },
        social: {
          facebook: siteConfig.social.facebook,
          instagram: siteConfig.social.instagram,
          tiktok: siteConfig.social.tiktok,
          youtube: siteConfig.social.youtube,
        },
        shipping: {
          freeThreshold: siteConfig.shipping.freeThreshold,
          estimatedDays: siteConfig.shipping.estimatedDays,
        },
      },
    })
    .eq("id", "00000000-0000-0000-0000-000000000001");

  if (error) bail("site_settings", error);
  console.log("  Updated site settings");
}

// ── Main ──

async function main() {
  console.log("=== TOP Cipuyim — Database Seed ===\n");

  // Order matters: categories & vehicles before products, products before reviews
  await seedCategories();
  await seedVehicles();
  await seedProducts();
  await seedTestimonials();
  await seedReviews();
  await seedFaqs();
  await seedSiteSettings();

  console.log("\n=== Seed complete! ===");
  console.log(`  Categories:     ${categories.length}`);
  console.log(`  Vehicle makes:  ${vehicles.length}`);
  console.log(`  Vehicle models: ${modelIdMap.size}`);
  console.log(`  Products:       ${products.length}`);
  console.log(`  Testimonials:   ${testimonials.length}`);
  console.log(`  Reviews:        ${reviews.length}`);
  console.log(`  FAQs:           7`);
  console.log(`  Site settings:  1`);
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
