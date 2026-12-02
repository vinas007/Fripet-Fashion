-- Fix RLS policy for contact_submissions table
-- The previous policy had WITH CHECK (true) which allowed unrestricted access

-- Drop the insecure policy
DROP POLICY IF EXISTS insert_contact ON contact_submissions;

-- Create a secure INSERT policy with validation
-- This ensures that required fields (name, email, message) are actually provided
CREATE POLICY "insert_contact_validated" ON contact_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    -- Ensure required fields are not null or empty
    name IS NOT NULL 
    AND length(trim(name)) > 0
    AND email IS NOT NULL 
    AND length(trim(email)) > 0
    AND message IS NOT NULL 
    AND length(trim(message)) > 0
    -- Basic email format validation
    AND email ~* '^[^@]+@[^@]+\.[^@]+$'
  );