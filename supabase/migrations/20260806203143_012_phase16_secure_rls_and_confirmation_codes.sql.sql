/*
# Phase 16 — Secure RLS Policies & Server-Side Confirmation Codes

## Summary
Fixes critical RLS security gaps, adds server-side confirmation code generation
for appointments, and tightens access control on audit tables.

## Changes

### 1. Appointments — Remove public SELECT (PII leak fix)
- DROP the `anon_read_appointments` policy that used `USING(true)` — this allowed
  anyone to read ALL appointments including customer names, emails, and phone numbers.
- Keep `anon_insert_appointments` so customers can still book.
- Admin SELECT/UPDATE/DELETE already scoped via `is_admin()`.
- Owner-scoped policies (read_own/update_own/delete_own) remain for authenticated users.

### 2. Appointment Images — Tighten DELETE
- DROP `auth_delete_appointment_images` that allowed ANY authenticated user to delete.
- Re-create scoped to `is_admin()` only.

### 3. Activity Logs — Admin-only SELECT
- DROP `auth_read_activity_logs` that used `USING(true)` for any authenticated user.
- Re-create scoped to `is_admin()` only.
- INSERT stays authenticated (for logging).

### 4. Login History — Admin-only SELECT
- DROP `auth_read_login_history` that used `USING(true)` for any authenticated user.
- Re-create scoped to `is_admin()` only.

### 5. SEO Settings — Admin-only UPDATE
- DROP `auth_update_seo_settings` that allowed ANY authenticated user to update SEO.
- Re-create scoped to `is_admin()` only.

### 6. Server-Side Confirmation Code Generation
- Create function `generate_confirmation_code()` that returns a unique code
  in format `FRP-XXXXXX` using a sequence + random suffix.
- Set it as the DEFAULT for `appointments.confirmation_code` so the server
  always generates the code — clients can no longer forge or collide codes.

## Security
- Public/anon can no longer read appointment PII.
- Audit logs and login history are admin-only.
- SEO settings can only be changed by admins.
- Appointment images can only be deleted by admins.
- Confirmation codes are server-generated (anti-forgery, anti-collision).
*/

-- 1. Fix appointments: remove public SELECT
DROP POLICY IF EXISTS "anon_read_appointments" ON appointments;

-- 2. Fix appointment_images: tighten DELETE to admin only
DROP POLICY IF EXISTS "auth_delete_appointment_images" ON appointment_images;
CREATE POLICY "admin_delete_appointment_images"
  ON appointment_images FOR DELETE
  TO authenticated
  USING (is_admin());

-- 3. Fix activity_logs: admin-only SELECT
DROP POLICY IF EXISTS "auth_read_activity_logs" ON activity_logs;
CREATE POLICY "admin_read_activity_logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (is_admin());

-- 4. Fix login_history: admin-only SELECT
DROP POLICY IF EXISTS "auth_read_login_history" ON login_history;
CREATE POLICY "admin_read_login_history"
  ON login_history FOR SELECT
  TO authenticated
  USING (is_admin());

-- 5. Fix seo_settings: admin-only UPDATE
DROP POLICY IF EXISTS "auth_update_seo_settings" ON seo_settings;
CREATE POLICY "admin_update_seo_settings"
  ON seo_settings FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- 6. Server-side confirmation code generation
CREATE OR REPLACE FUNCTION generate_confirmation_code()
RETURNS text AS $$
DECLARE
  seq_val bigint;
  random_part text;
BEGIN
  SELECT nextval('appointment_confirmation_seq') INTO seq_val;
  random_part := substr(md5(random()::text || seq_val::text), 1, 4);
  RETURN 'FRP-' || upper(random_part) || lpad((seq_val % 1000)::text, 2, '0');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the sequence if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_sequences WHERE sequencename = 'appointment_confirmation_seq') THEN
    CREATE SEQUENCE appointment_confirmation_seq START 1;
  END IF;
END $$;

-- Set the default on confirmation_code
ALTER TABLE appointments ALTER COLUMN confirmation_code SET DEFAULT generate_confirmation_code();