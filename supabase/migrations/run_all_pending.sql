-- ============================================================
-- Combined migration: 002 + 003 (safe to run — uses IF NOT EXISTS)
-- Run this in Supabase SQL Editor
-- ============================================================

-- ============================================================
-- PART 1: CMS Tables (from 002)
-- ============================================================

-- 1. homepage_sections
CREATE TABLE IF NOT EXISTS public.homepage_sections (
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

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'homepage_sections_updated_at') THEN
    CREATE TRIGGER homepage_sections_updated_at
      BEFORE UPDATE ON public.homepage_sections
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END $$;

-- 2. static_pages
CREATE TABLE IF NOT EXISTS public.static_pages (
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

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'static_pages_updated_at') THEN
    CREATE TRIGGER static_pages_updated_at
      BEFORE UPDATE ON public.static_pages
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END $$;

-- 3. nav_links
CREATE TABLE IF NOT EXISTS public.nav_links (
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

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'nav_links_updated_at') THEN
    CREATE TRIGGER nav_links_updated_at
      BEFORE UPDATE ON public.nav_links
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END $$;

-- 4. gallery_items
CREATE TABLE IF NOT EXISTS public.gallery_items (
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

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'gallery_items_updated_at') THEN
    CREATE TRIGGER gallery_items_updated_at
      BEFORE UPDATE ON public.gallery_items
      FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END $$;

-- 5. admin_logs
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL,
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  UUID,
  metadata   JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- PART 2: ALTER existing tables (safe — IF NOT EXISTS)
-- ============================================================

ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS seo_title TEXT;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS seo_description TEXT;

ALTER TABLE public.faqs ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true;

-- ============================================================
-- PART 3: Soft Delete columns (from 003)
-- ============================================================

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.faqs ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

-- ============================================================
-- PART 4: Enable RLS on new tables
-- ============================================================

ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.static_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nav_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PART 5: RLS Policies (drop first to be idempotent)
-- ============================================================

-- Products
DROP POLICY IF EXISTS "Public read: products" ON public.products;
DROP POLICY IF EXISTS "Public can view visible products" ON public.products;
CREATE POLICY "Public read: products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_deleted = false OR public.is_admin());

-- Categories
DROP POLICY IF EXISTS "Public read: categories" ON public.categories;
DROP POLICY IF EXISTS "Public can view visible categories" ON public.categories;
CREATE POLICY "Public read: categories"
  ON public.categories FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_deleted = false OR public.is_admin());

-- FAQs
DROP POLICY IF EXISTS "Public read: faqs" ON public.faqs;
DROP POLICY IF EXISTS "Public can view visible faqs" ON public.faqs;
CREATE POLICY "Public read: faqs"
  ON public.faqs FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_deleted = false OR public.is_admin());

-- Testimonials
DROP POLICY IF EXISTS "Public read: testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Public can view approved testimonials" ON public.testimonials;
CREATE POLICY "Public read: testimonials"
  ON public.testimonials FOR SELECT TO anon, authenticated
  USING (is_approved = true AND is_deleted = false OR public.is_admin());

-- homepage_sections
DROP POLICY IF EXISTS "Public read: homepage_sections" ON public.homepage_sections;
CREATE POLICY "Public read: homepage_sections"
  ON public.homepage_sections FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert: homepage_sections" ON public.homepage_sections;
CREATE POLICY "Admin insert: homepage_sections"
  ON public.homepage_sections FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update: homepage_sections" ON public.homepage_sections;
CREATE POLICY "Admin update: homepage_sections"
  ON public.homepage_sections FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin delete: homepage_sections" ON public.homepage_sections;
CREATE POLICY "Admin delete: homepage_sections"
  ON public.homepage_sections FOR DELETE TO authenticated
  USING (public.is_admin());

-- static_pages
DROP POLICY IF EXISTS "Public read: static_pages" ON public.static_pages;
CREATE POLICY "Public read: static_pages"
  ON public.static_pages FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert: static_pages" ON public.static_pages;
CREATE POLICY "Admin insert: static_pages"
  ON public.static_pages FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update: static_pages" ON public.static_pages;
CREATE POLICY "Admin update: static_pages"
  ON public.static_pages FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin delete: static_pages" ON public.static_pages;
CREATE POLICY "Admin delete: static_pages"
  ON public.static_pages FOR DELETE TO authenticated
  USING (public.is_admin());

-- nav_links
DROP POLICY IF EXISTS "Public read: nav_links" ON public.nav_links;
CREATE POLICY "Public read: nav_links"
  ON public.nav_links FOR SELECT TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert: nav_links" ON public.nav_links;
CREATE POLICY "Admin insert: nav_links"
  ON public.nav_links FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update: nav_links" ON public.nav_links;
CREATE POLICY "Admin update: nav_links"
  ON public.nav_links FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin delete: nav_links" ON public.nav_links;
CREATE POLICY "Admin delete: nav_links"
  ON public.nav_links FOR DELETE TO authenticated
  USING (public.is_admin());

-- gallery_items
DROP POLICY IF EXISTS "Public read: gallery_items" ON public.gallery_items;
DROP POLICY IF EXISTS "Public can view visible gallery items" ON public.gallery_items;
CREATE POLICY "Public read: gallery_items"
  ON public.gallery_items FOR SELECT TO anon, authenticated
  USING (is_visible = true AND is_deleted = false OR public.is_admin());

DROP POLICY IF EXISTS "Admin insert: gallery_items" ON public.gallery_items;
CREATE POLICY "Admin insert: gallery_items"
  ON public.gallery_items FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin update: gallery_items" ON public.gallery_items;
CREATE POLICY "Admin update: gallery_items"
  ON public.gallery_items FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin delete: gallery_items" ON public.gallery_items;
CREATE POLICY "Admin delete: gallery_items"
  ON public.gallery_items FOR DELETE TO authenticated
  USING (public.is_admin());

-- admin_logs (immutable)
DROP POLICY IF EXISTS "Admin read: admin_logs" ON public.admin_logs;
CREATE POLICY "Admin read: admin_logs"
  ON public.admin_logs FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin insert: admin_logs" ON public.admin_logs;
CREATE POLICY "Admin insert: admin_logs"
  ON public.admin_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- ============================================================
-- PART 6: Indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_admin_logs_entity ON public.admin_logs(entity, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_user ON public.admin_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created ON public.admin_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_not_deleted ON products (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_categories_not_deleted ON categories (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_testimonials_not_deleted ON testimonials (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_faqs_not_deleted ON faqs (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_gallery_items_not_deleted ON gallery_items (is_deleted) WHERE is_deleted = false;

-- ============================================================
-- PART 7: Seed data (only insert if tables are empty)
-- ============================================================

-- Homepage sections (only if empty)
INSERT INTO public.homepage_sections (key, title, content, sort_order)
SELECT * FROM (VALUES
  ('hero', 'באנר ראשי', '{"headline":"הרכב שלך מגיע\nלהגנה ברמה אחרת.","subheadline":"חלונות כהים, ציפויי PPF וקרמיקה, עיטוף רכב ואביזרי 4x4 — התקנה מקצועית עם אחריות מלאה.","compatibility":"מתאים לרכבי סדאן, SUV, טנדרים ו-4x4","ctaPrimary":{"label":"לקטלוג","href":"/products"},"ctaSecondary":{"label":"קבלו ייעוץ מהיר בוואטסאפ"},"image":{"path":"hero/hero-main.jpg","alt":"רכב מצופה בציפוי קרמי פרימיום — TOP ציפויים"}}'::jsonb, 0),
  ('vehicle_selector', 'בורר רכבים', '{"heading":"מצא מוצרים לרכב שלך","subheading":"בחר יצרן, דגם ושנה — ונמצא את המוצרים שמתאימים בדיוק","cta":"הצג מוצרים שמתאימים לרכב שלך","placeholders":{"make":"יצרן","model":"דגם","year":"שנה"}}'::jsonb, 1),
  ('categories', 'קטגוריות', '{"heading":"השירותים שלנו","subheading":"פתרונות הגנה ושדרוג לכל סוגי הרכבים","badges":{"window-tinting":{"label":"הכי נמכר","variant":"popular"},"car-wrapping":{"label":"חדש","variant":"new"}}}'::jsonb, 2),
  ('before_after', 'לפני ואחרי', '{"heading":"לפני ואחרי","subheading":"ראו את ההבדל האמיתי — לפני ואחרי התקנה","cta":"רוצים תוצאה כזו? דברו איתנו","before":{"path":"gallery/before-after-before.jpg","alt":"רכב לפני התקנת חלונות כהים","label":"לפני"},"after":{"path":"gallery/before-after-after.jpg","alt":"רכב אחרי התקנת חלונות כהים וציפוי קרמי","label":"אחרי"}}'::jsonb, 3),
  ('featured_products', 'מוצרים מובילים', '{"heading":"המוצרים הנמכרים ביותר","subheading":"נבחרו על ידי אלפי לקוחות בדיוק כמוך","ctaAll":"לכל המוצרים"}'::jsonb, 4),
  ('testimonials', 'ביקורות לקוחות', '{"heading":"לקוחות שכבר שדרגו — ולא חזרו אחורה","subheading":"דירוג ממוצע של 4.9 כוכבים מתוך 5,000+ לקוחות"}'::jsonb, 5),
  ('faq', 'שאלות נפוצות', '{"heading":"שאלות נפוצות","subheading":"לא מצאתם תשובה? דברו איתנו ונשמח לעזור","microCta":{"text":"עדיין יש שאלות? שלחו לנו הודעה ונשמח לעזור","buttonLabel":"שלחו הודעה בוואטסאפ"}}'::jsonb, 6),
  ('why_us', 'למה אנחנו', '{"heading":"למה TOP ציפויים?","subheading":"אלפי לקוחות מרכז הארץ כבר סומכים עלינו","items":[{"iconName":"Clock","stat":"12+","title":"שנות ניסיון בשטח","description":"מעל עשור בפתח תקווה והמרכז."},{"iconName":"Shield","stat":"100%","title":"אחריות מלאה","description":"אחריות על חומרים ועבודה בכל התקנה."},{"iconName":"Award","stat":"4.9","title":"דירוג ב-Google","description":"למעלה מ-5,000 לקוחות מרוצים."},{"iconName":"Crosshair","stat":"מדויק","title":"חיתוך לפי רכב","description":"כל ציפוי נחתך במדויק לדגם הרכב שלכם."}]}'::jsonb, 7),
  ('bottom_cta', 'קריאה לפעולה תחתונה', '{"heading":"לא בטוחים מה מתאים לרכב שלכם?","subtext":"שלחו הודעה עכשיו — ונחזור אליכם תוך דקות. ללא התחייבות.","primaryCta":"שלחו הודעה בוואטסאפ","secondaryCta":"או התקשרו"}'::jsonb, 8)
) AS t(key, title, content, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.homepage_sections LIMIT 1)
ON CONFLICT (key) DO NOTHING;

-- Nav links (only if empty)
INSERT INTO public.nav_links (group_key, label, href, sort_order)
SELECT * FROM (VALUES
  ('info', 'אודות', '/about', 0),
  ('info', 'שירותים', '/services', 1),
  ('info', 'גלריה', '/gallery', 2),
  ('info', 'צור קשר', '/contact', 3),
  ('info', 'שאלות נפוצות', '/faq', 4),
  ('legal', 'מדיניות משלוחים', '/shipping', 0),
  ('legal', 'מדיניות החזרות', '/returns', 1),
  ('legal', 'מדיניות פרטיות', '/privacy', 2)
) AS t(group_key, label, href, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.nav_links LIMIT 1);

-- Static pages (only if empty)
INSERT INTO public.static_pages (slug, title, is_published)
SELECT * FROM (VALUES
  ('about', 'אודות TOP ציפויים', false),
  ('services', 'השירותים שלנו', false),
  ('contact', 'צור קשר', false),
  ('shipping', 'מדיניות משלוחים', false),
  ('returns', 'מדיניות החזרות', false),
  ('privacy', 'מדיניות פרטיות', false)
) AS t(slug, title, is_published)
WHERE NOT EXISTS (SELECT 1 FROM public.static_pages LIMIT 1)
ON CONFLICT (slug) DO NOTHING;

-- Gallery seed (only if empty)
INSERT INTO public.gallery_items (type, title, description, before_image_path, after_image_path, sort_order)
SELECT 'before_after', 'חלונות כהים וציפוי קרמי', 'לפני ואחרי התקנת חלונות כהים וציפוי קרמי על רכב', 'gallery/before-after-before.jpg', 'gallery/before-after-after.jpg', 0
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_items LIMIT 1);

-- Expand site_settings with seo + footer
UPDATE public.site_settings
SET data = data || '{
  "footerTagline": "מומחים בהתקנה מקצועית עם אחריות מלאה — משלוחים לכל הארץ.",
  "seo": {
    "defaultTitle": "TOP ציפויים | חלונות כהים, PPF ואביזרים לרכב — פתח תקווה",
    "titleTemplate": "%s | TOP ציפויים",
    "description": "TOP ציפויים — חלונות כהים, ציפויי PPF, ציפויי קרמיקה ואביזרים לרכב. מומחים בהתקנה מקצועית עם אחריות מלאה.",
    "keywords": ["חלונות כהים", "ציפויי PPF", "ציפוי קרמי", "אביזרי רכב"],
    "canonicalUrl": "https://www.top-cipuyim.co.il"
  }
}'::jsonb
WHERE id = '00000000-0000-0000-0000-000000000001'
  AND NOT (data ? 'seo');
