import { getSupabase } from "./helpers";

/** Same shape as the current siteConfig in lib/site-config.ts */
export interface SiteSettings {
  name: string;
  nameHe: string;
  tagline: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  phone: string;
  phoneRaw: string;
  email: string;
  address: string;
  hours: {
    weekdays: string;
    friday: string;
    saturday: string;
  };
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  shipping: {
    freeThreshold: number;
    estimatedDays: string;
  };
}

const SITE_SETTINGS_ID = "00000000-0000-0000-0000-000000000001";

/** Default values matching the current lib/site-config.ts */
const DEFAULT_SETTINGS: SiteSettings = {
  name: "TOP Cipuyim",
  nameHe: "TOP ציפויים",
  tagline: "חלונות כהים ואביזרים לרכב",
  whatsappNumber: "972501234567",
  whatsappDefaultMessage: "היי, אשמח לשמוע פרטים על השירותים שלכם",
  phone: "050-1234567",
  phoneRaw: "+972501234567",
  email: "info@topcipuyim.co.il",
  address: "רחוב הרכב 1, פתח תקווה",
  hours: {
    weekdays: "08:00-18:00",
    friday: "08:00-13:00",
    saturday: "סגור",
  },
  social: {
    facebook: "https://facebook.com/topcipuyim",
    instagram: "https://instagram.com/topcipuyim",
    tiktok: "https://tiktok.com/@topcipuyim",
    youtube: "https://youtube.com/@topcipuyim",
  },
  shipping: {
    freeThreshold: 300,
    estimatedDays: "3-5",
  },
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", SITE_SETTINGS_ID)
    .single();

  if (error || !data) {
    console.error("getSiteSettings error:", error);
    return DEFAULT_SETTINGS;
  }

  const d = data.data as Record<string, unknown>;

  // Merge DB values over defaults to ensure all keys exist
  const hours = (d.hours as Record<string, string>) ?? {};
  const social = (d.social as Record<string, string>) ?? {};
  const shipping = (d.shipping as Record<string, unknown>) ?? {};

  return {
    name: (d.name as string) ?? DEFAULT_SETTINGS.name,
    nameHe: (d.nameHe as string) ?? DEFAULT_SETTINGS.nameHe,
    tagline: (d.tagline as string) ?? DEFAULT_SETTINGS.tagline,
    whatsappNumber:
      (d.whatsappNumber as string) ?? DEFAULT_SETTINGS.whatsappNumber,
    whatsappDefaultMessage:
      (d.whatsappDefaultMessage as string) ??
      DEFAULT_SETTINGS.whatsappDefaultMessage,
    phone: (d.phone as string) ?? DEFAULT_SETTINGS.phone,
    phoneRaw: (d.phoneRaw as string) ?? DEFAULT_SETTINGS.phoneRaw,
    email: (d.email as string) ?? DEFAULT_SETTINGS.email,
    address: (d.address as string) ?? DEFAULT_SETTINGS.address,
    hours: {
      weekdays: hours.weekdays ?? DEFAULT_SETTINGS.hours.weekdays,
      friday: hours.friday ?? DEFAULT_SETTINGS.hours.friday,
      saturday: hours.saturday ?? DEFAULT_SETTINGS.hours.saturday,
    },
    social: {
      facebook: social.facebook ?? DEFAULT_SETTINGS.social.facebook,
      instagram: social.instagram ?? DEFAULT_SETTINGS.social.instagram,
      tiktok: social.tiktok ?? DEFAULT_SETTINGS.social.tiktok,
      youtube: social.youtube ?? DEFAULT_SETTINGS.social.youtube,
    },
    shipping: {
      freeThreshold:
        (shipping.freeThreshold as number) ??
        DEFAULT_SETTINGS.shipping.freeThreshold,
      estimatedDays:
        (shipping.estimatedDays as string) ??
        DEFAULT_SETTINGS.shipping.estimatedDays,
    },
  };
}
