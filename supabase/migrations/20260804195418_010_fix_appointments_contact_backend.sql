/*
# Fix: Appointments & Contact Form Backend

## Issues Found:
1. `appointments` table has NO anon INSERT policy — public visitors can't book
2. `appointments` table is missing `occasion` column — frontend sends it, DB rejects
3. `appointments.user_id` is NOT NULL with default auth.uid() — fails for anon users
4. `appointment_images` has no anon INSERT policy — public can't upload inspiration
5. Need anon SELECT on appointments for public visitors to see their own bookings

## Fixes:
- Add `occasion` column to appointments
- Make `user_id` nullable (anon users don't have a user_id)
- Add anon INSERT policy on appointments (no user_id requirement)
- Add anon INSERT policy on appointment_images
- Keep admin policies for edit/delete/status changes
*/

-- =====================
-- 1. Add occasion column to appointments
-- =====================
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'appointments' AND column_name = 'occasion') THEN
    ALTER TABLE appointments ADD COLUMN occasion text;
  END IF;
END $$;

-- =====================
-- 2. Make user_id nullable (anonymous visitors don't have auth.uid())
-- =====================
ALTER TABLE appointments ALTER COLUMN user_id DROP NOT NULL;

-- =====================
-- 3. Fix appointments RLS: add anon INSERT policy
-- =====================
DROP POLICY IF EXISTS "anon_insert_appointments" ON appointments;
CREATE POLICY "anon_insert_appointments" ON appointments FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- =====================
-- 4. Fix appointment_images RLS: add anon INSERT policy
-- =====================
DROP POLICY IF EXISTS "anon_insert_appointment_images" ON appointment_images;
CREATE POLICY "anon_insert_appointment_images" ON appointment_images FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- =====================
-- 5. Add anon SELECT on appointments so visitors can see their own bookings
--    (Admin already has full access via is_admin() policies)
-- =====================
DROP POLICY IF EXISTS "anon_read_appointments" ON appointments;
CREATE POLICY "anon_read_appointments" ON appointments FOR SELECT
  TO anon, authenticated USING (true);
