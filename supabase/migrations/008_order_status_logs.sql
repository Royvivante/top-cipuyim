-- order_status_logs table
CREATE TABLE order_status_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  note       TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE order_status_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_order_status_logs_all" ON order_status_logs
  FOR ALL USING (is_admin());
CREATE POLICY "public_order_status_logs_insert" ON order_status_logs
  FOR INSERT WITH CHECK (true);
CREATE POLICY "public_order_status_logs_select" ON order_status_logs
  FOR SELECT USING (true);

CREATE INDEX idx_order_status_logs_order_id ON order_status_logs(order_id);
CREATE INDEX idx_order_status_logs_order_created ON order_status_logs(order_id, created_at DESC);

-- Add optional email to orders
ALTER TABLE orders ADD COLUMN customer_email TEXT;
