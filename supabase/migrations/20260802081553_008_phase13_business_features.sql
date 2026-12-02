/*
# FRIPET Phase 13 - Business Features Schema

1. New Tables
- `blog_posts` — Articles, fashion tips, style guides, news with categories and draft/publish status
- `blog_categories` — Categories for blog posts
- `activity_logs` — Admin activity tracking for security audit
- `login_history` — Admin login attempts
- `seo_settings` — SEO metadata, Open Graph, Twitter cards, structured data, sitemap, robots
- `appointment_images` — Inspiration images uploaded during appointment booking

2. Modified Tables
- `appointments` — Added `preferred_style` (text) and `confirmation_code` (text) columns
- `testimonials` — Added `status` (text, default 'pending') column for approve/reject/feature/hide workflow

3. Security
- RLS enabled on all new tables with anon+authenticated policies (public read for published content, admin write)
- Activity logs and login history are admin-write only, admin-read only
*/

-- =====================
-- Blog Categories
-- =====================
CREATE TABLE IF NOT EXISTS blog_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_blog_categories" ON blog_categories;
CREATE POLICY "anon_read_blog_categories" ON blog_categories FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_blog_categories" ON blog_categories;
CREATE POLICY "auth_insert_blog_categories" ON blog_categories FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_blog_categories" ON blog_categories;
CREATE POLICY "auth_update_blog_categories" ON blog_categories FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_blog_categories" ON blog_categories;
CREATE POLICY "auth_delete_blog_categories" ON blog_categories FOR DELETE
  TO authenticated USING (true);

-- =====================
-- Blog Posts
-- =====================
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text NOT NULL,
  category_id uuid REFERENCES blog_categories(id) ON DELETE SET NULL,
  featured_image text,
  author text DEFAULT 'FRIPET Fashion',
  tags text[] DEFAULT '{}',
  status text DEFAULT 'draft',
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category_id);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_published_blog_posts" ON blog_posts;
CREATE POLICY "anon_read_published_blog_posts" ON blog_posts FOR SELECT
  TO anon, authenticated USING (status = 'published');

DROP POLICY IF EXISTS "auth_insert_blog_posts" ON blog_posts;
CREATE POLICY "auth_insert_blog_posts" ON blog_posts FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_update_blog_posts" ON blog_posts;
CREATE POLICY "auth_update_blog_posts" ON blog_posts FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_blog_posts" ON blog_posts;
CREATE POLICY "auth_delete_blog_posts" ON blog_posts FOR DELETE
  TO authenticated USING (true);

-- =====================
-- Appointment Images (inspiration uploads)
-- =====================
CREATE TABLE IF NOT EXISTS appointment_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments(id) ON DELETE CASCADE,
  url text NOT NULL,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE appointment_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_appointment_images" ON appointment_images;
CREATE POLICY "anon_read_appointment_images" ON appointment_images FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_appointment_images" ON appointment_images;
CREATE POLICY "auth_insert_appointment_images" ON appointment_images FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "auth_delete_appointment_images" ON appointment_images;
CREATE POLICY "auth_delete_appointment_images" ON appointment_images FOR DELETE
  TO authenticated USING (true);

-- =====================
-- Appointments: add preferred_style and confirmation_code
-- =====================
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'appointments' AND column_name = 'preferred_style') THEN
    ALTER TABLE appointments ADD COLUMN preferred_style text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'appointments' AND column_name = 'confirmation_code') THEN
    ALTER TABLE appointments ADD COLUMN confirmation_code text;
  END IF;
END $$;

-- =====================
-- Testimonials: add status column
-- =====================
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'testimonials' AND column_name = 'status') THEN
    ALTER TABLE testimonials ADD COLUMN status text DEFAULT 'pending';
  END IF;
END $$;

-- =====================
-- Activity Logs (admin audit trail)
-- =====================
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  user_email text,
  action text NOT NULL,
  entity_type text,
  entity_id text,
  details jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "auth_read_activity_logs" ON activity_logs;
CREATE POLICY "auth_read_activity_logs" ON activity_logs FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_activity_logs" ON activity_logs;
CREATE POLICY "auth_insert_activity_logs" ON activity_logs FOR INSERT
  TO authenticated WITH CHECK (true);

-- =====================
-- Login History
-- =====================
CREATE TABLE IF NOT EXISTS login_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  user_email text,
  success boolean DEFAULT true,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_history_created_at ON login_history(created_at DESC);

ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "auth_read_login_history" ON login_history;
CREATE POLICY "auth_read_login_history" ON login_history FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_login_history" ON login_history;
CREATE POLICY "auth_insert_login_history" ON login_history FOR INSERT
  TO authenticated WITH CHECK (true);

-- =====================
-- SEO Settings (singleton row, id=1)
-- =====================
CREATE TABLE IF NOT EXISTS seo_settings (
  id int PRIMARY KEY DEFAULT 1,
  site_title text,
  site_description text,
  og_title text,
  og_description text,
  og_image text,
  twitter_card text DEFAULT 'summary_large_image',
  twitter_title text,
  twitter_description text,
  twitter_image text,
  structured_data jsonb,
  sitemap_enabled boolean DEFAULT true,
  robots_txt text DEFAULT 'User-agent: *\nAllow: /',
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT seo_settings_single_row CHECK (id = 1)
);

INSERT INTO seo_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_seo_settings" ON seo_settings;
CREATE POLICY "anon_read_seo_settings" ON seo_settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_update_seo_settings" ON seo_settings;
CREATE POLICY "auth_update_seo_settings" ON seo_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);
