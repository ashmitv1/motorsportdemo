-- ==============================================================================
-- RLS & Constraint Verification Script (Run in staging/local Supabase only)
-- Verifies that anonymous users cannot access drafts, private settings,
-- enquiries, or results of unpublished parent events.
-- ==============================================================================

-- 1. Check RLS is enabled on all 8 tables
SELECT relname AS table_name, relrowsecurity AS rls_enabled
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND relname IN (
    'admin_profiles', 'drivers', 'events', 'results',
    'media', 'articles', 'enquiries', 'site_settings'
  )
ORDER BY relname;

-- 2. Verify policies exist for each table
SELECT tablename, policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. Manual negative tests (run under SET LOCAL ROLE anon; inside a transaction):
-- BEGIN;
--   SET LOCAL ROLE anon;
--   SELECT count(*) FROM public.enquiries;          -- MUST return 0 rows (or permission error)
--   SELECT count(*) FROM public.admin_profiles;     -- MUST return 0 rows
--   SELECT count(*) FROM public.drivers WHERE publication_status <> 'published'; -- MUST be 0
--   SELECT count(*) FROM public.events WHERE publication_status <> 'published';  -- MUST be 0
--   SELECT count(*) FROM public.articles WHERE publication_status <> 'published';-- MUST be 0
--   SELECT count(*) FROM public.site_settings WHERE is_public = false;           -- MUST be 0
--   INSERT INTO public.enquiries (type, name, email, message)
--     VALUES ('general', 'Test', 't@example.com', 'Direct anon insert attempt'); -- MUST FAIL
-- ROLLBACK;
