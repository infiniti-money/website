-- Staging proposal only. Do not execute against production without approved backup.
CREATE INDEX IF NOT EXISTS idx_orders_recent ON orders(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_orders_owner_recent ON orders(user_id,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status_recent ON orders(status,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_recent ON bookings(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_owner_recent ON bookings(user_id,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status_recent ON bookings(status,created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_products_active_category_price ON products(active,category,price,id);
CREATE INDEX IF NOT EXISTS idx_orders_report_day ON orders(date(created_at,'+7 hours'));
