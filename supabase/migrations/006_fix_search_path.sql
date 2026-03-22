-- ============================================================
-- Migration 006: Fix search_path on all functions
-- ============================================================

CREATE OR REPLACE FUNCTION public.available_stock(p_product_id UUID)
RETURNS INTEGER AS $$
DECLARE
  base_stock INTEGER;
  reserved INTEGER;
BEGIN
  SELECT stock INTO base_stock FROM public.products WHERE id = p_product_id;
  IF base_stock IS NULL THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(SUM(quantity), 0) INTO reserved
  FROM public.stock_reservations
  WHERE product_id = p_product_id AND status = 'active';

  RETURN GREATEST(base_stock - reserved, 0);
END;
$$ LANGUAGE plpgsql STABLE
SET search_path = public;

CREATE OR REPLACE FUNCTION public.release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
  released_count INTEGER;
BEGIN
  UPDATE public.stock_reservations
  SET status = 'expired', resolved_at = now()
  WHERE status = 'active' AND expires_at < now();

  GET DIAGNOSTICS released_count = ROW_COUNT;
  RETURN released_count;
END;
$$ LANGUAGE plpgsql
SET search_path = public;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TEXT AS $$
DECLARE
  today TEXT;
  seq_val INTEGER;
BEGIN
  today := to_char(now(), 'YYYYMMDD');
  seq_val := nextval('order_daily_seq');
  RETURN 'TOP-' || today || '-' || lpad(seq_val::text, 3, '0');
END;
$$ LANGUAGE plpgsql
SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT coalesce(
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
      false
    )
  );
END;
$$ LANGUAGE plpgsql STABLE
SET search_path = public;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SET search_path = public;
