import type { Product } from "@/types/product";
import { categories } from "./categories";

export const products: Product[] = [
  // ═══════════════════════════════════════════
  // CATEGORY: window-tinting (4 products)
  // ═══════════════════════════════════════════
  {
    id: "prod-1",
    name: "ערכת חלונות כהים קרמיים — VLT 20%",
    slug: "ceramic-window-tint-vlt20",
    shortDescription:
      "ציפוי קרמי פרימיום ברמת כהות 20%, חסימת UV של 99% ודחיית חום של 60%.",
    fullDescription:
      "ערכת חלונות כהים קרמיים ברמת VLT 20% — הפתרון האידיאלי לנהגים שמחפשים איזון מושלם בין פרטיות, הגנה מהשמש ומראה חדשני. הציפוי הקרמי מבוסס על טכנולוגיית ננו מתקדמת, חוסם 99% מקרינת UV מזיקה ודוחה עד 60% מחום השמש. מתאים להתקנה על כל חלונות הרכב הצדדיים והאחוריים. כולל אחריות ל-5 שנים ותעודת התקנה.",
    price: 1200,
    stock: 24,
    categorySlug: "window-tinting",
    images: [
      { src: "/images/products/ceramic-tint-20-1.jpg", alt: "חלונות כהים קרמיים VLT 20% מותקנים על רכב שחור" },
      { src: "/images/products/ceramic-tint-20-2.jpg", alt: "תקריב ציפוי קרמי על חלון צד" },
      { src: "/images/products/ceramic-tint-20-3.jpg", alt: "השוואת בהירות לפני ואחרי התקנה" },
    ],
    brand: "SunTek",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "WT-CER-20",
    tags: ["ceramic", "uv-protection", "heat-rejection", "premium"],
    isBestSeller: true,
    isNew: false,
    rating: 4.9,
    reviewCount: 87,
    purchasesThisMonth: 34,
  },
  {
    id: "prod-2",
    name: "ציפוי חלונות כהים רגיל — VLT 35%",
    slug: "standard-window-tint-vlt35",
    shortDescription:
      "ציפוי חלונות כהים סטנדרטי ברמת כהות 35%, חסימת UV של 95%.",
    fullDescription:
      "ציפוי חלונות כהים סטנדרטי ברמת VLT 35% — פתרון חסכוני ואיכותי להגנה מפני השמש ולשיפור המראה של הרכב. חוסם 95% מקרינת UV, מפחית סנוור ומשפר פרטיות. מתאים לנהגים שמעדיפים כהות עדינה יותר. ההתקנה כוללת כל חלונות הרכב הצדדיים והאחוריים. אחריות לשנתיים.",
    price: 750,
    stock: 42,
    categorySlug: "window-tinting",
    images: [
      { src: "/images/products/standard-tint-35-1.jpg", alt: "חלונות כהים רגילים VLT 35% על רכב לבן" },
      { src: "/images/products/standard-tint-35-2.jpg", alt: "תצוגת בהירות VLT 35% מבפנים" },
    ],
    brand: "SunTek",
    vehicleCompatibility: [
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
      { make: "Toyota", model: "Yaris", yearFrom: 2020, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "WT-STD-35",
    tags: ["standard", "uv-protection", "budget-friendly"],
    isBestSeller: false,
    isNew: false,
    rating: 4.5,
    reviewCount: 63,
    purchasesThisMonth: 21,
  },
  {
    id: "prod-3",
    name: "ציפוי חלונות כהים לשמשה קדמית — VLT 70%",
    slug: "windshield-tint-vlt70",
    shortDescription:
      "ציפוי קרמי שקוף לשמשה קדמית, דחיית חום של 50% ללא שינוי נראות.",
    fullDescription:
      "ציפוי חלונות כהים שקוף לשמשה הקדמית ברמת VLT 70% — מיועד להגנה מפני חום וסנוור מבלי לפגוע בנראות. הציפוי הקרמי דוחה עד 50% מחום השמש, חוסם 99% UV ומפחית עומס על מערכת המיזוג. עומד בדרישות החוק הישראלי לשמשה קדמית. מומלץ בשילוב עם ציפוי חלונות צדדיים.",
    price: 450,
    salePrice: 380,
    stock: 15,
    categorySlug: "window-tinting",
    images: [
      { src: "/images/products/windshield-tint-1.jpg", alt: "ציפוי שקוף לשמשה קדמית" },
      { src: "/images/products/windshield-tint-2.jpg", alt: "מדידת VLT בשמשה קדמית" },
    ],
    brand: "SunTek",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "WT-WS-70",
    tags: ["windshield", "ceramic", "legal", "heat-rejection"],
    isBestSeller: false,
    isNew: true,
    rating: 4.7,
    reviewCount: 28,
    purchasesThisMonth: 12,
  },
  {
    id: "prod-4",
    name: "ציפוי חלונות כהים כהה במיוחד — VLT 5%",
    slug: "limo-tint-vlt5",
    shortDescription:
      "ציפוי כהה במיוחד ברמת VLT 5% — פרטיות מקסימלית לחלונות אחוריים.",
    fullDescription:
      "ציפוי חלונות כהים ברמת VLT 5% (לימו טינט) — מעניק פרטיות מקסימלית ומראה אגרסיבי ויוקרתי. מיועד לחלונות האחוריים והצדדיים האחוריים בלבד. הציפוי מבוסס פחמן, עמיד בפני דהייה ובועות. חסימת UV של 99%. אידיאלי לרכבי שטח, טנדרים ו-SUV. אחריות ל-3 שנים.",
    price: 900,
    stock: 18,
    categorySlug: "window-tinting",
    images: [
      { src: "/images/products/limo-tint-1.jpg", alt: "ציפוי לימו טינט VLT 5% על טנדר שחור" },
      { src: "/images/products/limo-tint-2.jpg", alt: "השוואת כהות — VLT 5% מול VLT 20%" },
    ],
    brand: "SunTek",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "WT-LMO-05",
    tags: ["limo", "privacy", "carbon", "dark"],
    isBestSeller: false,
    isNew: false,
    rating: 4.6,
    reviewCount: 41,
    purchasesThisMonth: 9,
  },

  // ═══════════════════════════════════════════
  // CATEGORY: ppf (3 products)
  // ═══════════════════════════════════════════
  {
    id: "prod-5",
    name: "ציפוי PPF מלא לחזית הרכב",
    slug: "ppf-full-front",
    shortDescription:
      "ציפוי הגנה שקוף PPF לכל חזית הרכב — מכסה, פגוש, פנסים ומראות.",
    fullDescription:
      "חבילת PPF מלאה לחזית הרכב הכוללת מכסה מנוע, פגוש קדמי, פנסים קדמיים, מראות צד וקצוות כנפיים. הציפוי השקוף מגן על הצבע מפני שריטות, שבבי אבנים, חרקים וקרינת UV. בעל יכולת ריפוי עצמי (Self-Healing) בחשיפה לחום. עובי 8mil, אחריות יצרן ל-10 שנים.",
    price: 5500,
    salePrice: 4800,
    stock: 6,
    categorySlug: "ppf",
    images: [
      { src: "/images/products/ppf-full-front-1.jpg", alt: "ציפוי PPF מלא על חזית רכב לבן" },
      { src: "/images/products/ppf-full-front-2.jpg", alt: "תהליך התקנת PPF על מכסה מנוע" },
      { src: "/images/products/ppf-full-front-3.jpg", alt: "תקריב — ציפוי PPF על פנס קדמי" },
    ],
    brand: "XPEL",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "3-5",
    sku: "PPF-FULL-F",
    tags: ["ppf", "self-healing", "full-front", "premium", "xpel"],
    isBestSeller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 52,
    purchasesThisMonth: 11,
  },
  {
    id: "prod-6",
    name: "ציפוי PPF לפנסים קדמיים ואחוריים",
    slug: "ppf-headlights-taillights",
    shortDescription:
      "ציפוי הגנה שקוף לפנסים — מגן מפני הצהבה, שריטות ואבנים.",
    fullDescription:
      "ערכת PPF ייעודית לפנסים קדמיים ואחוריים. מגנה על הפנסים מפני הצהבה, שריטות שטחיות ושבבי אבנים. הציפוי שקוף לחלוטין ולא משפיע על עוצמת האור או על מראה הרכב. חיתוך מדויק לפי דגם הרכב. אחריות ל-5 שנים.",
    price: 800,
    stock: 30,
    categorySlug: "ppf",
    images: [
      { src: "/images/products/ppf-headlights-1.jpg", alt: "ציפוי PPF על פנס קדמי" },
      { src: "/images/products/ppf-headlights-2.jpg", alt: "לפני ואחרי — PPF על פנס אחורי" },
    ],
    brand: "XPEL",
    vehicleCompatibility: [
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
      { make: "Toyota", model: "RAV4", yearFrom: 2019, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "PPF-HL-TL",
    tags: ["ppf", "headlights", "taillights", "protection"],
    isBestSeller: false,
    isNew: false,
    rating: 4.6,
    reviewCount: 37,
    purchasesThisMonth: 15,
  },
  {
    id: "prod-7",
    name: "ציפוי PPF לידיות דלתות ומשקעי ציפורניים",
    slug: "ppf-door-handles-cups",
    shortDescription:
      "ערכת PPF קטנה לאזורי חיכוך — ידיות ומשקעים, מונע שריטות יומיומיות.",
    fullDescription:
      "ערכת PPF ייעודית לאזורים הכי חשופים לשריטות — ידיות דלתות ומשקעי ציפורניים (Door Cups). מונעת שריטות יומיומיות מטבעות, ציפורניים ומפתחות. חיתוך ממוחשב מדויק לפי דגם הרכב. התקנה מהירה (15 דקות). אחריות ל-3 שנים.",
    price: 350,
    stock: 50,
    categorySlug: "ppf",
    images: [
      { src: "/images/products/ppf-door-cups-1.jpg", alt: "ציפוי PPF על ידית דלת" },
      { src: "/images/products/ppf-door-cups-2.jpg", alt: "ערכת PPF למשקעי ציפורניים חתוכה מראש" },
    ],
    brand: "XPEL",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "PPF-DH-DC",
    tags: ["ppf", "door-handles", "door-cups", "scratch-prevention"],
    isBestSeller: false,
    isNew: true,
    rating: 4.4,
    reviewCount: 19,
    purchasesThisMonth: 22,
  },

  // ═══════════════════════════════════════════
  // CATEGORY: ceramic-coating (3 products)
  // ═══════════════════════════════════════════
  {
    id: "prod-8",
    name: "ציפוי קרמי Ceramic Pro 9H",
    slug: "ceramic-pro-9h",
    shortDescription:
      "ציפוי ננו קרמי 9H — קשיחות מקסימלית, ברק מראה ועמידות של עד 5 שנים.",
    fullDescription:
      "ציפוי קרמי Ceramic Pro 9H — הציפוי הקרמי המתקדם ביותר בשוק. שכבת ננו קרמית בקשיחות 9H שיוצרת מעטפת הגנה עמידה על צבע הרכב. דוחה מים (אפקט הידרופובי), לכלוך, שרף עצים וצואת ציפורים. מעניק ברק מראה עמוק ועמידות של עד 5 שנים. כולל הכנה מלאה של המשטח — שטיפה, פוליש ו-Clay Bar.",
    price: 3200,
    stock: 10,
    categorySlug: "ceramic-coating",
    images: [
      { src: "/images/products/ceramic-9h-1.jpg", alt: "ציפוי קרמי 9H — ברק מראה על רכב כהה" },
      { src: "/images/products/ceramic-9h-2.jpg", alt: "אפקט הידרופובי — טיפות מים על משטח מצופה" },
      { src: "/images/products/ceramic-9h-3.jpg", alt: "תהליך יישום ציפוי קרמי" },
    ],
    brand: "Ceramic Pro",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Santa Fe", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "3-5",
    sku: "CC-PRO-9H",
    tags: ["ceramic", "9h", "hydrophobic", "premium", "long-lasting"],
    isBestSeller: true,
    isNew: false,
    rating: 4.9,
    reviewCount: 64,
    purchasesThisMonth: 8,
  },
  {
    id: "prod-9",
    name: "ציפוי קרמי לג׳אנטים וחישוקים",
    slug: "ceramic-coating-wheels",
    shortDescription:
      "ציפוי קרמי ייעודי לגלגלים — דוחה אבק בלמים, לכלוך ומקל על ניקוי.",
    fullDescription:
      "ציפוי קרמי ייעודי לג׳אנטים וחישוקים. יוצר שכבת הגנה הידרופובית שדוחה אבק בלמים, לכלוך דרך ומלח. מפחית משמעותית את תדירות הניקוי ומשמר את מראה הגלגלים לאורך זמן. עמידות לחום גבוה (עד 300°C). מתאים לכל סוגי הג׳אנטים — אלומיניום, פלדה וכרום.",
    price: 650,
    salePrice: 550,
    stock: 20,
    categorySlug: "ceramic-coating",
    images: [
      { src: "/images/products/ceramic-wheels-1.jpg", alt: "ציפוי קרמי על ג׳אנט אלומיניום" },
      { src: "/images/products/ceramic-wheels-2.jpg", alt: "לפני ואחרי ציפוי קרמי לגלגלים" },
    ],
    brand: "Ceramic Pro",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "CC-WHEELS",
    tags: ["ceramic", "wheels", "rims", "heat-resistant"],
    isBestSeller: false,
    isNew: false,
    rating: 4.5,
    reviewCount: 31,
    purchasesThisMonth: 7,
  },
  {
    id: "prod-10",
    name: "ציפוי קרמי לריפודי עור",
    slug: "ceramic-coating-leather",
    shortDescription:
      "ציפוי קרמי לריפוד עור פנימי — מגן מפני כתמים, שחיקה וקרינת UV.",
    fullDescription:
      "ציפוי קרמי ייעודי לריפודי עור ברכב. מעניק שכבת הגנה בלתי נראית שמונעת ספיגת נוזלים, כתמים ושחיקה יומיומית. שומר על מרקם העור הרך ומגן מפני סדיקה הנגרמת מקרינת UV וחום. מתאים לעור אמיתי וסינתטי. אחריות לשנתיים.",
    price: 800,
    stock: 14,
    categorySlug: "ceramic-coating",
    images: [
      { src: "/images/products/ceramic-leather-1.jpg", alt: "ציפוי קרמי על ריפוד עור שחור" },
      { src: "/images/products/ceramic-leather-2.jpg", alt: "יישום ציפוי קרמי על מושב עור" },
    ],
    brand: "Ceramic Pro",
    vehicleCompatibility: [
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Santa Fe", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sorento", yearFrom: 2020, yearTo: 2026 },
      { make: "Ford", model: "Everest", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "1-2",
    sku: "CC-LEATHER",
    tags: ["ceramic", "leather", "interior", "uv-protection"],
    isBestSeller: false,
    isNew: true,
    rating: 4.3,
    reviewCount: 14,
    purchasesThisMonth: 5,
  },

  // ═══════════════════════════════════════════
  // CATEGORY: accessories (8 products)
  // ═══════════════════════════════════════════
  {
    id: "prod-11",
    name: "מדרכות צד פרימיום — Toyota Hilux",
    slug: "premium-side-steps-hilux",
    shortDescription:
      "מדרכות צד נירוסטה עם משטח אנטי-סליפ לטויוטה הילקס, עיצוב ספורטיבי ועמידות מוגברת.",
    fullDescription:
      "מדרכות צד (סיידסטפס) פרימיום מנירוסטה 304 עם משטח אנטי-סליפ. מעניקות מראה ספורטיבי ואגרסיבי ומקלות על כניסה ויציאה מהרכב. עומדות בתקן עומס של 200 ק״ג. כוללות ערכת התקנה מלאה ובורגים ייעודיים. חיתוך מדויק ל-Toyota Hilux דורות 2016-2026.",
    price: 2800,
    salePrice: 2400,
    stock: 4,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/side-steps-hilux-1.jpg", alt: "מדרכות צד נירוסטה על Toyota Hilux לבן" },
      { src: "/images/products/side-steps-hilux-2.jpg", alt: "תקריב משטח אנטי-סליפ" },
      { src: "/images/products/side-steps-hilux-3.jpg", alt: "מבט תחתון — התקנת מדרכות צד" },
    ],
    brand: "TOP Accessories",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "5-7",
    sku: "ACC-SS-HIL",
    tags: ["side-steps", "stainless-steel", "hilux", "off-road"],
    isBestSeller: false,
    isNew: false,
    rating: 4.7,
    reviewCount: 29,
    purchasesThisMonth: 3,
  },
  {
    id: "prod-12",
    name: "גגון אלומיניום לטנדר — Roll Bar",
    slug: "aluminum-roll-bar",
    shortDescription:
      "גגון ספורט מאלומיניום חישול עם בסיס לתאורת LED, התקנה בולטית ללא קידוח.",
    fullDescription:
      "גגון ספורט (Roll Bar) מאלומיניום חישול T6 — קל, חזק ועמיד בפני חלודה. כולל בסיס מוכן לתאורת LED ותושבות לאנטנה. התקנה בולטית ישירה על ארגז הטנדר ללא קידוח. מעניק מראה אגרסיבי ומקצועי. מתאים לרוב דגמי הטנדרים הפופולריים.",
    price: 3500,
    stock: 7,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/roll-bar-1.jpg", alt: "גגון אלומיניום Roll Bar על טנדר כסוף" },
      { src: "/images/products/roll-bar-2.jpg", alt: "תקריב — בסיס LED על גגון" },
    ],
    brand: "TOP Accessories",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "5-7",
    sku: "ACC-RB-UNI",
    tags: ["roll-bar", "aluminum", "led-ready", "off-road"],
    isBestSeller: false,
    isNew: false,
    rating: 4.5,
    reviewCount: 18,
    purchasesThisMonth: 2,
  },
  {
    id: "prod-13",
    name: "שטיחוני גומי תלת-ממדיים — תפור למידה",
    slug: "3d-rubber-floor-mats",
    shortDescription:
      "שטיחוני גומי 3D בחיתוך מדויק לדגם הרכב — הגנה מלאה מפני לכלוך ומים.",
    fullDescription:
      "שטיחוני גומי תלת-ממדיים בחיתוך ממוחשב מדויק לדגם הרכב. מכסים את כל רצפת תא הנהג והנוסעים עם שוליים מוגבהים שמונעים זליגת מים ולכלוך. עשויים מגומי TPE איכותי, ללא ריח, עמידים בחום ובקור. ניתנים להסרה ושטיפה בקלות. ערכה כוללת שטיחונים לשורה קדמית ואחורית.",
    price: 450,
    stock: 35,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/floor-mats-1.jpg", alt: "שטיחוני גומי 3D מותקנים ברכב" },
      { src: "/images/products/floor-mats-2.jpg", alt: "שוליים מוגבהים — מניעת זליגת מים" },
    ],
    brand: "WeatherTech",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: false,
    deliveryDays: "3-5",
    sku: "ACC-FM-3D",
    tags: ["floor-mats", "rubber", "3d", "weatherproof", "custom-fit"],
    isBestSeller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 92,
    purchasesThisMonth: 28,
  },
  {
    id: "prod-14",
    name: "מדרכות צד פרימיום — Ford Ranger",
    slug: "premium-side-steps-ranger",
    shortDescription:
      "מדרכות צד נירוסטה עם משטח אנטי-סליפ לפורד ריינג׳ר, עיצוב ספורטיבי ועמידות מוגברת.",
    fullDescription:
      "מדרכות צד (סיידסטפס) פרימיום מנירוסטה 304 עם משטח גומי אנטי-סליפ, מותאמות במדויק ל-Ford Ranger דורות 2016-2026. עיצוב ספורטיבי שמשדרג את מראה הרכב ומקל על כניסה ויציאה. עומדות בתקן עומס של 200 ק״ג לכל צד. כוללות ערכת התקנה מלאה עם בורגים ותושבות ייעודיות. גימור מבריק עם אחריות לשנתיים כנגד חלודה.",
    price: 2800,
    salePrice: 2500,
    stock: 6,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/side-steps-ranger-1.jpg", alt: "מדרכות צד נירוסטה על Ford Ranger שחור" },
      { src: "/images/products/side-steps-ranger-2.jpg", alt: "מבט קרוב על משטח אנטי-סליפ של מדרכות צד" },
    ],
    brand: "TOP Accessories",
    vehicleCompatibility: [
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "5-7",
    sku: "ACC-SS-RNG",
    tags: ["side-steps", "stainless-steel", "ranger", "off-road"],
    isBestSeller: false,
    isNew: false,
    rating: 4.6,
    reviewCount: 22,
    purchasesThisMonth: 4,
  },
  {
    id: "prod-15",
    name: "ציפוי פנסים קדמיים — גוון עשן",
    slug: "headlight-tint-smoked",
    shortDescription:
      "ציפוי עשן לפנסים קדמיים — מראה ספורטיבי עם הגנה מפני שריטות והצהבה.",
    fullDescription:
      "ציפוי פנסים קדמיים בגוון עשן (Smoked) — מעניק לרכב מראה ספורטיבי ואגרסיבי. הפילם האיכותי מבית LaminX מגן על הפנסים מפני שריטות שטחיות, הצהבה ופגיעות קלות מאבנים. לא פוגע בעוצמת התאורה בצורה משמעותית. חיתוך ממוחשב מדויק לפי דגם הרכב. התקנה מקצועית תוך 30 דקות. אחריות לשנתיים.",
    price: 550,
    stock: 25,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/headlight-smoked-1.jpg", alt: "פנסים קדמיים עם ציפוי עשן על רכב שחור" },
      { src: "/images/products/headlight-smoked-2.jpg", alt: "לפני ואחרי ציפוי פנסים בגוון עשן" },
    ],
    brand: "LaminX",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "2-3",
    sku: "ACC-HL-SMK",
    tags: ["headlights", "smoked", "tint", "sporty"],
    isBestSeller: false,
    isNew: true,
    rating: 4.4,
    reviewCount: 17,
    purchasesThisMonth: 8,
  },
  {
    id: "prod-16",
    name: "ציפוי פנסים אחוריים — גוון עשן",
    slug: "taillight-tint-smoked",
    shortDescription:
      "ציפוי עשן לפנסים אחוריים — מראה אחיד ויוקרתי עם הגנה מפני שריטות ודהייה.",
    fullDescription:
      "ציפוי פנסים אחוריים בגוון עשן — משלים את המראה הספורטיבי של הרכב ומעניק מראה אחיד ויוקרתי. פילם איכותי בעובי מוגבר שמגן על הפנסים מפני שריטות, דהייה מקרינת UV והצהבה. שומר על שקיפות מספקת לתאורת בלימה ואיתות. חיתוך ממוחשב לפי דגם הרכב. מומלץ בשילוב עם ציפוי פנסים קדמיים למראה אחיד.",
    price: 450,
    stock: 28,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/taillight-smoked-1.jpg", alt: "פנסים אחוריים עם ציפוי עשן" },
      { src: "/images/products/taillight-smoked-2.jpg", alt: "תקריב ציפוי עשן על פנס אחורי" },
    ],
    brand: "LaminX",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "2-3",
    sku: "ACC-TL-SMK",
    tags: ["taillights", "smoked", "tint", "sporty"],
    isBestSeller: false,
    isNew: true,
    rating: 4.5,
    reviewCount: 14,
    purchasesThisMonth: 7,
  },
  {
    id: "prod-17",
    name: "מגן קדמי (Bull Bar) לרכבי שטח וטנדרים",
    slug: "bull-bar-4x4",
    shortDescription:
      "מגן קדמי מנירוסטה לרכבי שטח וטנדרים — הגנה מקסימלית על חזית הרכב עם מראה אגרסיבי.",
    fullDescription:
      "מגן קדמי (Bull Bar) מנירוסטה 304 בעיצוב ספורטיבי. מגן על חזית הרכב, פגוש ופנסים מפני מכשולים בשטח. כולל בסיס מוכן לתאורת LED נוספת ופלטת הגנה תחתונה. עומד בתקן עומס מוגבר לשימוש שטח. התקנה בולטית על נקודות חיבור מקוריות. גימור מבריק עמיד בפני חלודה. אחריות לשנתיים.",
    price: 4200,
    stock: 5,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/bull-bar-1.jpg", alt: "מגן קדמי Bull Bar מותקן על טנדר" },
      { src: "/images/products/bull-bar-2.jpg", alt: "תקריב — בסיס LED על מגן קדמי" },
    ],
    brand: "TOP Accessories",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "5-7",
    sku: "ACC-BB-4X4",
    tags: ["bull-bar", "front-guard", "4x4", "off-road", "stainless-steel"],
    isBestSeller: false,
    isNew: false,
    rating: 4.7,
    reviewCount: 15,
    purchasesThisMonth: 3,
  },
  {
    id: "prod-18",
    name: "כיסוי ארגז טנדר — תלת-חלקי מתקפל",
    slug: "tonneau-cover-tri-fold",
    shortDescription:
      "כיסוי ארגז טנדר מתקפל תלת-חלקי מאלומיניום — הגנה מפני גשם, שמש ונעילה מובנית.",
    fullDescription:
      "כיסוי ארגז טנדר מתקפל (Tri-Fold Tonneau Cover) — פתרון פרקטי ואלגנטי להגנה על תכולת הארגז. מתקפל לשלושה חלקים לגישה מלאה או חלקית לארגז. עשוי מאלומיניום מצופה עם שכבת גומי אטימה כפולה. עמיד בפני מים, אבק ושמש. התקנה מהירה עם מנגנון הידוק ללא קידוח. נעילה מובנית לאבטחה. מתאים לרוב דגמי הטנדרים הפופולריים בישראל.",
    price: 3800,
    salePrice: 3200,
    stock: 8,
    categorySlug: "accessories",
    images: [
      { src: "/images/products/tonneau-cover-1.jpg", alt: "כיסוי ארגז טנדר מתקפל סגור" },
      { src: "/images/products/tonneau-cover-2.jpg", alt: "כיסוי ארגז פתוח חלקית — גישה לתכולה" },
      { src: "/images/products/tonneau-cover-3.jpg", alt: "מבט על מנגנון הנעילה" },
    ],
    brand: "TOP Accessories",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Mitsubishi", model: "L200", yearFrom: 2015, yearTo: 2026 },
      { make: "Isuzu", model: "D-Max", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "5-7",
    sku: "ACC-TC-TRI",
    tags: ["tonneau-cover", "truck-bed", "tri-fold", "waterproof", "security"],
    isBestSeller: true,
    isNew: false,
    rating: 4.8,
    reviewCount: 33,
    purchasesThisMonth: 6,
  },

  // ═══════════════════════════════════════════
  // CATEGORY: car-wrapping (2 products)
  // ═══════════════════════════════════════════
  {
    id: "prod-19",
    name: "עיטוף רכב מלא — ויניל מאט שחור",
    slug: "full-wrap-matte-black",
    shortDescription:
      "עיטוף מלא בוויניל מאט שחור פרימיום — שינוי מראה דרמטי עם הגנה על הצבע המקורי.",
    fullDescription:
      "עיטוף רכב מלא בוויניל מאט שחור מבית 3M סדרת 2080. שינוי צבע מלא של הרכב עם מראה מאט אלגנטי ואגרסיבי. הוויניל מגן על הצבע המקורי מפני שריטות, אבנים ושמש ומאפשר חזרה למצב מקורי בכל שלב. עובי 3.5mil, עמידות של 5-7 שנים. כולל עיטוף כל משטחי הרכב החיצוניים.",
    price: 12000,
    salePrice: 10500,
    stock: 3,
    categorySlug: "car-wrapping",
    images: [
      { src: "/images/products/wrap-matte-black-1.jpg", alt: "רכב עטוף מאט שחור — מבט צד" },
      { src: "/images/products/wrap-matte-black-2.jpg", alt: "תקריב מרקם מאט על מכסה מנוע" },
      { src: "/images/products/wrap-matte-black-3.jpg", alt: "תהליך עיטוף רכב מאט שחור" },
    ],
    brand: "3M",
    vehicleCompatibility: [
      { make: "Toyota", model: "Hilux", yearFrom: 2016, yearTo: 2026 },
      { make: "Ford", model: "Ranger", yearFrom: 2016, yearTo: 2026 },
      { make: "Toyota", model: "Land Cruiser", yearFrom: 2016, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "7-10",
    sku: "WRP-MT-BLK",
    tags: ["wrap", "matte-black", "3m", "full-wrap", "premium"],
    isBestSeller: false,
    isNew: false,
    rating: 4.9,
    reviewCount: 23,
    purchasesThisMonth: 2,
  },
  {
    id: "prod-20",
    name: "עיטוף גג בוויניל גלוס שחור",
    slug: "roof-wrap-gloss-black",
    shortDescription:
      "עיטוף גג בוויניל גלוס שחור — מראה ספורטיבי של גג פנורמי ללא גג פנורמי מקורי.",
    fullDescription:
      "עיטוף גג הרכב בוויניל גלוס שחור מבית Avery Dennison. מעניק מראה של גג פנורמי שחור, אפילו לרכבים ללא גג פנורמי מקורי. ההדבקה כוללת את משטח הגג ואת עמודי B ו-C. עמידות של 3-5 שנים, ניתן להסיר ללא פגיעה בצבע. מתאים לרכבים קטנים, SUV וטנדרים.",
    price: 1800,
    stock: 12,
    categorySlug: "car-wrapping",
    images: [
      { src: "/images/products/roof-wrap-1.jpg", alt: "גג רכב עטוף בגלוס שחור" },
      { src: "/images/products/roof-wrap-2.jpg", alt: "לפני ואחרי עיטוף גג" },
    ],
    brand: "Avery Dennison",
    vehicleCompatibility: [
      { make: "Toyota", model: "Corolla", yearFrom: 2018, yearTo: 2026 },
      { make: "Mazda", model: "CX-5", yearFrom: 2017, yearTo: 2026 },
      { make: "Mazda", model: "Mazda3", yearFrom: 2019, yearTo: 2026 },
      { make: "Hyundai", model: "Tucson", yearFrom: 2019, yearTo: 2026 },
      { make: "Kia", model: "Sportage", yearFrom: 2019, yearTo: 2026 },
      { make: "Toyota", model: "C-HR", yearFrom: 2017, yearTo: 2026 },
    ],
    requiresInstallation: true,
    deliveryDays: "2-3",
    sku: "WRP-RF-GLB",
    tags: ["wrap", "roof", "gloss-black", "panoramic-look"],
    isBestSeller: false,
    isNew: true,
    rating: 4.6,
    reviewCount: 16,
    purchasesThisMonth: 6,
  },
];

// ═══════════════════════════════════════════
// Helper functions
// ═══════════════════════════════════════════

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return products.filter((p) => p.categorySlug === categorySlug);
}

export function getBestSellers(): Product[] {
  return products.filter((p) => p.isBestSeller);
}

export function getNewProducts(): Product[] {
  return products.filter((p) => p.isNew);
}

export function getOnSaleProducts(): Product[] {
  return products.filter((p) => p.salePrice !== undefined);
}

export function getProductsForVehicle(
  make: string,
  model: string,
  year: number
): Product[] {
  return products.filter((p) =>
    p.vehicleCompatibility.some(
      (v) =>
        v.make === make &&
        v.model === model &&
        year >= v.yearFrom &&
        year <= v.yearTo
    )
  );
}

/** Same category, excluding the given product */
export function getRelatedProducts(
  product: Product,
  limit: number = 4
): Product[] {
  return products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit);
}

/** Different category, same vehicle compatibility — for "Smart Vehicle Cross-Sell" */
export function getCrossSellProducts(
  product: Product,
  vehicle: { make: string; model: string; year: number } | null,
  limit: number = 4
): Product[] {
  if (!vehicle) return [];

  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.categorySlug !== product.categorySlug &&
        p.vehicleCompatibility.some(
          (v) =>
            v.make === vehicle.make &&
            v.model === vehicle.model &&
            vehicle.year >= v.yearFrom &&
            vehicle.year <= v.yearTo
        )
    )
    .sort((a, b) => b.purchasesThisMonth - a.purchasesThisMonth)
    .slice(0, limit);
}

/** Client-side weighted search across product fields */
export function searchProducts(query: string, limit: number = 10): Product[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const terms = trimmed.toLowerCase().split(/\s+/);

  // Build a slug → Hebrew name lookup for category matching
  const categoryNameMap = new Map(
    categories.map((c) => [c.slug, c.name.toLowerCase()])
  );

  const scored = products.map((product) => {
    let score = 0;
    const name = product.name.toLowerCase();
    const tags = product.tags.join(" ").toLowerCase();
    const brand = (product.brand ?? "").toLowerCase();
    const desc = product.shortDescription.toLowerCase();
    const categoryName = categoryNameMap.get(product.categorySlug) ?? "";

    for (const term of terms) {
      if (name.includes(term)) score += 10;
      if (tags.includes(term)) score += 5;
      if (categoryName.includes(term)) score += 3;
      if (brand.includes(term)) score += 3;
      if (desc.includes(term)) score += 1;
    }

    return { product, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.product);
}
