-- ==============================================================================
-- Motorsport Website & CMS — Row-Level Security & Storage Policies
-- Version: 202612290002
-- ==============================================================================

-- Trusted admin check helper (SECURITY DEFINER with locked search_path)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    WHERE ap.user_id = auth.uid()
      AND ap.role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- ------------------------------------------------------------------------------
-- Enable RLS on EVERY application table
-- ------------------------------------------------------------------------------
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- admin_profiles: strictly private, NO self-escalation / client writes
-- Provision admins exclusively via Supabase Dashboard SQL / service_role.
-- ------------------------------------------------------------------------------
CREATE POLICY admin_profiles_select_own
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- No INSERT/UPDATE/DELETE policies for anon or authenticated users.

-- ------------------------------------------------------------------------------
-- drivers: anon reads published only; admins have full CRUD
-- ------------------------------------------------------------------------------
CREATE POLICY drivers_select_public
  ON public.drivers FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_admin());

CREATE POLICY drivers_admin_insert
  ON public.drivers FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY drivers_admin_update
  ON public.drivers FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY drivers_admin_delete
  ON public.drivers FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- events: anon reads published only; admins have full CRUD
-- ------------------------------------------------------------------------------
CREATE POLICY events_select_public
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_admin());

CREATE POLICY events_admin_insert
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY events_admin_update
  ON public.events FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY events_admin_delete
  ON public.events FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- results: anon reads ONLY when BOTH result AND parent event are published
-- ------------------------------------------------------------------------------
CREATE POLICY results_select_public
  ON public.results FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      publication_status = 'published'
      AND EXISTS (
        SELECT 1
        FROM public.events e
        WHERE e.id = results.event_id
          AND e.publication_status = 'published'
      )
    )
  );

CREATE POLICY results_admin_insert
  ON public.results FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY results_admin_update
  ON public.results FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY results_admin_delete
  ON public.results FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- media: anon reads published only; admins have full CRUD
-- ------------------------------------------------------------------------------
CREATE POLICY media_select_public
  ON public.media FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_admin());

CREATE POLICY media_admin_insert
  ON public.media FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY media_admin_update
  ON public.media FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY media_admin_delete
  ON public.media FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- articles: anon reads published articles whose published_at has arrived
-- ------------------------------------------------------------------------------
CREATE POLICY articles_select_public
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      publication_status = 'published'
      AND (published_at IS NULL OR published_at <= now())
    )
  );

CREATE POLICY articles_admin_insert
  ON public.articles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY articles_admin_update
  ON public.articles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY articles_admin_delete
  ON public.articles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- enquiries: NO anonymous SELECT or INSERT; inserts occur via server endpoint
-- using service_role after Zod validation + honeypot + rate limiting.
-- ------------------------------------------------------------------------------
CREATE POLICY enquiries_admin_select
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY enquiries_admin_update
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY enquiries_admin_delete
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- site_settings: public reads is_public = true ONLY; admins read/write all
-- ------------------------------------------------------------------------------
CREATE POLICY site_settings_select_public
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR public.is_admin());

CREATE POLICY site_settings_admin_insert
  ON public.site_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY site_settings_admin_update
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- Storage buckets: public-media (published only) & private-media (draft/admin)
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-media', 'public-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('private-media', 'private-media', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- public-media: anyone reads, admins upload/update/delete
CREATE POLICY storage_public_media_read
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'public-media');

CREATE POLICY storage_public_media_admin_write
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'public-media' AND public.is_admin());

CREATE POLICY storage_public_media_admin_update
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'public-media' AND public.is_admin());

CREATE POLICY storage_public_media_admin_delete
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'public-media' AND public.is_admin());

-- private-media: admins ONLY for all operations
CREATE POLICY storage_private_media_admin_all
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'private-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'private-media' AND public.is_admin());
