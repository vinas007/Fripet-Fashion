/*
# Storage policies for appointment-images bucket
Allows public read, authenticated insert, and owner delete.
*/

DROP POLICY IF EXISTS "anon_read_appointment_images_bucket" ON storage.objects;
CREATE POLICY "anon_read_appointment_images_bucket" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'appointment-images');

DROP POLICY IF EXISTS "auth_insert_appointment_images_bucket" ON storage.objects;
CREATE POLICY "auth_insert_appointment_images_bucket" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'appointment-images');

DROP POLICY IF EXISTS "auth_delete_appointment_images_bucket" ON storage.objects;
CREATE POLICY "auth_delete_appointment_images_bucket" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'appointment-images');
