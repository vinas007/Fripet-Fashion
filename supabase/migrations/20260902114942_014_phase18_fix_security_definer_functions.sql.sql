/*
# Phase 18 — Fix SECURITY DEFINER function vulnerabilities

1. is_admin() — Switch to SECURITY INVOKER. It only reads auth.jwt(), which is
   available to the caller, so no elevated privileges are needed. Eliminates
   the SECURITY DEFINER surface entirely.

2. admin_exists() — Keep SECURITY DEFINER (must read auth.users), but REVOKE
   EXECUTE from anon. The login page already handles RPC errors by defaulting
   to adminExists=true, so the initial-admin setup form stays hidden if the
   call fails.

3. promote_initial_admin() — Keep SECURITY DEFINER (must write auth.users),
   REVOKE from anon, keep authenticated (needed for initial setup flow).

4. generate_confirmation_code() — Add SET search_path = public (fixes mutable
   search_path finding). REVOKE from anon, keep authenticated (needed as the
   DEFAULT on appointments.confirmation_code when users book).
*/

-- ============================================================
-- 1. is_admin() → SECURITY INVOKER
-- ============================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM public;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- ============================================================
-- 2. admin_exists() → SECURITY DEFINER, revoke anon
-- ============================================================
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

REVOKE EXECUTE ON FUNCTION public.admin_exists() FROM public;
REVOKE EXECUTE ON FUNCTION public.admin_exists() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO authenticated;

-- ============================================================
-- 3. promote_initial_admin() → SECURITY DEFINER, revoke anon
-- ============================================================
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

REVOKE EXECUTE ON FUNCTION public.promote_initial_admin() FROM public;
REVOKE EXECUTE ON FUNCTION public.promote_initial_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.promote_initial_admin() TO authenticated;

-- ============================================================
-- 4. generate_confirmation_code() → add SET search_path, revoke anon
-- ============================================================
CREATE OR REPLACE FUNCTION generate_confirmation_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seq_val bigint;
  random_part text;
BEGIN
  SELECT nextval('appointment_confirmation_seq') INTO seq_val;
  random_part := substr(md5(random()::text || seq_val::text), 1, 4);
  RETURN 'FRP-' || upper(random_part) || lpad((seq_val % 1000)::text, 2, '0');
END;
$$;

REVOKE EXECUTE ON FUNCTION generate_confirmation_code() FROM public;
REVOKE EXECUTE ON FUNCTION generate_confirmation_code() FROM anon;
GRANT EXECUTE ON FUNCTION generate_confirmation_code() TO authenticated;