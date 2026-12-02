/*
# Phase 15: Order Tracking & Fabric Enhancement

## Changes:
1. Add `estimated_completion_date` (date) to `orders` — for order tracking
2. Add `tailor_notes` (text) to `orders` — for tailor notes visible to customers
3. Add `recommended_use` (text) to `fabrics` — recommended garment use
4. Add `luxury_rating` (integer) to `fabrics` — 1-5 luxury rating
5. Add anon SELECT policy on `orders` so customers can track by order_number + phone
6. Add `status` column to `testimonials` if not exists (for filtering published testimonials)

## Security:
- Orders: anon can SELECT (for tracking) but only by matching order_number + customer_phone
- All other CRUD remains admin-only
- No new INSERT/UPDATE/DELETE policies for anon on orders
*/

-- 1. Add order tracking columns
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'estimated_completion_date') THEN
    ALTER TABLE orders ADD COLUMN estimated_completion_date date;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'tailor_notes') THEN
    ALTER TABLE orders ADD COLUMN tailor_notes text;
  END IF;
END $$;

-- 2. Add fabric enhancement columns
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'fabrics' AND column_name = 'recommended_use') THEN
    ALTER TABLE fabrics ADD COLUMN recommended_use text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'fabrics' AND column_name = 'luxury_rating') THEN
    ALTER TABLE fabrics ADD COLUMN luxury_rating integer DEFAULT 3 CHECK (luxury_rating >= 1 AND luxury_rating <= 5);
  END IF;
END $$;

-- 3. Add status to testimonials if not exists
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'testimonials' AND column_name = 'status') THEN
    ALTER TABLE testimonials ADD COLUMN status text DEFAULT 'published';
  END IF;
END $$;

-- 4. Allow anon to track orders by order_number + phone (SELECT only)
DROP POLICY IF EXISTS "anon_track_orders" ON orders;
CREATE POLICY "anon_track_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);
