/*
# FRIPET Studio 2.0 - Additional Fields

1. Products Table - New Columns
- `video_url` (text, nullable) — Optional video showcase URL for a design
- `seo_title` (text, nullable) — Custom SEO title for search engines
- `seo_description` (text, nullable) — Custom SEO meta description

2. Homepage Settings Table - New Columns
- `logo_url` (text, nullable) — Brand logo URL
- `social_facebook` (text, nullable) — Facebook page URL
- `social_instagram` (text, nullable) — Instagram profile URL
- `social_twitter` (text, nullable) — Twitter/X profile URL
- `seo_title` (text, nullable) — Default SEO title for the homepage
- `seo_description` (text, nullable) — Default SEO meta description
- `seo_keywords` (text, nullable) — Comma-separated SEO keywords

3. Security
- No new tables created; existing RLS policies remain unchanged.
- All new columns are nullable with no defaults, so existing rows are unaffected.
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'video_url') THEN
    ALTER TABLE products ADD COLUMN video_url text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'seo_title') THEN
    ALTER TABLE products ADD COLUMN seo_title text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'seo_description') THEN
    ALTER TABLE products ADD COLUMN seo_description text;
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'logo_url') THEN
    ALTER TABLE homepage_settings ADD COLUMN logo_url text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'social_facebook') THEN
    ALTER TABLE homepage_settings ADD COLUMN social_facebook text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'social_instagram') THEN
    ALTER TABLE homepage_settings ADD COLUMN social_instagram text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'social_twitter') THEN
    ALTER TABLE homepage_settings ADD COLUMN social_twitter text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'seo_title') THEN
    ALTER TABLE homepage_settings ADD COLUMN seo_title text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'seo_description') THEN
    ALTER TABLE homepage_settings ADD COLUMN seo_description text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_settings' AND column_name = 'seo_keywords') THEN
    ALTER TABLE homepage_settings ADD COLUMN seo_keywords text;
  END IF;
END $$;
