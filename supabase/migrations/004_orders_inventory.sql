-- ============================================================
-- Migration 004: Orders & Inventory Management
-- ============================================================

-- ── Orders table ──

CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  customer_name  TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_notes TEXT DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'new'
                CHECK (status IN ('new','confirmed','processing','shipped','delivered','cancelled')),
  total       NUMERIC(10,2) NOT NULL,
  item_count  INTEGER NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Admin full CRUD
CREATE POLICY "admin_orders_all" ON orders
  FOR ALL USING (is_admin());

-- Public INSERT only (for checkout)
CREATE POLICY "public_orders_insert" ON orders
  FOR INSERT WITH CHECK (true);

-- Trigger: auto-update updated_at
CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- ── Order Items table ──

CREATE TABLE order_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  product_sku  TEXT NOT NULL DEFAULT '',
  price       NUMERIC(10,2) NOT NULL,
  quantity    INTEGER NOT NULL,
  line_total  NUMERIC(10,2) NOT NULL
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Admin SELECT
CREATE POLICY "admin_order_items_select" ON order_items
  FOR SELECT USING (is_admin());

-- Public INSERT only
CREATE POLICY "public_order_items_insert" ON order_items
  FOR INSERT WITH CHECK (true);

-- ── Inventory Logs table ──

CREATE TABLE inventory_logs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id),
  change       INTEGER NOT NULL,
  reason       TEXT NOT NULL,
  reference_id UUID,
  created_at   TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE inventory_logs ENABLE ROW LEVEL SECURITY;

-- Admin SELECT + INSERT
CREATE POLICY "admin_inventory_logs_select" ON inventory_logs
  FOR SELECT USING (is_admin());

CREATE POLICY "admin_inventory_logs_insert" ON inventory_logs
  FOR INSERT WITH CHECK (is_admin());

-- Public INSERT for checkout flow (inventory deductions)
CREATE POLICY "public_inventory_logs_insert" ON inventory_logs
  FOR INSERT WITH CHECK (true);

-- ── Order Number Generation ──

CREATE SEQUENCE order_daily_seq;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  today TEXT;
  seq_val INTEGER;
BEGIN
  today := to_char(now(), 'YYYYMMDD');
  seq_val := nextval('order_daily_seq');
  RETURN 'TOP-' || today || '-' || lpad(seq_val::text, 3, '0');
END;
$$ LANGUAGE plpgsql;

-- ── Indexes ──

CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_inventory_logs_product_id ON inventory_logs(product_id);
CREATE INDEX idx_inventory_logs_reference_id ON inventory_logs(reference_id);
