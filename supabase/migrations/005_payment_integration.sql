-- ============================================================
-- Migration 005: Payment Integration & Stock Reservations
-- ============================================================

-- ── New columns on orders ──

ALTER TABLE orders
  ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'none'
    CHECK (payment_status IN ('none','pending','authorized','paid','failed','refunded','cancelled')),
  ADD COLUMN payment_provider TEXT,
  ADD COLUMN payment_session_id TEXT UNIQUE,
  ADD COLUMN payment_amount NUMERIC(10,2),
  ADD COLUMN paid_at TIMESTAMPTZ,
  ADD COLUMN server_total NUMERIC(10,2);

-- Public SELECT for order status polling (pending/success pages)
CREATE POLICY "public_orders_select_own" ON orders
  FOR SELECT USING (true);

-- Public UPDATE for payment_status (server action updates via anon)
CREATE POLICY "public_orders_update" ON orders
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- ── Payments audit trail ──

CREATE TABLE payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  payment_session_id TEXT NOT NULL,
  provider          TEXT NOT NULL,
  provider_tx_id    TEXT,
  event_type        TEXT NOT NULL,
  status            TEXT CHECK (status IN ('pending','authorized','paid','failed','refunded','cancelled')),
  amount            NUMERIC(10,2),
  currency          TEXT DEFAULT 'ILS',
  raw_payload       JSONB DEFAULT '{}',
  idempotency_key   TEXT UNIQUE NOT NULL,
  created_at        TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_payments_all" ON payments
  FOR ALL USING (is_admin());

-- Service role bypasses RLS, but we also need public INSERT for webhook via service client
-- (service_role bypasses RLS entirely, so no extra policy needed)

-- ── Stock Reservations ──

CREATE TABLE stock_reservations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id),
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  status      TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active','confirmed','released','expired')),
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE stock_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_stock_reservations_all" ON stock_reservations
  FOR ALL USING (is_admin());

CREATE POLICY "public_stock_reservations_insert" ON stock_reservations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "public_stock_reservations_select" ON stock_reservations
  FOR SELECT USING (true);

CREATE POLICY "public_stock_reservations_update" ON stock_reservations
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- ── SQL Functions ──

-- available_stock: returns stock minus active reservations
CREATE OR REPLACE FUNCTION available_stock(p_product_id UUID)
RETURNS INTEGER AS $$
DECLARE
  base_stock INTEGER;
  reserved INTEGER;
BEGIN
  SELECT stock INTO base_stock FROM products WHERE id = p_product_id;
  IF base_stock IS NULL THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(SUM(quantity), 0) INTO reserved
  FROM stock_reservations
  WHERE product_id = p_product_id AND status = 'active';

  RETURN GREATEST(base_stock - reserved, 0);
END;
$$ LANGUAGE plpgsql STABLE;

-- release_expired_reservations: marks expired active reservations
CREATE OR REPLACE FUNCTION release_expired_reservations()
RETURNS INTEGER AS $$
DECLARE
  released_count INTEGER;
BEGIN
  UPDATE stock_reservations
  SET status = 'expired', resolved_at = now()
  WHERE status = 'active' AND expires_at < now();

  GET DIAGNOSTICS released_count = ROW_COUNT;
  RETURN released_count;
END;
$$ LANGUAGE plpgsql;

-- ── Indexes ──

CREATE INDEX idx_orders_payment_session_id ON orders(payment_session_id);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_payment_session_id ON payments(payment_session_id);
CREATE INDEX idx_payments_idempotency_key ON payments(idempotency_key);

CREATE INDEX idx_stock_reservations_order_id ON stock_reservations(order_id);
CREATE INDEX idx_stock_reservations_product_id ON stock_reservations(product_id);
CREATE INDEX idx_stock_reservations_active ON stock_reservations(product_id, status)
  WHERE status = 'active';
