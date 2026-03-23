import { z } from "zod";

// ── Shared ──

const SLUG_REGEX = /^[a-z0-9-]+$/;

const slugField = z
  .string()
  .min(1, "Slug חובה")
  .regex(
    SLUG_REGEX,
    "Slug חייב להכיל רק אותיות קטנות באנגלית, מספרים ומקפים"
  );

const nonNegativePrice = z
  .number()
  .min(0, "מחיר לא יכול להיות שלילי");

const nonNegativeInt = z
  .number()
  .int("ערך חייב להיות מספר שלם")
  .min(0, "ערך לא יכול להיות שלילי");

// ── Products ──

export const productSchema = z.object({
  name: z.string().min(1, "שם המוצר חובה"),
  slug: slugField,
  shortDescription: z.string().default(""),
  fullDescription: z.string().default(""),
  price: nonNegativePrice,
  salePrice: nonNegativePrice.nullable(),
  stock: nonNegativeInt,
  categoryId: z.string().min(1, "קטגוריה חובה"),
  brand: z.string().default(""),
  requiresInstallation: z.boolean(),
  deliveryDays: z.string().default(""),
  sku: z.string().default(""),
  tags: z.array(z.string()),
  sortOrder: nonNegativeInt,
  isBestSeller: z.boolean(),
  isNew: z.boolean(),
  isVisible: z.boolean(),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
  images: z.array(
    z.object({
      src: z.string(),
      alt: z.string(),
      sortOrder: z.number(),
    })
  ),
  vehicleCompatibility: z.array(
    z.object({
      makeId: z.string(),
      modelId: z.string(),
      yearFrom: z.number(),
      yearTo: z.number(),
    })
  ),
});

export type ProductInput = z.infer<typeof productSchema>;

// ── Categories ──

export const categorySchema = z.object({
  name: z.string().min(1, "שם הקטגוריה חובה"),
  slug: slugField,
  description: z.string().default(""),
  imagePath: z.string().default(""),
  sortOrder: nonNegativeInt,
  isVisible: z.boolean(),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
});

export type CategoryInput = z.infer<typeof categorySchema>;

// ── Testimonials ──

export const testimonialSchema = z.object({
  name: z.string().min(1, "שם חובה"),
  vehicleMake: z.string().default(""),
  vehicleModel: z.string().default(""),
  vehicleYear: z.number().int().min(1900).max(2100),
  service: z.string().default(""),
  rating: z.number().int().min(1, "דירוג מינימלי 1").max(5, "דירוג מקסימלי 5"),
  text: z.string().min(1, "טקסט ההמלצה חובה"),
  isApproved: z.boolean(),
  sortOrder: nonNegativeInt,
  avatarPath: z.string().default(""),
  vehicleImagePath: z.string().default(""),
});

export type TestimonialInput = z.infer<typeof testimonialSchema>;

// ── FAQs ──

export const faqSchema = z.object({
  question: z.string().min(1, "שאלה חובה"),
  answer: z.string().min(1, "תשובה חובה"),
  sortOrder: nonNegativeInt,
  isVisible: z.boolean(),
});

export type FaqInput = z.infer<typeof faqSchema>;

// ── Gallery Items ──

export const SERVICE_TYPES = [
  "general",
  "ppf",
  "tinting",
  "ceramic",
  "wrapping",
  "accessories",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const galleryItemSchema = z
  .object({
    type: z.enum(["single", "before_after"]),
    title: z.string().default(""),
    description: z.string().default(""),
    imagePath: z.string().default(""),
    beforeImagePath: z.string().default(""),
    afterImagePath: z.string().default(""),
    beforeLabel: z.string().default("לפני"),
    afterLabel: z.string().default("אחרי"),
    sortOrder: nonNegativeInt,
    isVisible: z.boolean(),
    serviceType: z.enum(SERVICE_TYPES).default("general"),
    isFeatured: z.boolean().default(false),
    isPinned: z.boolean().default(false),
    vehicleInfo: z.string().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.type === "single" && !data.imagePath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "תמונה חובה לפריט רגיל",
        path: ["imagePath"],
      });
    }
    if (data.type === "before_after") {
      if (!data.beforeImagePath) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'תמונת "לפני" חובה',
          path: ["beforeImagePath"],
        });
      }
      if (!data.afterImagePath) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'תמונת "אחרי" חובה',
          path: ["afterImagePath"],
        });
      }
    }
  });

export type GalleryItemInput = z.infer<typeof galleryItemSchema>;

// ── Nav Links ──

export const navLinkSchema = z.object({
  groupKey: z.enum(["header", "info", "legal"]),
  label: z.string().min(1, "תווית חובה"),
  href: z.string().min(1, "כתובת URL חובה"),
  isExternal: z.boolean(),
  target: z.string().default("_self"),
  sortOrder: nonNegativeInt,
  isVisible: z.boolean(),
});

export type NavLinkInput = z.infer<typeof navLinkSchema>;

// ── Static Pages ──

/** New typed section: { id, type, content } */
const typedSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "text", "hero", "image", "cta", "faq",
    "testimonials", "gallery", "two_columns",
  ]),
  content: z.record(z.string(), z.unknown()).default({}),
});

export type TypedSectionInput = z.infer<typeof typedSectionSchema>;

export const staticPageSchema = z.object({
  title: z.string().min(1, "כותרת חובה"),
  slug: slugField,
  subtitle: z.string().default(""),
  seoTitle: z.string().default(""),
  seoDescription: z.string().default(""),
  isPublished: z.boolean(),
  content: z.object({
    sections: z.array(typedSectionSchema).default([]),
  }),
});

export type StaticPageInput = z.infer<typeof staticPageSchema>;

// ── Checkout ──

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "שם חובה (לפחות 2 תווים)"),
  customerPhone: z.string().regex(/^0\d{1,2}-?\d{7}$/, "מספר טלפון לא תקין"),
  customerNotes: z.string().default(""),
  customerEmail: z.string().email("כתובת אימייל לא תקינה").optional().or(z.literal("")),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

// ── Order Status ──

export const orderStatusSchema = z.enum([
  "new",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

// ── Payment Status ──

export const paymentStatusSchema = z.enum([
  "none",
  "pending",
  "authorized",
  "paid",
  "failed",
  "refunded",
  "cancelled",
]);

export type PaymentStatusValue = z.infer<typeof paymentStatusSchema>;

// ── Homepage Section Draft ──

export const homepageDraftSchema = z.record(z.string(), z.unknown()).refine(
  (val) => Object.keys(val).length > 0,
  "תוכן הסקשן לא יכול להיות ריק"
);

// ── Helper: parse and return first error ──

export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return { success: false, error: firstIssue.message };
  }
  return { success: true, data: result.data };
}
