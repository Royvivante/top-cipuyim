import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "מדיניות פרטיות | TOP ציפויים",
  description:
    "מדיניות הפרטיות של TOP ציפויים — מידע על איסוף נתונים, שימוש בעוגיות ושירותי צד שלישי.",
};

const SECTIONS = [
  {
    title: "מבוא",
    content: `TOP ציפויים ("אנחנו", "שלנו") מחויבת להגן על פרטיותך. מדיניות פרטיות זו מסבירה כיצד אנו אוספים, משתמשים ומגנים על המידע שלך בעת שימוש באתר שלנו. השימוש באתר מהווה הסכמה לתנאי מדיניות זו.`,
  },
  {
    title: "איסוף מידע",
    content: `אנו אוספים מידע שאתה מספק לנו באופן ישיר בעת ביצוע הזמנה או יצירת קשר, כולל: שם מלא, מספר טלפון, והערות להזמנה. איננו אוספים מידע רגיש כגון פרטי כרטיס אשראי — כל התשלומים מבוצעים דרך ספקי סליקה מאובטחים. בנוסף, אנו אוספים באופן אוטומטי מידע טכני כגון כתובת IP, סוג דפדפן ומערכת הפעלה.`,
  },
  {
    title: "שימוש במידע",
    items: [
      "עיבוד ומעקב אחר הזמנות",
      "תקשורת בנוגע להזמנות ושירותים",
      "שיפור חוויית המשתמש באתר",
      "ניתוח סטטיסטי של תעבורת האתר",
      "עמידה בדרישות חוקיות",
    ],
  },
  {
    title: "עוגיות (Cookies)",
    content: `האתר משתמש בעוגיות לצורך תפעול תקין, שמירת העדפות משתמש ואנליטיקה. עוגיות הן קבצי טקסט קטנים שנשמרים במכשיר שלך. באפשרותך לשלוט בעוגיות דרך הגדרות הדפדפן שלך, אך חסימת עוגיות מסוימות עלולה להשפיע על חוויית הגלישה.`,
  },
  {
    title: "שירותי צד שלישי",
    content: `אנו משתמשים בשירותי צד שלישי לצורך תפעול האתר, כולל:`,
    items: [
      "Vercel — אחסון והגשת האתר",
      "Supabase — ניהול מסד נתונים ואימות",
      "WhatsApp — תקשורת עם לקוחות",
    ],
    suffix:
      "שירותים אלו פועלים בהתאם למדיניות הפרטיות שלהם. איננו מוכרים, סוחרים או מעבירים את המידע האישי שלך לגורמים חיצוניים אחרים.",
  },
  {
    title: "אבטחת מידע",
    content: `אנו נוקטים באמצעי אבטחה סבירים כדי להגן על המידע שלך מפני גישה בלתי מורשית, שינוי או חשיפה. עם זאת, אין שיטת העברה באינטרנט שהיא מאובטחת ב-100%, ואיננו יכולים להבטיח אבטחה מוחלטת.`,
  },
  {
    title: "יצירת קשר",
    content: `לשאלות בנושא מדיניות הפרטיות, ניתן ליצור איתנו קשר דרך עמוד צור קשר באתר, בטלפון, או באמצעות WhatsApp. נשמח לסייע בכל שאלה.`,
  },
] as const;

export default function PrivacyPage() {
  return (
    <div className="container-site py-12 md:py-20">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">
          מדיניות פרטיות
        </h1>
        <p className="text-sm text-text-secondary mb-10">
          עדכון אחרון: מרץ 2026
        </p>

        {/* Sections */}
        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold text-text-primary mb-3">
                {section.title}
              </h2>

              {"content" in section && section.content && (
                <p className="text-text-secondary leading-relaxed">
                  {section.content}
                </p>
              )}

              {"items" in section && section.items && (
                <ul className="mt-2 space-y-1.5 pr-5 list-disc list-inside text-text-secondary leading-relaxed">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {"suffix" in section && section.suffix && (
                <p className="mt-3 text-text-secondary leading-relaxed">
                  {section.suffix}
                </p>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
