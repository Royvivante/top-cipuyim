-- ============================================================
-- 013: Schema sync
-- Adds tables/columns that the application code (and
-- lib/database.types.ts) relies on but that no earlier migration
-- created. Without these, a fresh database renders an empty
-- homepage and broken product/gallery queries.
-- Fully idempotent: safe to run on databases that already have them.
-- ============================================================

-- ── products.sort_order (admin product reordering, catalog order) ──
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

-- ── homepage_sections: section_type + variant (page builder) ──
ALTER TABLE public.homepage_sections
  ADD COLUMN IF NOT EXISTS section_type TEXT,
  ADD COLUMN IF NOT EXISTS variant TEXT;

UPDATE public.homepage_sections
SET section_type = key
WHERE section_type IS NULL;

ALTER TABLE public.homepage_sections
  ALTER COLUMN section_type SET NOT NULL;

-- ── gallery_items: extra gallery metadata ──
ALTER TABLE public.gallery_items
  ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS vehicle_info TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN NOT NULL DEFAULT false;

-- ── gallery_page_config: single-row CMS config for /gallery ──
CREATE TABLE IF NOT EXISTS public.gallery_page_config (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content    JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.gallery_page_config (content)
SELECT '{}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_page_config);

ALTER TABLE public.gallery_page_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gallery_page_config_public_read" ON public.gallery_page_config;
CREATE POLICY "gallery_page_config_public_read" ON public.gallery_page_config
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "gallery_page_config_admin_write" ON public.gallery_page_config;
CREATE POLICY "gallery_page_config_admin_write" ON public.gallery_page_config
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- ── section_templates: custom page-builder templates (admin only) ──
CREATE TABLE IF NOT EXISTS public.section_templates (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_type TEXT NOT NULL,
  label        TEXT NOT NULL,
  content      JSONB NOT NULL DEFAULT '{}',
  variant      TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by   UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.section_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "section_templates_admin_all" ON public.section_templates;
CREATE POLICY "section_templates_admin_all" ON public.section_templates
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

NOTIFY pgrst, 'reload schema';
