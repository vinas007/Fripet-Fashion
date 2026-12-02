/*
# Fix RLS Security Policies

1. Security Issues Fixed
- Removed `auth_manage_*` policies that allowed unrestricted ALL access for authenticated users
- These policies (for collections, products, product_images, fabrics, portfolio_items, testimonials) were too permissive
- Without an admin system, authenticated users should not have write access to public content tables

2. Policy Changes
- `collections`: Removed auth_manage_collections, keeping only public read
- `products`: Removed auth_manage_products, keeping only public read
- `product_images`: Removed auth_manage_product_images, keeping only public read
- `fabrics`: Removed auth_manage_fabrics, keeping only public read
- `portfolio_items`: Removed auth_manage_portfolio, keeping only public read
- `testimonials`: Removed auth_manage_testimonials, keeping only public read
- `contact_submissions`: Keeping insert_contact as it's intentionally public for form submissions, but adding documentation

3. Notes
- Public content tables (collections, products, etc.) are now read-only for all users
- Contact submissions remain open for INSERT from anyone (required for contact form)
- Admin operations would need to be done via Supabase dashboard or with service role key
*/

-- Drop overly permissive auth_manage policies
DROP POLICY IF EXISTS "auth_manage_collections" ON collections;
DROP POLICY IF EXISTS "auth_manage_products" ON products;
DROP POLICY IF EXISTS "auth_manage_product_images" ON product_images;
DROP POLICY IF EXISTS "auth_manage_fabrics" ON fabrics;
DROP POLICY IF EXISTS "auth_manage_portfolio" ON portfolio_items;
DROP POLICY IF EXISTS "auth_manage_testimonials" ON testimonials;

-- Recreate contact_submissions insert policy with clear documentation
-- This is intentionally open because the contact form needs to accept submissions from unauthenticated users
DROP POLICY IF EXISTS "insert_contact" ON contact_submissions;
CREATE POLICY "insert_contact" ON contact_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Add read policy for contact_submissions - only for authenticated users to read their own if needed
-- No public read access for contact submissions (sensitive data)
DROP POLICY IF EXISTS "read_contact_submissions" ON contact_submissions;
CREATE POLICY "read_contact_submissions" ON contact_submissions FOR SELECT
  TO authenticated
  USING (false);

-- Ensure all public content tables have proper read-only access
-- These should have been created from the original migration but we verify here

-- Collections: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'collections' AND policyname = 'public_read_collections'
  ) THEN
    CREATE POLICY "public_read_collections" ON collections FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;

-- Products: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'public_read_products'
  ) THEN
    CREATE POLICY "public_read_products" ON products FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;

-- Product images: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'product_images' AND policyname = 'public_read_product_images'
  ) THEN
    CREATE POLICY "public_read_product_images" ON product_images FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;

-- Fabrics: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'fabrics' AND policyname = 'public_read_fabrics'
  ) THEN
    CREATE POLICY "public_read_fabrics" ON fabrics FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;

-- Portfolio: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'portfolio_items' AND policyname = 'public_read_portfolio'
  ) THEN
    CREATE POLICY "public_read_portfolio" ON portfolio_items FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;

-- Testimonials: public read only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'testimonials' AND policyname = 'public_read_testimonials'
  ) THEN
    CREATE POLICY "public_read_testimonials" ON testimonials FOR SELECT
      TO anon, authenticated USING (true);
  END IF;
END $$;
