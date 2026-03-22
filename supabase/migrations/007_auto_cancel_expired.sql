-- ============================================================
-- Migration 007: Auto-cancel orders with expired reservations
-- ============================================================

CREATE OR REPLACE FUNCTION public.auto_cancel_expired_orders()
RETURNS INTEGER AS $$
DECLARE
  cancelled_count INTEGER;
BEGIN
  -- First release any expired active reservations
  PERFORM public.release_expired_reservations();

  -- Cancel orders that:
  -- 1. Have payment_status = 'pending'
  -- 2. Have NO active reservations left (all expired/released)
  -- 3. Were created more than 35 minutes ago (buffer beyond 30-min TTL)
  UPDATE public.orders
  SET
    status = 'cancelled',
    payment_status = 'cancelled'
  WHERE
    payment_status = 'pending'
    AND created_at < now() - interval '35 minutes'
    AND NOT EXISTS (
      SELECT 1 FROM public.stock_reservations sr
      WHERE sr.order_id = orders.id AND sr.status = 'active'
    );

  GET DIAGNOSTICS cancelled_count = ROW_COUNT;
  RETURN cancelled_count;
END;
$$ LANGUAGE plpgsql
SET search_path = public;
