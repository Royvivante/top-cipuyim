-- ============================================================
-- TOP Cipuyim — Initial Database Schema
-- ============================================================
-- Migration: 001_initial_schema.sql
-- Creates all 10 tables, indexes, RLS policies, triggers, and storage bucket.
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Helper function: is_admin()
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- ============================================================
-- Trigger function: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================
-- 1. categories
-- ============================================================
CREATE TABLE public.categories (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_path  TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 2. vehicle_makes
-- ============================================================
CREATE TABLE public.vehicle_makes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER vehicle_makes_updated_at
  BEFORE UPDATE ON public.vehicle_makes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 3. vehicle_models
-- ============================================================
CREATE TABLE public.vehicle_models (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  make_id    UUID NOT NULL REFERENCES public.vehicle_makes(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  year_from  INTEGER NOT NULL,
  year_to    INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (make_id, name),
  CHECK (year_from <= year_to)
);

CREATE INDEX idx_vehicle_models_make_id ON public.vehicle_models(make_id);

CREATE TRIGGER vehicle_models_updated_at
  BEFORE UPDATE ON public.vehicle_models
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 4. products
-- ============================================================
CREATE TABLE public.products (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                 TEXT NOT NULL,
  slug                 TEXT NOT NULL UNIQUE,
  short_description    TEXT NOT NULL DEFAULT '',
  full_description     TEXT NOT NULL DEFAULT '',
  price                NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  sale_price           NUMERIC(10,2) CHECK (sale_price IS NULL OR (sale_price >= 0 AND sale_price < price)),
  stock                INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category_id          UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  brand                TEXT,
  requires_installation BOOLEAN NOT NULL DEFAULT false,
  delivery_days        TEXT NOT NULL DEFAULT '3-5',
  sku                  TEXT NOT NULL UNIQUE,
  tags                 TEXT[] NOT NULL DEFAULT '{}',
  is_best_seller       BOOLEAN NOT NULL DEFAULT false,
  is_new               BOOLEAN NOT NULL DEFAULT false,
  rating               NUMERIC(2,1) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  review_count         INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  purchases_this_month INTEGER NOT NULL DEFAULT 0 CHECK (purchases_this_month >= 0),
  seo_title            TEXT,
  seo_description      TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category_id ON public.products(category_id);
CREATE INDEX idx_products_best_seller ON public.products(is_best_seller) WHERE is_best_seller = true;
CREATE INDEX idx_products_new ON public.products(is_new) WHERE is_new = true;
CREATE INDEX idx_products_tags ON public.products USING GIN(tags);

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 5. product_images
-- ============================================================
CREATE TABLE public.product_images (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  src        TEXT NOT NULL,
  alt        TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_product_images_product_sort ON public.product_images(product_id, sort_order);

-- ============================================================
-- 6. product_vehicle_compatibility
-- ============================================================
CREATE TABLE public.product_vehicle_compatibility (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  make_id    UUID NOT NULL REFERENCES public.vehicle_makes(id) ON DELETE CASCADE,
  model_id   UUID NOT NULL REFERENCES public.vehicle_models(id) ON DELETE CASCADE,
  year_from  INTEGER NOT NULL,
  year_to    INTEGER NOT NULL,

  UNIQUE (product_id, model_id, year_from, year_to),
  CHECK (year_from <= year_to)
);

CREATE INDEX idx_pvc_product_id ON public.product_vehicle_compatibility(product_id);
CREATE INDEX idx_pvc_model_id ON public.product_vehicle_compatibility(model_id);
CREATE INDEX idx_pvc_make_id ON public.product_vehicle_compatibility(make_id);

-- ============================================================
-- 7. testimonials
-- ============================================================
CREATE TABLE public.testimonials (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name               TEXT NOT NULL,
  avatar_path        TEXT,
  vehicle_image_path TEXT,
  vehicle_make       TEXT NOT NULL,
  vehicle_model      TEXT NOT NULL,
  vehicle_year       INTEGER NOT NULL,
  service            TEXT NOT NULL,
  rating             INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text               TEXT NOT NULL,
  is_approved        BOOLEAN NOT NULL DEFAULT false,
  sort_order         INTEGER NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 8. reviews
-- ============================================================
CREATE TABLE public.reviews (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id    UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  vehicle_make  TEXT NOT NULL,
  vehicle_model TEXT NOT NULL,
  vehicle_year  INTEGER NOT NULL,
  rating        INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text          TEXT NOT NULL,
  is_approved   BOOLEAN NOT NULL DEFAULT false,
  date          DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX idx_reviews_date ON public.reviews(date DESC);

CREATE TRIGGER reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 9. faqs
-- ============================================================
CREATE TABLE public.faqs (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question   TEXT NOT NULL,
  answer     TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER faqs_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 10. site_settings (single-row JSONB)
-- ============================================================
CREATE TABLE public.site_settings (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data       JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

  CHECK (id = '00000000-0000-0000-0000-000000000001')
);

CREATE TRIGGER site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Insert the single row
INSERT INTO public.site_settings (id, data) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '{}'::jsonb
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_makes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicle_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_vehicle_compatibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- ── Public SELECT policies ──

CREATE POLICY "Public read: categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: vehicle_makes"
  ON public.vehicle_makes FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: vehicle_models"
  ON public.vehicle_models FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: product_images"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: product_vehicle_compatibility"
  ON public.product_vehicle_compatibility FOR SELECT
  TO anon, authenticated
  USING (true);

-- Testimonials: only approved ones are public
CREATE POLICY "Public read: testimonials (approved)"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);

-- Reviews: only approved ones are public
CREATE POLICY "Public read: reviews (approved)"
  ON public.reviews FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);

CREATE POLICY "Public read: faqs"
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read: site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

-- ── Admin-only SELECT for all rows (including unapproved) ──

CREATE POLICY "Admin read all: testimonials"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin read all: reviews"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- ── Admin INSERT policies ──

CREATE POLICY "Admin insert: categories"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: vehicle_makes"
  ON public.vehicle_makes FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: vehicle_models"
  ON public.vehicle_models FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: product_images"
  ON public.product_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: product_vehicle_compatibility"
  ON public.product_vehicle_compatibility FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: testimonials"
  ON public.testimonials FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: reviews"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin insert: faqs"
  ON public.faqs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- ── Admin UPDATE policies ──

CREATE POLICY "Admin update: categories"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: vehicle_makes"
  ON public.vehicle_makes FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: vehicle_models"
  ON public.vehicle_models FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: products"
  ON public.products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: product_images"
  ON public.product_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: product_vehicle_compatibility"
  ON public.product_vehicle_compatibility FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: reviews"
  ON public.reviews FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: faqs"
  ON public.faqs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admin update: site_settings"
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ── Admin DELETE policies ──

CREATE POLICY "Admin delete: categories"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: vehicle_makes"
  ON public.vehicle_makes FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: vehicle_models"
  ON public.vehicle_models FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: products"
  ON public.products FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: product_images"
  ON public.product_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: product_vehicle_compatibility"
  ON public.product_vehicle_compatibility FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: reviews"
  ON public.reviews FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admin delete: faqs"
  ON public.faqs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- site_settings: no DELETE (single row enforced via CHECK)

-- ============================================================
-- Storage: images bucket
-- ============================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'images',
  'images',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
);

-- Public read for images bucket
CREATE POLICY "Public read: images bucket"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'images');

-- Admin-only upload
CREATE POLICY "Admin upload: images bucket"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'images' AND public.is_admin());

-- Admin-only update
CREATE POLICY "Admin update: images bucket"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'images' AND public.is_admin())
  WITH CHECK (bucket_id = 'images' AND public.is_admin());

-- Admin-only delete
CREATE POLICY "Admin delete: images bucket"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'images' AND public.is_admin());
