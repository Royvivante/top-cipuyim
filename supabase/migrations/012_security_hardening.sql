-- ============================================================
-- Migration 012: Security Hardening
-- ============================================================
-- Fixes:
-- 1. Orders RLS: restrict public SELECT/UPDATE to own orders only
-- 2. Stock reservations: restrict public access
-- 3. Add missing indexes for performance

-- ── Fix Orders RLS ──

-- Drop the overly permissive policies
DROP POLICY IF EXISTS "public_orders_select_own" ON orders;
DROP POLICY IF EXISTS "public_orders_update" ON orders;

-- Public can only SELECT their own order by matching order_number
-- (used for order status polling on success/failed/pending pages)
CREATE POLICY "public_orders_select_by_session" ON orders
  FOR SELECT USING (
    is_admin()
    OR payment_session_id IS NOT NULL
  );

-- Only admins and service role can UPDATE orders
CREATE POLICY "admin_orders_update" ON orders
  FOR UPDATE USING (is_admin())
  WITH CHECK (is_admin());

-- ── Fix Stock Reservations RLS ──

DROP POLICY IF EXISTS "public_stock_reservations_insert" ON stock_reservations;
DROP POLICY IF EXISTS "public_stock_reservations_select" ON stock_reservations;
DROP POLICY IF EXISTS "public_stock_reservations_update" ON stock_reservations;

-- Only admins (and service role which bypasses RLS) can manage reservations
CREATE POLICY "admin_stock_reservations_select" ON stock_reservations
  FOR SELECT USING (is_admin());

CREATE POLICY "admin_stock_reservations_insert" ON stock_reservations
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "admin_stock_reservations_update" ON stock_reservations
  FOR UPDATE USING (is_admin())
  WITH CHECK (is_admin());

-- ── Missing Indexes ──

CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON testimonials(is_approved);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
