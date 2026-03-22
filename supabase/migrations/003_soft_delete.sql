-- ============================================================
-- Migration 003: Soft Delete + Audit Indexes
-- ============================================================

-- ── Add is_deleted column to content tables ──

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE testimonials
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE faqs
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE gallery_items
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false;

-- ── Update RLS policies to exclude soft-deleted rows from public SELECT ──

-- Products: update public read policy
DROP POLICY IF EXISTS "Public can view visible products" ON products;
CREATE POLICY "Public can view visible products" ON products
  FOR SELECT USING (
    is_visible = true
    AND is_deleted = false
  );

-- Categories: update public read policy
DROP POLICY IF EXISTS "Public can view visible categories" ON categories;
CREATE POLICY "Public can view visible categories" ON categories
  FOR SELECT USING (
    is_visible = true
    AND is_deleted = false
  );

-- Testimonials: update public read policy
DROP POLICY IF EXISTS "Public can view approved testimonials" ON testimonials;
CREATE POLICY "Public can view approved testimonials" ON testimonials
  FOR SELECT USING (
    is_approved = true
    AND is_deleted = false
  );

-- FAQs: update public read policy
DROP POLICY IF EXISTS "Public can view visible faqs" ON faqs;
CREATE POLICY "Public can view visible faqs" ON faqs
  FOR SELECT USING (
    is_visible = true
    AND is_deleted = false
  );

-- Gallery: update public read policy
DROP POLICY IF EXISTS "Public can view visible gallery items" ON gallery_items;
CREATE POLICY "Public can view visible gallery items" ON gallery_items
  FOR SELECT USING (
    is_visible = true
    AND is_deleted = false
  );

-- ── Index for fast filtering of non-deleted rows ──

CREATE INDEX IF NOT EXISTS idx_products_not_deleted ON products (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_categories_not_deleted ON categories (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_testimonials_not_deleted ON testimonials (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_faqs_not_deleted ON faqs (is_deleted) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_gallery_items_not_deleted ON gallery_items (is_deleted) WHERE is_deleted = false;

-- ── Admin logs index for fast lookup ──

CREATE INDEX IF NOT EXISTS idx_admin_logs_entity ON admin_logs (entity, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_logs (created_at DESC);
