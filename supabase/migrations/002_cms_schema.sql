-- ============================================================
-- TOP Cipuyim — CMS Schema Migration
-- ============================================================
-- Migration: 002_cms_schema.sql
-- Creates CMS tables (homepage_sections, static_pages, nav_links,
-- gallery_items, admin_logs), alters existing tables with visibility/sort
-- columns, updates RLS policies, and seeds initial content.
-- ============================================================

-- ============================================================
-- 1. homepage_sections — draft/publish content model
-- ============================================================
CREATE TABLE public.homepage_sections (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key           TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL DEFAULT '',
  content       JSONB NOT NULL DEFAULT '{}',
  draft_content JSONB,
  is_published  BOOLEAN NOT NULL DEFAULT true,
  is_visible    BOOLEAN NOT NULL DEFAULT true,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER homepage_sections_updated_at
  BEFORE UPDATE ON public.homepage_sections
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 2. static_pages — structured JSONB content
-- ============================================================
CREATE TABLE public.static_pages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug            TEXT NOT NULL UNIQUE,
  title           TEXT NOT NULL DEFAULT '',
  content         JSONB NOT NULL DEFAULT '{}',
  seo_title       TEXT,
  seo_description TEXT,
  is_published    BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER static_pages_updated_at
  BEFORE UPDATE ON public.static_pages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 3. nav_links — footer/header navigation with external support
-- ============================================================
CREATE TABLE public.nav_links (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_key   TEXT NOT NULL,
  label       TEXT NOT NULL,
  href        TEXT NOT NULL,
  is_external BOOLEAN NOT NULL DEFAULT false,
  target      TEXT NOT NULL DEFAULT '_self',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_visible  BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER nav_links_updated_at
  BEFORE UPDATE ON public.nav_links
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 4. gallery_items — single images and before/after pairs
-- ============================================================
CREATE TABLE public.gallery_items (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type              TEXT NOT NULL CHECK (type IN ('single', 'before_after')),
  title             TEXT NOT NULL DEFAULT '',
  description       TEXT NOT NULL DEFAULT '',
  image_path        TEXT NOT NULL DEFAULT '',
  before_image_path TEXT,
  after_image_path  TEXT,
  before_label      TEXT NOT NULL DEFAULT 'לפני',
  after_label       TEXT NOT NULL DEFAULT 'אחרי',
  sort_order        INTEGER NOT NULL DEFAULT 0,
  is_visible        BOOLEAN NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER gallery_items_updated_at
  BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 5. admin_logs — immutable audit trail
-- ============================================================
CREATE TABLE public.admin_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL,
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  UUID,
  metadata   JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_admin_logs_entity ON public.admin_logs(entity, entity_id);
CREATE INDEX idx_admin_logs_user ON public.admin_logs(user_id);
CREATE INDEX idx_admin_logs_created ON public.admin_logs(created_at DESC);

-- ============================================================
-- 6. ALTER existing tables — add visibility & sort columns
-- ============================================================

ALTER TABLE public.categories
  ADD COLUMN sort_order       INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN is_visible       BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN seo_title        TEXT,
  ADD COLUMN seo_description  TEXT;

ALTER TABLE public.faqs
  ADD COLUMN is_visible BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE public.products
  ADD COLUMN is_visible BOOLEAN NOT NULL DEFAULT true;

-- ============================================================
-- 7. Update existing RLS policies for visibility filtering
-- ============================================================

-- Drop existing public SELECT policies that need updating
DROP POLICY IF EXISTS "Public read: categories" ON public.categories;
DROP POLICY IF EXISTS "Public read: products" ON public.products;
DROP POLICY IF EXISTS "Public read: faqs" ON public.faqs;

-- Recreate with is_visible filter
CREATE POLICY "Public read: categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Public read: products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Public read: faqs"
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

-- ============================================================
-- 8. RLS for new tables
-- ============================================================

-- Enable RLS
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.static_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nav_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- ── homepage_sections ──
-- Public: only published + visible rows, only content column (not draft_content)
CREATE POLICY "Public read: homepage_sections"
  ON public.homepage_sections FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND is_visible = true OR public.is_admin());

CREATE POLICY "Admin insert: homepage_sections"
  ON public.homepage_sections FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: homepage_sections"
  ON public.homepage_sections FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin delete: homepage_sections"
  ON public.homepage_sections FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── static_pages ──
CREATE POLICY "Public read: static_pages"
  ON public.static_pages FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin insert: static_pages"
  ON public.static_pages FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: static_pages"
  ON public.static_pages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin delete: static_pages"
  ON public.static_pages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── nav_links ──
CREATE POLICY "Public read: nav_links"
  ON public.nav_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admin insert: nav_links"
  ON public.nav_links FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: nav_links"
  ON public.nav_links FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin delete: nav_links"
  ON public.nav_links FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── gallery_items ──
CREATE POLICY "Public read: gallery_items"
  ON public.gallery_items FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admin insert: gallery_items"
  ON public.gallery_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: gallery_items"
  ON public.gallery_items FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin delete: gallery_items"
  ON public.gallery_items FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── admin_logs (immutable: admin can SELECT + INSERT only) ──
CREATE POLICY "Admin read: admin_logs"
  ON public.admin_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin insert: admin_logs"
  ON public.admin_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- No UPDATE or DELETE policies — audit logs are immutable

-- ============================================================
-- 9. Seed data: homepage_sections (9 sections)
-- ============================================================

INSERT INTO public.homepage_sections (key, title, content, sort_order) VALUES

-- 1. Hero
('hero', 'באנר ראשי', '{
  "headline": "הרכב שלך מגיע\nלהגנה ברמה אחרת.",
  "subheadline": "חלונות כהים, ציפויי PPF וקרמיקה, עיטוף רכב ואביזרי 4x4 — התקנה מקצועית עם אחריות מלאה.",
  "compatibility": "מתאים לרכבי סדאן, SUV, טנדרים ו-4x4",
  "ctaPrimary": { "label": "לקטלוג", "href": "/products" },
  "ctaSecondary": { "label": "קבלו ייעוץ מהיר בוואטסאפ" },
  "image": { "path": "hero/hero-main.jpg", "alt": "רכב מצופה בציפוי קרמי פרימיום — TOP ציפויים" }
}'::jsonb, 0),

-- 2. Vehicle Selector
('vehicle_selector', 'בורר רכבים', '{
  "heading": "מצא מוצרים לרכב שלך",
  "subheading": "בחר יצרן, דגם ושנה — ונמצא את המוצרים שמתאימים בדיוק",
  "cta": "הצג מוצרים שמתאימים לרכב שלך",
  "placeholders": { "make": "יצרן", "model": "דגם", "year": "שנה" }
}'::jsonb, 1),

-- 3. Categories
('categories', 'קטגוריות', '{
  "heading": "השירותים שלנו",
  "subheading": "פתרונות הגנה ושדרוג לכל סוגי הרכבים",
  "badges": {
    "window-tinting": { "label": "הכי נמכר", "variant": "popular" },
    "car-wrapping": { "label": "חדש", "variant": "new" }
  }
}'::jsonb, 2),

-- 4. Before/After
('before_after', 'לפני ואחרי', '{
  "heading": "לפני ואחרי",
  "subheading": "ראו את ההבדל האמיתי — לפני ואחרי התקנה",
  "cta": "רוצים תוצאה כזו? דברו איתנו",
  "before": { "path": "gallery/before-after-before.jpg", "alt": "רכב לפני התקנת חלונות כהים", "label": "לפני" },
  "after": { "path": "gallery/before-after-after.jpg", "alt": "רכב אחרי התקנת חלונות כהים וציפוי קרמי", "label": "אחרי" }
}'::jsonb, 3),

-- 5. Featured Products
('featured_products', 'מוצרים מובילים', '{
  "heading": "המוצרים הנמכרים ביותר",
  "subheading": "נבחרו על ידי אלפי לקוחות בדיוק כמוך",
  "ctaAll": "לכל המוצרים"
}'::jsonb, 4),

-- 6. Testimonials
('testimonials', 'ביקורות לקוחות', '{
  "heading": "לקוחות שכבר שדרגו — ולא חזרו אחורה",
  "subheading": "דירוג ממוצע של 4.9 כוכבים מתוך 5,000+ לקוחות"
}'::jsonb, 5),

-- 7. FAQ
('faq', 'שאלות נפוצות', '{
  "heading": "שאלות נפוצות",
  "subheading": "לא מצאתם תשובה? דברו איתנו ונשמח לעזור",
  "microCta": {
    "text": "עדיין יש שאלות? שלחו לנו הודעה ונשמח לעזור",
    "buttonLabel": "שלחו הודעה בוואטסאפ"
  }
}'::jsonb, 6),

-- 8. Why Us
('why_us', 'למה אנחנו', '{
  "heading": "למה TOP ציפויים?",
  "subheading": "אלפי לקוחות מרכז הארץ כבר סומכים עלינו",
  "items": [
    { "iconName": "Clock", "stat": "12+", "title": "שנות ניסיון בשטח", "description": "מעל עשור בפתח תקווה והמרכז. אלפי התקנות על טויוטה, מיצובישי, פורד ועוד — אנחנו מכירים כל רכב." },
    { "iconName": "Shield", "stat": "100%", "title": "אחריות מלאה", "description": "אחריות על חומרים ועבודה בכל התקנה. משהו לא בסדר? אנחנו מטפלים — בלי שאלות." },
    { "iconName": "Award", "stat": "4.9", "title": "דירוג ב-Google", "description": "למעלה מ-5,000 לקוחות מרוצים עם דירוג 4.9 כוכבים. בדקו בעצמכם ב-Google." },
    { "iconName": "Crosshair", "stat": "מדויק", "title": "חיתוך לפי רכב", "description": "כל ציפוי נחתך במדויק לדגם הרכב שלכם — ללא קיצורי דרך, ללא שאריות, התאמה מושלמת." }
  ]
}'::jsonb, 7),

-- 9. Bottom CTA
('bottom_cta', 'קריאה לפעולה תחתונה', '{
  "heading": "לא בטוחים מה מתאים לרכב שלכם?",
  "subtext": "שלחו הודעה עכשיו — ונחזור אליכם תוך דקות. ללא התחייבות.",
  "primaryCta": "שלחו הודעה בוואטסאפ",
  "secondaryCta": "או התקשרו"
}'::jsonb, 8);

-- ============================================================
-- 10. Seed data: nav_links (5 info + 3 legal)
-- ============================================================

INSERT INTO public.nav_links (group_key, label, href, sort_order) VALUES
('info', 'אודות',       '/about',    0),
('info', 'שירותים',      '/services', 1),
('info', 'גלריה',       '/gallery',  2),
('info', 'צור קשר',     '/contact',  3),
('info', 'שאלות נפוצות', '/faq',      4),
('legal', 'מדיניות משלוחים', '/shipping', 0),
('legal', 'מדיניות החזרות',  '/returns',  1),
('legal', 'מדיניות פרטיות',  '/privacy',  2);

-- ============================================================
-- 11. Seed data: static_pages (6 pages, unpublished)
-- ============================================================

INSERT INTO public.static_pages (slug, title, is_published) VALUES
('about',    'אודות TOP ציפויים',  false),
('services', 'השירותים שלנו',       false),
('contact',  'צור קשר',            false),
('shipping', 'מדיניות משלוחים',     false),
('returns',  'מדיניות החזרות',      false),
('privacy',  'מדיניות פרטיות',      false);

-- ============================================================
-- 12. Seed data: gallery_items (1 before/after pair)
-- ============================================================

INSERT INTO public.gallery_items (type, title, description, before_image_path, after_image_path, sort_order) VALUES
('before_after', 'חלונות כהים וציפוי קרמי', 'לפני ואחרי התקנת חלונות כהים וציפוי קרמי על רכב', 'gallery/before-after-before.jpg', 'gallery/before-after-after.jpg', 0);

-- ============================================================
-- 13. Expand site_settings JSONB with new keys
-- ============================================================

UPDATE public.site_settings
SET data = data || '{
  "footerTagline": "מומחים בהתקנה מקצועית עם אחריות מלאה — משלוחים לכל הארץ.",
  "seo": {
    "defaultTitle": "TOP ציפויים | חלונות כהים, PPF ואביזרים לרכב — פתח תקווה",
    "titleTemplate": "%s | TOP ציפויים",
    "description": "TOP ציפויים — חלונות כהים, ציפויי PPF, ציפויי קרמיקה ואביזרים לרכב. מומחים בהתקנה מקצועית עם אחריות מלאה. משלוח לכל הארץ.",
    "keywords": ["חלונות כהים", "ציפויי PPF", "ציפוי קרמי", "אביזרי רכב", "עיטוף רכב", "4x4", "פתח תקווה"],
    "canonicalUrl": "https://www.top-cipuyim.co.il"
  }
}'::jsonb
WHERE id = '00000000-0000-0000-0000-000000000001';
