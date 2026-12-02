/*
# Design Manager Schema

1. New Columns on `products`
- `occasion` (text) — the event/setting the design is intended for (e.g. Wedding, Corporate).
- `designer_notes` (text) — internal notes from the designer about the piece.
- `status` (text, default 'published') — publication state: 'draft', 'published', or 'hidden'.
  - 'published' replaces the legacy meaning of active=true for public visibility.
  - 'hidden' keeps the row in the DB but hides it from the public site.
- `hall_of_masterpieces` (boolean, default false) — flags the design for the homepage "Hall of Masterpieces" section.

2. Backfill
- Existing rows get status='published' so nothing currently visible disappears.

3. Security
- Re-enable authenticated write access for `products` so the FRIPET Studio admin can create, edit, and delete designs.
  - Four verb-specific policies (SELECT/INSERT/UPDATE/DELETE) scoped TO authenticated.
  - Public (anon) read remains available only for published designs via the existing public_read_products policy is left untouched; a new anon SELECT policy restricts anon reads to status='published' so drafts/hidden designs never leak to the public site.
- Index on `status` for faster public filtering.

4. Notes
- No data is dropped or renamed. `active` column is left in place for backwards compatibility; the public site queries already filter on active=true, and the new anon policy additionally enforces status='published'.
- `hall_of_masterpieces` is independent of `featured` (homepage featured grid) so the Hall of Masterpieces section can be curated separately.
*/

-- Add new columns to products
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS occasion text,
  ADD COLUMN IF NOT EXISTS designer_notes text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS hall_of_masterpieces boolean NOT NULL DEFAULT false;

-- Backfill existing rows so currently-visible products stay visible
UPDATE products SET status = 'published' WHERE status IS NULL OR status = '';

-- Add a CHECK constraint on status to keep values valid
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_status_check'
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT products_status_check
      CHECK (status IN ('draft', 'published', 'hidden'));
  END IF;
END $$;

-- Index for status filtering
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- Tighten anon read: only published designs are public
-- (authenticated admins can still see all via the new authenticated policies below)
DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT
  TO anon USING (status = 'published' AND active = true);

-- Authenticated admin read: can see every design regardless of status
DROP POLICY IF EXISTS "admin_read_products" ON products;
CREATE POLICY "admin_read_products" ON products FOR SELECT
  TO authenticated USING (true);

-- Authenticated admin insert
DROP POLICY IF EXISTS "admin_insert_products" ON products;
CREATE POLICY "admin_insert_products" ON products FOR INSERT
  TO authenticated WITH CHECK (true);

-- Authenticated admin update
DROP POLICY IF EXISTS "admin_update_products" ON products;
CREATE POLICY "admin_update_products" ON products FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

-- Authenticated admin delete
DROP POLICY IF EXISTS "admin_delete_products" ON products;
CREATE POLICY "admin_delete_products" ON products FOR DELETE
  TO authenticated USING (true);
