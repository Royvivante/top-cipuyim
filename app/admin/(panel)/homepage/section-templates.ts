// ── Section templates — predefined content for quick section creation ──

export interface SectionTemplate {
  id: string;
  label: string;
  description: string;
  content: Record<string, unknown>;
  variant?: string;
  isCustom?: boolean;
}

export interface CustomSectionTemplate {
  id: string;
  section_type: string;
  label: string;
  content: Record<string, unknown>;
  variant: string | null;
}

export interface AdminSectionForAnalysis {
  sectionType: string;
  content: Record<string, unknown>;
  is_published: boolean;
  is_visible: boolean;
  sort_order: number;
}

export type SuggestionType = "missing" | "position" | "content" | "status";

export interface SmartSuggestion {
  id: string;
  type: SuggestionType;
  sectionType: string;
  message: string;
  priority: number;
}

export const SECTION_TEMPLATES: Record<string, SectionTemplate[]> = {
  hero: [
    {
      id: "hero_centered",
      label: "ממורכז",
      description: "כותרת וכפתורים במרכז, מעל תמונת רקע",
      variant: "centered",
      content: {
        headline: "הגנה מקצועית לרכב שלך",
        subheadline: "ציפוי PPF, חלונות כהים והגנה מלאה — הכל במקום אחד",
        compatibility: "מתאים לכל סוגי הרכבים",
        ctaPrimary: { label: "לכל השירותים", href: "/products" },
        ctaSecondary: { label: "דברו איתנו" },
        image: { path: "", alt: "הגנה לרכב" },
      },
    },
    {
      id: "hero_split",
      label: "מחולק",
      description: "טקסט בצד אחד ותמונה בצד השני",
      variant: "split",
      content: {
        headline: "שדרגו את הרכב שלכם",
        subheadline: "ציפויים, הגנות וטיפולים מקצועיים ברמה הגבוהה ביותר",
        compatibility: "",
        ctaPrimary: { label: "הזמינו עכשיו", href: "/products" },
        ctaSecondary: { label: "למידע נוסף" },
        image: { path: "", alt: "שדרוג רכב" },
      },
    },
    {
      id: "hero_image",
      label: "דגש על תמונה",
      description: "תמונת רקע גדולה עם טקסט קומפקטי",
      variant: "default",
      content: {
        headline: "TOP ציפויים",
        subheadline: "מומחים בהגנה וציפוי רכבים מ-2012",
        compatibility: "",
        ctaPrimary: { label: "צרו קשר", href: "#contact" },
        ctaSecondary: { label: "" },
        image: { path: "", alt: "TOP ציפויים" },
      },
    },
  ],

  categories: [
    {
      id: "categories_grid",
      label: "רשת שירותים",
      description: "הצגת קטגוריות ברשת מסודרת",
      variant: "grid",
      content: {
        heading: "השירותים שלנו",
        subheading: "פתרונות הגנה ושדרוג לכל סוגי הרכבים",
        badges: {},
      },
    },
    {
      id: "categories_carousel",
      label: "קרוסלת שירותים",
      description: "הצגת קטגוריות בגלילה אופקית",
      variant: "carousel",
      content: {
        heading: "מה אנחנו מציעים?",
        subheading: "גללו כדי לגלות את כל השירותים שלנו",
        badges: {},
      },
    },
  ],

  featured_products: [
    {
      id: "featured_bestsellers",
      label: "נמכרים ביותר",
      description: "הצגת המוצרים הפופולריים ביותר",
      variant: "grid",
      content: {
        heading: "המוצרים הנמכרים ביותר",
        subheading: "נבחרו על ידי אלפי לקוחות בדיוק כמוך",
        ctaAll: "לכל המוצרים",
      },
    },
    {
      id: "featured_new",
      label: "חדשים בחנות",
      description: "הצגת מוצרים חדשים שהגיעו לאחרונה",
      variant: "carousel",
      content: {
        heading: "חדש בחנות",
        subheading: "המוצרים החמים ביותר שהגיעו השבוע",
        ctaAll: "גלו את כל החדשים",
      },
    },
  ],

  testimonials: [
    {
      id: "testimonials_cards",
      label: "כרטיסי ביקורות",
      description: "ביקורות לקוחות בכרטיסים מסודרים",
      variant: "cards",
      content: {
        heading: "לקוחות שכבר שדרגו — ולא חזרו אחורה",
        subheading: "דירוג ממוצע של 4.9 כוכבים מתוך 5,000+ לקוחות",
      },
    },
    {
      id: "testimonials_carousel",
      label: "קרוסלת ביקורות",
      description: "ביקורות שמתחלפות בגלילה אוטומטית",
      variant: "carousel",
      content: {
        heading: "מה הלקוחות שלנו אומרים?",
        subheading: "אלפי לקוחות מרוצים ברחבי הארץ",
      },
    },
    {
      id: "testimonials_quote",
      label: "ציטוט מרכזי",
      description: "ציטוט גדול ובולט של לקוח אחד בכל פעם",
      variant: "large-quote",
      content: {
        heading: "הלקוחות מדברים",
        subheading: "ביקורות אמיתיות מלקוחות אמיתיים",
      },
    },
  ],

  faq: [
    {
      id: "faq_simple",
      label: "שאלות בסיסי",
      description: "רשימת שאלות ותשובות פשוטה",
      content: {
        heading: "שאלות נפוצות",
        subheading: "לא מצאתם תשובה? דברו איתנו ונשמח לעזור",
        microCta: { text: "", buttonLabel: "" },
      },
    },
    {
      id: "faq_with_cta",
      label: "שאלות + כפתור יצירת קשר",
      description: "שאלות נפוצות עם כפתור וואטסאפ בתחתית",
      content: {
        heading: "שאלות נפוצות",
        subheading: "תשובות לשאלות שאנחנו מקבלים הכי הרבה",
        microCta: {
          text: "עדיין יש שאלות? נשמח לעזור",
          buttonLabel: "שלחו הודעה בוואטסאפ",
        },
      },
    },
  ],

  why_us: [
    {
      id: "whyus_stats",
      label: "מספרים ועובדות",
      description: "יתרונות עם סטטיסטיקות בולטות",
      variant: "grid",
      content: {
        heading: "למה TOP ציפויים?",
        subheading: "אלפי לקוחות מרכז הארץ כבר סומכים עלינו",
        items: [
          { iconName: "Award", stat: "12+", title: "שנות ניסיון", description: "מעל עשור של מקצועיות בשטח" },
          { iconName: "Users", stat: "5,000+", title: "לקוחות מרוצים", description: "הצטרפו לקהילה הגדולה שלנו" },
          { iconName: "Shield", stat: "100%", title: "אחריות מלאה", description: "אחריות על כל עבודה שאנחנו מבצעים" },
          { iconName: "Star", stat: "4.9", title: "דירוג ממוצע", description: "מתוך אלפי ביקורות של לקוחות" },
        ],
      },
    },
    {
      id: "whyus_features",
      label: "רשימת יתרונות",
      description: "יתרונות ברשימה ברורה ופשוטה",
      variant: "list",
      content: {
        heading: "למה לבחור בנו?",
        subheading: "הסיבות שלקוחות חוזרים אלינו שוב ושוב",
        items: [
          { iconName: "Crosshair", stat: "", title: "דיוק מקסימלי", description: "עבודה מדויקת עם חומרים מהשורה הראשונה" },
          { iconName: "Clock", stat: "", title: "עמידה בזמנים", description: "מסירה בזמן שנקבע, בלי הפתעות" },
          { iconName: "Heart", stat: "", title: "שירות אישי", description: "ליווי צמוד מהרגע הראשון ועד המסירה" },
        ],
      },
    },
  ],

  bottom_cta: [
    {
      id: "cta_minimal",
      label: "מינימלי",
      description: "קריאה לפעולה נקייה ופשוטה",
      variant: "default",
      content: {
        heading: "רוצים לשמוע עוד?",
        subtext: "נשמח לענות על כל שאלה. צרו קשר בכל דרך שנוחה לכם.",
        primaryCta: "שלחו הודעה בוואטסאפ",
        secondaryCta: "או התקשרו",
      },
    },
    {
      id: "cta_bold",
      label: "בולט",
      description: "קריאה לפעולה חזקה ומניעה לפעולה",
      variant: "split",
      content: {
        heading: "לא בטוחים מה מתאים לרכב שלכם?",
        subtext: "שלחו הודעה עכשיו — ונחזור אליכם תוך דקות. ללא התחייבות.",
        primaryCta: "שלחו הודעה בוואטסאפ",
        secondaryCta: "או התקשרו",
      },
    },
  ],

  vehicle_selector: [
    {
      id: "vehicle_default",
      label: "בורר רכבים",
      description: "חיפוש מוצרים לפי יצרן, דגם ושנה",
      content: {
        heading: "מצא מוצרים לרכב שלך",
        subheading: "בחר יצרן, דגם ושנה — ונמצא את המוצרים שמתאימים בדיוק",
        cta: "הצג מוצרים שמתאימים לרכב שלך",
        placeholders: { make: "יצרן", model: "דגם", year: "שנה" },
      },
    },
  ],

  before_after: [
    {
      id: "before_after_default",
      label: "לפני ואחרי",
      description: "הצגת תוצאות העבודה עם תמונות השוואה",
      content: {
        heading: "ראו את התוצאות",
        subheading: "השוואה ויזואלית של העבודה שלנו",
        cta: "רוצים תוצאה כזו? דברו איתנו",
        pairs: [],
      },
    },
  ],
};

// ── Merge built-in templates with custom DB templates ──

export function getMergedTemplates(
  builtIn: Record<string, SectionTemplate[]>,
  custom: CustomSectionTemplate[]
): Record<string, SectionTemplate[]> {
  const merged: Record<string, SectionTemplate[]> = {};

  // Copy built-in templates
  for (const [type, templates] of Object.entries(builtIn)) {
    merged[type] = [...templates];
  }

  // Append custom templates to their section type group
  for (const ct of custom) {
    const template: SectionTemplate = {
      id: ct.id,
      label: ct.label,
      description: "תבנית מותאמת אישית",
      content: ct.content,
      variant: ct.variant ?? undefined,
      isCustom: true,
    };

    if (!merged[ct.section_type]) {
      merged[ct.section_type] = [];
    }
    merged[ct.section_type].push(template);
  }

  return merged;
}

// ── Smart suggestions — content-aware analysis ──

const IMPORTANT_MISSING: {
  type: string;
  message: string;
  priority: number;
}[] = [
  {
    type: "bottom_cta",
    message: "מומלץ להוסיף קריאה לפעולה — כך מבקרים יוצרים קשר בקלות",
    priority: 1,
  },
  {
    type: "testimonials",
    message: "מומלץ להוסיף המלצות לקוחות — זה משפר אמון ומגדיל המרות",
    priority: 2,
  },
  {
    type: "faq",
    message: "מומלץ להוסיף שאלות נפוצות — זה חוסך פניות ומשפר SEO",
    priority: 3,
  },
  {
    type: "hero",
    message: "מומלץ להוסיף באנר ראשי — הדבר הראשון שמבקרים רואים",
    priority: 4,
  },
];

export function getSmartSuggestions(
  sections: AdminSectionForAnalysis[]
): SmartSuggestion[] {
  const suggestions: SmartSuggestion[] = [];
  const existingTypes = sections.map((s) => s.sectionType);

  // 1. Missing sections
  for (const imp of IMPORTANT_MISSING) {
    if (!existingTypes.includes(imp.type)) {
      suggestions.push({
        id: `missing_${imp.type}`,
        type: "missing",
        sectionType: imp.type,
        message: imp.message,
        priority: imp.priority,
      });
    }
  }

  // 2. CTA below fold
  const ctaSections = sections.filter((s) => s.sectionType === "bottom_cta");
  if (ctaSections.length > 0) {
    const firstCta = ctaSections.reduce((a, b) =>
      a.sort_order < b.sort_order ? a : b
    );
    if (firstCta.sort_order > 3) {
      suggestions.push({
        id: "position_cta_below_fold",
        type: "position",
        sectionType: "bottom_cta",
        message:
          "ה-CTA נמצא מתחת ל-fold — שקלו להזיז למעלה",
        priority: 5,
      });
    }
  }

  // 3. No social proof early
  const testimonialSections = sections.filter(
    (s) => s.sectionType === "testimonials"
  );
  if (testimonialSections.length > 0) {
    const firstTestimonial = testimonialSections.reduce((a, b) =>
      a.sort_order < b.sort_order ? a : b
    );
    if (firstTestimonial.sort_order > 4) {
      suggestions.push({
        id: "position_testimonials_low",
        type: "position",
        sectionType: "testimonials",
        message:
          "המלצות לקוחות רחוקות מדי למטה — social proof מוקדם משפר המרות",
        priority: 6,
      });
    }
  }

  // 4. Weak CTA text
  for (const s of ctaSections) {
    const primaryCta = (s.content.primaryCta as string) ?? "";
    if (!primaryCta || primaryCta.length < 3) {
      suggestions.push({
        id: `content_weak_cta_${s.sectionType}`,
        type: "content",
        sectionType: "bottom_cta",
        message:
          "טקסט ה-CTA חלש — נסו משהו ספציפי כמו 'קבלו הצעת מחיר בחינם'",
        priority: 7,
      });
      break; // one suggestion is enough
    }
  }

  // 5. Empty hero
  const heroSections = sections.filter((s) => s.sectionType === "hero");
  for (const h of heroSections) {
    const headline = (h.content.headline as string) ?? "";
    if (!headline.trim()) {
      suggestions.push({
        id: "content_empty_hero",
        type: "content",
        sectionType: "hero",
        message: "הבאנר הראשי ריק — הוסיפו כותרת שתתפוס את העין",
        priority: 8,
      });
      break;
    }
  }

  // 6. Unpublished visible sections
  const unpublishedVisible = sections.filter(
    (s) => s.is_visible && !s.is_published
  );
  if (unpublishedVisible.length > 0) {
    suggestions.push({
      id: "status_unpublished_visible",
      type: "status",
      sectionType: "",
      message: `יש ${unpublishedVisible.length} סקשנים גלויים שלא פורסמו — הם לא ייראו באתר`,
      priority: 9,
    });
  }

  return suggestions.sort((a, b) => a.priority - b.priority);
}
