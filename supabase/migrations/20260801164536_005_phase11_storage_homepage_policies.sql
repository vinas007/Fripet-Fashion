/*
# FRIPET Phase 11 — Storage Buckets, Homepage Settings, and Admin Policies

1. New Tables
- `homepage_settings` — singleton row (id=1) with editable homepage content:
  hero_title, hero_subtitle, hero_image, featured_collection_id, featured_masterpiece_id,
  contact_phone, contact_email, contact_address, business_hours, updated_at.

2. Storage Buckets (public read, authenticated write)
- `design-images`, `hero-images`, `collection-images`

3. Security
- homepage_settings: public read, authenticated write.
- Storage: public read, authenticated upload/update/delete per bucket.
- Admin read/write on appointments, contact_submissions, collections, fabrics, portfolio, testimonials.
*/

-- ============================================================
-- HOMEPAGE SETTINGS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS homepage_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title text NOT NULL DEFAULT 'Every Stitch Tells Your Story',
  hero_subtitle text NOT NULL DEFAULT 'Experience bespoke tailoring and modern African luxury crafted with precision, passion, and timeless elegance.',
  hero_image text,
  featured_collection_id uuid REFERENCES collections(id) ON DELETE SET NULL,
  featured_masterpiece_id uuid REFERENCES products(id) ON DELETE SET NULL,
  contact_phone text NOT NULL DEFAULT '+234 706 183 3725',
  contact_email text NOT NULL DEFAULT 'Info@FRIPETFashion.com.ng',
  contact_address text NOT NULL DEFAULT '12 Adeola Odeku Street, Victoria Island, Lagos, Nigeria',
  business_hours text NOT NULL DEFAULT 'Mon - Sat: 9:00 AM - 7:00 PM',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE homepage_settings ENABLE ROW LEVEL SECURITY;

INSERT INTO homepage_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_read_homepage_settings" ON homepage_settings;
CREATE POLICY "public_read_homepage_settings" ON homepage_settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_insert_homepage_settings" ON homepage_settings FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_update_homepage_settings" ON homepage_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_delete_homepage_settings" ON homepage_settings FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('design-images', 'design-images', true),
  ('hero-images', 'hero-images', true),
  ('collection-images', 'collection-images', true)
ON CONFLICT (id) DO NOTHING;

-- design-images
DROP POLICY IF EXISTS "public_read_design_images" ON storage.objects;
CREATE POLICY "public_read_design_images" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'design-images');

DROP POLICY IF EXISTS "auth_upload_design_images" ON storage.objects;
CREATE POLICY "auth_upload_design_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'design-images');

DROP POLICY IF EXISTS "auth_update_design_images" ON storage.objects;
CREATE POLICY "auth_update_design_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'design-images') WITH CHECK (bucket_id = 'design-images');

DROP POLICY IF EXISTS "auth_delete_design_images" ON storage.objects;
CREATE POLICY "auth_delete_design_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'design-images');

-- hero-images
DROP POLICY IF EXISTS "public_read_hero_images" ON storage.objects;
CREATE POLICY "public_read_hero_images" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'hero-images');

DROP POLICY IF EXISTS "auth_upload_hero_images" ON storage.objects;
CREATE POLICY "auth_upload_hero_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'hero-images');

DROP POLICY IF EXISTS "auth_update_hero_images" ON storage.objects;
CREATE POLICY "auth_update_hero_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'hero-images') WITH CHECK (bucket_id = 'hero-images');

DROP POLICY IF EXISTS "auth_delete_hero_images" ON storage.objects;
CREATE POLICY "auth_delete_hero_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'hero-images');

-- collection-images
DROP POLICY IF EXISTS "public_read_collection_images" ON storage.objects;
CREATE POLICY "public_read_collection_images" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'collection-images');

DROP POLICY IF EXISTS "auth_upload_collection_images" ON storage.objects;
CREATE POLICY "auth_upload_collection_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'collection-images');

DROP POLICY IF EXISTS "auth_update_collection_images" ON storage.objects;
CREATE POLICY "auth_update_collection_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'collection-images') WITH CHECK (bucket_id = 'collection-images');

DROP POLICY IF EXISTS "auth_delete_collection_images" ON storage.objects;
CREATE POLICY "auth_delete_collection_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'collection-images');

-- ============================================================
-- APPOINTMENTS — Admin Read/Update/Delete
-- ============================================================

DROP POLICY IF EXISTS "admin_read_appointments" ON appointments;
CREATE POLICY "admin_read_appointments" ON appointments FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_appointments" ON appointments;
CREATE POLICY "admin_update_appointments" ON appointments FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_appointments" ON appointments;
CREATE POLICY "admin_delete_appointments" ON appointments FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- CONTACT SUBMISSIONS — Admin Read/Update/Delete
-- ============================================================

DROP POLICY IF EXISTS "read_contact_submissions" ON contact_submissions;
DROP POLICY IF EXISTS "admin_read_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_read_contact_submissions" ON contact_submissions FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_update_contact_submissions" ON contact_submissions FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_delete_contact_submissions" ON contact_submissions FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- COLLECTIONS — Admin Write
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_collections" ON collections;
CREATE POLICY "admin_insert_collections" ON collections FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_collections" ON collections;
CREATE POLICY "admin_update_collections" ON collections FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_collections" ON collections;
CREATE POLICY "admin_delete_collections" ON collections FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- FABRICS — Admin Write
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_fabrics" ON fabrics;
CREATE POLICY "admin_insert_fabrics" ON fabrics FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_fabrics" ON fabrics;
CREATE POLICY "admin_update_fabrics" ON fabrics FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_fabrics" ON fabrics;
CREATE POLICY "admin_delete_fabrics" ON fabrics FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- PORTFOLIO — Admin Write
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_portfolio" ON portfolio_items;
CREATE POLICY "admin_insert_portfolio" ON portfolio_items FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_portfolio" ON portfolio_items;
CREATE POLICY "admin_update_portfolio" ON portfolio_items FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_portfolio" ON portfolio_items;
CREATE POLICY "admin_delete_portfolio" ON portfolio_items FOR DELETE
  TO authenticated USING (true);

-- ============================================================
-- TESTIMONIALS — Admin Write
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials" ON testimonials FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials" ON testimonials FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "admin_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials" ON testimonials FOR DELETE
  TO authenticated USING (true);
