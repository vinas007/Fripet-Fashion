/*
# Phase 17 — Add WhatsApp number to homepage_settings

1. Modified Tables
- `homepage_settings`: add `whatsapp_number` text column (nullable) for the business WhatsApp contact.

2. Security
- No new tables. Existing RLS policies on `homepage_settings` remain unchanged.
*/

ALTER TABLE homepage_settings ADD COLUMN IF NOT EXISTS whatsapp_number text;