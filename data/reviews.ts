import type { Review } from "@/types/review";

export const reviews: Review[] = [
  // ── prod-1: ערכת חלונות כהים קרמיים VLT 20% ──
  {
    id: "rev-1",
    productId: "prod-1",
    name: "אלי בן דוד",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2023,
    rating: 5,
    text: "ההבדל מורגש מהשנייה הראשונה שנכנסתי לרכב. החום ירד משמעותית ואני כבר לא מסנוור מהשמש. ההתקנה הייתה מושלמת — אפס בועות.",
    date: "2026-03-15",
  },
  {
    id: "rev-2",
    productId: "prod-1",
    name: "נועה פרידמן",
    vehicleMake: "Mazda",
    vehicleModel: "CX-5",
    vehicleYear: 2022,
    rating: 5,
    text: "חיפשתי ציפוי קרמי כי שמעתי שהוא עדיף על הרגיל. אחרי חצי שנה אני יכולה לאשר — לא דוהה, לא מתקלף, והחום בפנים ירד בצורה מטורפת.",
    date: "2026-02-28",
  },
  {
    id: "rev-3",
    productId: "prod-1",
    name: "דוד מזרחי",
    vehicleMake: "Ford",
    vehicleModel: "Ranger",
    vehicleYear: 2024,
    rating: 4,
    text: "תוצאה מצוינת, מראה יוקרתי ופרטיות טובה. ההתקנה לקחה שעתיים. ירדתי כוכב כי הייתי צריך לחזור ליום אחד כדי לתקן פינה קטנה, אבל תיקנו מיד.",
    date: "2026-01-20",
  },

  // ── prod-5: PPF מלא לחזית ──
  {
    id: "rev-4",
    productId: "prod-5",
    name: "עמית רוזן",
    vehicleMake: "Toyota",
    vehicleModel: "Land Cruiser",
    vehicleYear: 2023,
    rating: 5,
    text: "ה-PPF הציל לי כבר שלוש פעמים את הצבע מאבנים. אתה ממש רואה את הסימנים על הציפוי אבל הצבע מתחת נשאר מושלם. השקעה שמחזירה את עצמה.",
    date: "2026-03-10",
  },
  {
    id: "rev-5",
    productId: "prod-5",
    name: "תמר יעקובי",
    vehicleMake: "Mazda",
    vehicleModel: "CX-5",
    vehicleYear: 2024,
    rating: 5,
    text: "עשיתי PPF מלא כחלק מחבילה עם ציפוי קרמי. הרכב נראה חדש אחרי חצי שנה של נסיעה יומית. ה-Self Healing עובד — שריטות קלות נעלמות בשמש.",
    date: "2026-02-14",
  },
  {
    id: "rev-6",
    productId: "prod-5",
    name: "אורן כהן",
    vehicleMake: "Ford",
    vehicleModel: "Ranger",
    vehicleYear: 2022,
    rating: 4,
    text: "ציפוי איכותי מאוד, הצבע מוגן לגמרי. המחיר גבוה אבל אם אתה שומר על הרכב שלך — זה שווה. המתקינים היו סבלניים והסבירו הכל.",
    date: "2026-01-05",
  },

  // ── prod-8: ציפוי קרמי 9H ──
  {
    id: "rev-7",
    productId: "prod-8",
    name: "מוטי לוי",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2022,
    rating: 5,
    text: "ברק מטורף. הרכב נראה כאילו יצא עכשיו מהסוכנות, גם אחרי שלושה חודשים. גשם, אבק, בוץ — הכל מתגלגל מהרכב. מושלם לטנדר שנוסע בשטח.",
    date: "2026-03-01",
  },
  {
    id: "rev-8",
    productId: "prod-8",
    name: "לירון אשכנזי",
    vehicleMake: "Hyundai",
    vehicleModel: "Santa Fe",
    vehicleYear: 2023,
    rating: 5,
    text: "אחרי הציפוי הקרמי, שטיפת הרכב לוקחת חצי מהזמן. מים פשוט מתגלגלים ממשטח הרכב. ההשקעה הראשונית גבוהה אבל חוסכת בטיפוח לאורך שנים.",
    date: "2026-02-10",
  },

  // ── prod-13: שטיחוני גומי 3D ──
  {
    id: "rev-9",
    productId: "prod-13",
    name: "אריאל דהן",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2024,
    rating: 5,
    text: "שטיחונים מנצחים. מתאימים בול לרכב, השוליים מוגבהים ושום דבר לא זולג לרצפה. אחרי יום בשטח פשוט שולף אותם, שוטף עם צינור — וגמרנו.",
    date: "2026-03-18",
  },
  {
    id: "rev-10",
    productId: "prod-13",
    name: "רותם אביב",
    vehicleMake: "Mazda",
    vehicleModel: "CX-5",
    vehicleYear: 2023,
    rating: 5,
    text: "קניתי בגלל הילדים — תמיד שופכים ומלכלכים. השטיחונים האלה הצילו לי את הריפוד. חומר איכותי, בלי ריח, ובדיוק במידות של הרכב.",
    date: "2026-02-22",
  },
  {
    id: "rev-11",
    productId: "prod-13",
    name: "נתן ברגר",
    vehicleMake: "Kia",
    vehicleModel: "Sportage",
    vehicleYear: 2022,
    rating: 4,
    text: "איכות מעולה ומידות מדויקות. השטיחון של המושב האחורי קצת קשה לבד להתקין אבל ברגע שהוא במקום — מושלם. שווה את המחיר.",
    date: "2026-01-30",
  },

  // ── prod-14: עיטוף מאט שחור ──
  {
    id: "rev-12",
    productId: "prod-14",
    name: "אדם ישראלי",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2023,
    rating: 5,
    text: "עיטפתי את ה-Hilux שלי במאט שחור. אנשים עוצרים ברחוב לשאול מה עשיתי. המראה אגרסיבי ויוקרתי, והצבע המקורי מוגן מתחת. עבודה ברמה הכי גבוהה.",
    date: "2026-03-05",
  },
  {
    id: "rev-13",
    productId: "prod-14",
    name: "ליאור סבג",
    vehicleMake: "Ford",
    vehicleModel: "Ranger",
    vehicleYear: 2024,
    rating: 5,
    text: "עיטוף מלא לרנג׳ר. התהליך לקח שבוע אבל התוצאה שווה כל יום של המתנה. הוויניל איכותי, בלי בועות, והגימור מאט חלק להפליא.",
    date: "2026-02-18",
  },

  // ── prod-11: סידסטפס Hilux ──
  {
    id: "rev-14",
    productId: "prod-11",
    name: "שלמה ביטון",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2022,
    rating: 5,
    text: "מדרכות מעולות. איכות הנירוסטה גבוהה, המשטח באמת אנטי-החלקה, וההתקנה לקחה פחות משעה. עכשיו הרבה יותר נוח להיכנס לטנדר.",
    date: "2026-01-12",
  },
  {
    id: "rev-15",
    productId: "prod-11",
    name: "גיל מאיר",
    vehicleMake: "Toyota",
    vehicleModel: "Hilux",
    vehicleYear: 2024,
    rating: 4,
    text: "מראה ספורטיבי ואיכות התקנה טובה. ירדתי כוכב כי זמן האספקה היה קצת ארוך (שבוע וחצי), אבל המוצר עצמו מעולה.",
    date: "2026-03-08",
  },
];

/** Get all reviews for a specific product */
export function getReviewsByProductId(productId: string): Review[] {
  return reviews.filter((r) => r.productId === productId);
}

/** Get average rating for a product from reviews */
export function getAverageRating(productId: string): number {
  const productReviews = getReviewsByProductId(productId);
  if (productReviews.length === 0) return 0;
  const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
  return Math.round((sum / productReviews.length) * 10) / 10;
}
