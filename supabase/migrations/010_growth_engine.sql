-- ============================================================
-- Migration 010: Growth Engine (Coupons, Customers, Upsells, Order columns)
-- ============================================================

-- ── Coupons table ──
CREATE TABLE public.coupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  min_order_amount NUMERIC(10,2) DEFAULT 0,
  max_uses INT,
  used_count INT DEFAULT 0,
  starts_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER set_coupons_updated_at BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ── Customers table (auto-populated from orders) ──
CREATE TABLE public.customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  name TEXT,
  email TEXT,
  order_count INT DEFAULT 0,
  total_spent NUMERIC(10,2) DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  first_order_at TIMESTAMPTZ,
  last_order_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER set_customers_updated_at BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ── Product upsells (many-to-many) ──
CREATE TABLE public.product_upsells (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  upsell_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sort_order INT DEFAULT 0,
  UNIQUE(product_id, upsell_product_id)
);

-- ── Order columns for coupons, UTM, payment mode ──
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS utm_source TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS utm_medium TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS utm_campaign TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_mode TEXT DEFAULT 'auto_capture'
  CHECK (payment_mode IN ('auto_capture', 'manual_capture'));
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;

-- ── Function: increment coupon usage ──
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(coupon_code_input TEXT)
RETURNS VOID AS $$
  UPDATE public.coupons SET used_count = used_count + 1 WHERE code = coupon_code_input;
$$ LANGUAGE sql SET search_path = public;

-- ── Function: upsert customer ──
CREATE OR REPLACE FUNCTION public.upsert_customer(
  p_phone TEXT, p_name TEXT, p_email TEXT, p_order_total NUMERIC
) RETURNS VOID AS $$
BEGIN
  INSERT INTO public.customers (phone, name, email, order_count, total_spent, first_order_at, last_order_at)
  VALUES (p_phone, p_name, p_email, 1, p_order_total, now(), now())
  ON CONFLICT (phone) DO UPDATE SET
    name = COALESCE(EXCLUDED.name, customers.name),
    email = COALESCE(EXCLUDED.email, customers.email),
    order_count = customers.order_count + 1,
    total_spent = customers.total_spent + p_order_total,
    last_order_at = now();
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- ── RLS policies ──
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_upsells ENABLE ROW LEVEL SECURITY;

-- Coupons: public read for active coupons (validation), admin full access
CREATE POLICY "Anyone can read active coupons" ON public.coupons
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins full access to coupons" ON public.coupons
  FOR ALL USING (public.is_admin());

-- Customers: admin only
CREATE POLICY "Admins full access to customers" ON public.customers
  FOR ALL USING (public.is_admin());

-- Product upsells: public read, admin write
CREATE POLICY "Anyone can read product upsells" ON public.product_upsells
  FOR SELECT USING (true);

CREATE POLICY "Admins full access to product upsells" ON public.product_upsells
  FOR ALL USING (public.is_admin());
