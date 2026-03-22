import type { Category } from "@/types/category";

export const categories: Category[] = [
  {
    id: "cat-1",
    name: "חלונות כהים",
    slug: "window-tinting",
    description:
      "ציפוי חלונות כהים באיכות פרימיום — הגנה מקרינת UV, פרטיות מוגברת ומראה יוקרתי לרכב שלך.",
    image: "/images/categories/window-tinting.jpg",
    productCount: 4,
  },
  {
    id: "cat-2",
    name: "ציפויי PPF",
    slug: "ppf",
    description:
      "ציפוי הגנה שקוף (Paint Protection Film) שמגן על הצבע מפני שריטות, אבנים וקרינת שמש.",
    image: "/images/categories/ppf.jpg",
    productCount: 3,
  },
  {
    id: "cat-3",
    name: "ציפויי קרמיקה",
    slug: "ceramic-coating",
    description:
      "ציפוי ננו קרמי שיוצר שכבת הגנה עמידה עם ברק מראה ועמידות מפני מים ולכלוך.",
    image: "/images/categories/ceramic-coating.jpg",
    productCount: 3,
  },
  {
    id: "cat-4",
    name: "אביזרים לרכב",
    slug: "accessories",
    description:
      "מדרכות צד, פנסים, שטיחונים, מגני קדמי ואביזרי 4x4 — שדרוג מראה, הגנה ופונקציונליות לכל רכב.",
    image: "/images/categories/accessories.jpg",
    productCount: 8,
  },
  {
    id: "cat-5",
    name: "עיטוף רכב",
    slug: "car-wrapping",
    description:
      "עיטוף רכב בוויניל באיכות פרימיום — שינוי צבע, עיצוב ייחודי והגנה על הצבע המקורי.",
    image: "/images/categories/car-wrapping.jpg",
    productCount: 2,
  },
];
