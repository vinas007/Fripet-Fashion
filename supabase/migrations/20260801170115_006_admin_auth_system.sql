/*
# Admin Authentication System

1. New Functions
- `is_admin()` — Returns true if the current JWT has `app_metadata.role = 'admin'`.
  Used in all admin RLS policies so only admin users can manage content.
  SECURITY DEFINER, immutable, safe search_path.
- `admin_exists()` — Returns true if any user in `auth.users` has `role = 'admin'`
  in their `raw_app_meta_data`. Callable by anon (the login page checks this before
  anyone signs in, to decide whether to show the initial-admin setup form).
- `promote_initial_admin()` — Promotes the calling authenticated user to admin
  by setting `raw_app_meta_data.role = 'admin'`. Refuses if an admin already
  exists, making it a one-time-only operation. Callable by authenticated only.

2. Security Changes (RLS Policy Tightening)
- ALL admin management policies (previously `USING (true)` for any authenticated
  user) are replaced with `USING (is_admin())` so only actual admins can
  create/update/delete content.
- Affected tables: products, appointments, contact_submissions, collections,
  fabrics, portfolio_items, testimonials, homepage_settings.
- Storage bucket write policies (design-images, hero-images, collection-images)
  tightened to require `is_admin()`.
- Public read policies remain unchanged (anon can still read published content).
- Owner-scoped policies (user_measurements, cart_items, favorites, orders) remain
  unchanged.

3. Important Notes
- `raw_app_meta_data` is user-immutable (unlike `raw_user_meta_data`), so users
  cannot self-promote by editing their profile metadata.
- After the first admin is created, `promote_initial_admin()` always refuses,
  effectively disabling public registration as an admin path.
- Even if a visitor signs up via the Supabase API directly, they will NOT have
  the admin role and cannot access any admin operations.
- The frontend removes the public sign-up form after an admin exists.
*/

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- is_admin(): check if current JWT has admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- admin_exists(): check if any admin user exists (callable by anon)
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE (raw_app_meta_data ->> 'role') = 'admin'
  );
$$;

-- promote_initial_admin(): one-time promotion of calling user to admin
CREATE OR REPLACE FUNCTION public.promote_initial_admin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count int;
  calling_uid uuid := auth.uid();
BEGIN
  IF calling_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'You must be signed in.');
  END IF;

  SELECT count(*) INTO admin_count
  FROM auth.users
  WHERE (raw_app_meta_data ->> 'role') = 'admin';

  IF admin_count > 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'An administrator account already exists.');
  END IF;

  UPDATE auth.users
  SET raw_app_meta_data =
      COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
  WHERE id = calling_uid;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- Grant execute permissions
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM public;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.admin_exists() FROM public;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.promote_initial_admin() FROM public;
GRANT EXECUTE ON FUNCTION public.promote_initial_admin() TO authenticated;

-- ============================================================
-- PRODUCTS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_read_products" ON products;
CREATE POLICY "admin_read_products" ON products FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "admin_insert_products" ON products;
CREATE POLICY "admin_insert_products" ON products FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_products" ON products;
CREATE POLICY "admin_update_products" ON products FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_products" ON products;
CREATE POLICY "admin_delete_products" ON products FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- APPOINTMENTS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_read_appointments" ON appointments;
CREATE POLICY "admin_read_appointments" ON appointments FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "admin_update_appointments" ON appointments;
CREATE POLICY "admin_update_appointments" ON appointments FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_appointments" ON appointments;
CREATE POLICY "admin_delete_appointments" ON appointments FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- CONTACT SUBMISSIONS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_read_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_read_contact_submissions" ON contact_submissions FOR SELECT
  TO authenticated USING (is_admin());

DROP POLICY IF EXISTS "admin_update_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_update_contact_submissions" ON contact_submissions FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_contact_submissions" ON contact_submissions;
CREATE POLICY "admin_delete_contact_submissions" ON contact_submissions FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- COLLECTIONS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_collections" ON collections;
CREATE POLICY "admin_insert_collections" ON collections FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_collections" ON collections;
CREATE POLICY "admin_update_collections" ON collections FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_collections" ON collections;
CREATE POLICY "admin_delete_collections" ON collections FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- FABRICS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_fabrics" ON fabrics;
CREATE POLICY "admin_insert_fabrics" ON fabrics FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_fabrics" ON fabrics;
CREATE POLICY "admin_update_fabrics" ON fabrics FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_fabrics" ON fabrics;
CREATE POLICY "admin_delete_fabrics" ON fabrics FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- PORTFOLIO ITEMS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_portfolio" ON portfolio_items;
CREATE POLICY "admin_insert_portfolio" ON portfolio_items FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_portfolio" ON portfolio_items;
CREATE POLICY "admin_update_portfolio" ON portfolio_items FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_portfolio" ON portfolio_items;
CREATE POLICY "admin_delete_portfolio" ON portfolio_items FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- TESTIMONIALS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials" ON testimonials FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials" ON testimonials FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials" ON testimonials FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- HOMEPAGE SETTINGS — Tighten admin policies to is_admin()
-- ============================================================

DROP POLICY IF EXISTS "admin_insert_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_insert_homepage_settings" ON homepage_settings FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_update_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_update_homepage_settings" ON homepage_settings FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "admin_delete_homepage_settings" ON homepage_settings;
CREATE POLICY "admin_delete_homepage_settings" ON homepage_settings FOR DELETE
  TO authenticated USING (is_admin());

-- ============================================================
-- STORAGE — Tighten write policies to is_admin()
-- ============================================================

-- design-images
DROP POLICY IF EXISTS "auth_upload_design_images" ON storage.objects;
CREATE POLICY "auth_upload_design_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'design-images' AND is_admin());

DROP POLICY IF EXISTS "auth_update_design_images" ON storage.objects;
CREATE POLICY "auth_update_design_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'design-images' AND is_admin())
  WITH CHECK (bucket_id = 'design-images' AND is_admin());

DROP POLICY IF EXISTS "auth_delete_design_images" ON storage.objects;
CREATE POLICY "auth_delete_design_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'design-images' AND is_admin());

-- hero-images
DROP POLICY IF EXISTS "auth_upload_hero_images" ON storage.objects;
CREATE POLICY "auth_upload_hero_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'hero-images' AND is_admin());

DROP POLICY IF EXISTS "auth_update_hero_images" ON storage.objects;
CREATE POLICY "auth_update_hero_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'hero-images' AND is_admin())
  WITH CHECK (bucket_id = 'hero-images' AND is_admin());

DROP POLICY IF EXISTS "auth_delete_hero_images" ON storage.objects;
CREATE POLICY "auth_delete_hero_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'hero-images' AND is_admin());

-- collection-images
DROP POLICY IF EXISTS "auth_upload_collection_images" ON storage.objects;
CREATE POLICY "auth_upload_collection_images" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'collection-images' AND is_admin());

DROP POLICY IF EXISTS "auth_update_collection_images" ON storage.objects;
CREATE POLICY "auth_update_collection_images" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'collection-images' AND is_admin())
  WITH CHECK (bucket_id = 'collection-images' AND is_admin());

DROP POLICY IF EXISTS "auth_delete_collection_images" ON storage.objects;
CREATE POLICY "auth_delete_collection_images" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'collection-images' AND is_admin());
