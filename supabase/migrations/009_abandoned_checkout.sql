ALTER TABLE orders ADD COLUMN IF NOT EXISTS abandoned_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_orders_payment_pending_created
  ON orders(payment_status, created_at)
  WHERE payment_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_orders_paid_at
  ON orders(paid_at)
  WHERE payment_status = 'paid';

CREATE OR REPLACE FUNCTION public.mark_abandoned_orders()
RETURNS TABLE(order_id UUID, customer_email TEXT, order_number TEXT) AS $$
BEGIN
  RETURN QUERY
  UPDATE public.orders
  SET abandoned_at = now()
  WHERE payment_status = 'pending'
    AND status != 'cancelled'
    AND abandoned_at IS NULL
    AND created_at < now() - interval '20 minutes'
  RETURNING id AS order_id, orders.customer_email, orders.order_number;
END;
$$ LANGUAGE plpgsql SET search_path = public;
