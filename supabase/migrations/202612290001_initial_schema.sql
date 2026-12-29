-- ==============================================================================
-- Motorsport Website & CMS — Initial Database Schema (SRD v1.0 Section 6)
-- Version: 202612290001
-- Notes:
--   * Strictly uses the 8 approved application tables (+ optional internal
--     rate_limits table if DB-backed rate limiting is enabled in production).
--   * All timestamps stored in UTC (timestamptz), presented in Asia/Kolkata.
--   * Development sample data lives separately in supabase/seed.sql.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------------------------
-- Enums
-- ------------------------------------------------------------------------------
CREATE TYPE public.publication_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE public.event_type AS ENUM ('championship', 'training');
CREATE TYPE public.event_status AS ENUM ('scheduled', 'ongoing', 'completed', 'postponed', 'cancelled');
CREATE TYPE public.media_type AS ENUM ('image', 'video');
CREATE TYPE public.article_category AS ENUM (
  'news',
  'race_report',
  'championship_update',
  'driver_announcement',
  'training_update'
);
CREATE TYPE public.enquiry_type AS ENUM ('general', 'b2b');
CREATE TYPE public.enquiry_status AS ENUM ('new', 'contacted', 'closed');

-- ------------------------------------------------------------------------------
-- Updated-at trigger helper
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 1. admin_profiles — Verified administrator identities and roles
-- ------------------------------------------------------------------------------
CREATE TABLE public.admin_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  display_name text NOT NULL CHECK (char_length(trim(display_name)) >= 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 2. drivers — Driver profiles and career information
-- ------------------------------------------------------------------------------
CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  photo_path text,
  biography text NOT NULL,
  career_summary text,
  category text NOT NULL,
  team text,
  achievements jsonb NOT NULL DEFAULT '[]'::jsonb,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  is_featured boolean NOT NULL DEFAULT false,
  publication_status public.publication_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_drivers_publication_sort ON public.drivers (publication_status, sort_order, name);
CREATE INDEX idx_drivers_category ON public.drivers (category);
CREATE INDEX idx_drivers_featured ON public.drivers (publication_status, is_featured) WHERE is_featured = true;

CREATE TRIGGER trg_drivers_updated_at
  BEFORE UPDATE ON public.drivers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. events — Championships and training programmes
-- ------------------------------------------------------------------------------
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (char_length(trim(title)) >= 3),
  type public.event_type NOT NULL,
  category text NOT NULL,
  start_at timestamptz NOT NULL,
  end_at timestamptz,
  venue text NOT NULL,
  location text,
  description text NOT NULL,
  cover_path text,
  status public.event_status NOT NULL DEFAULT 'scheduled',
  is_featured boolean NOT NULL DEFAULT false,
  publication_status public.publication_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_events_date_order CHECK (end_at IS NULL OR end_at >= start_at)
);

CREATE INDEX idx_events_publication_start ON public.events (publication_status, start_at);
CREATE INDEX idx_events_type_category ON public.events (type, category);
CREATE INDEX idx_events_status ON public.events (status);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. results — Event-linked race results (no orphans allowed)
-- ------------------------------------------------------------------------------
CREATE TABLE public.results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  driver_name text NOT NULL CHECK (char_length(trim(driver_name)) >= 2),
  category text NOT NULL,
  position integer CHECK (position IS NULL OR position >= 1),
  result_code text CHECK (result_code IS NULL OR result_code IN ('DNF', 'DNS', 'DSQ')),
  team text,
  timing_text text,
  points numeric(6, 2) CHECK (points IS NULL OR points >= 0),
  publication_status public.publication_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_results_pos_or_code CHECK (position IS NOT NULL OR result_code IS NOT NULL)
);

CREATE UNIQUE INDEX uq_results_event_category_position
  ON public.results (event_id, category, position)
  WHERE position IS NOT NULL AND publication_status <> 'archived';

CREATE INDEX idx_results_event_category ON public.results (event_id, category, position);
CREATE INDEX idx_results_driver_id ON public.results (driver_id) WHERE driver_id IS NOT NULL;
CREATE INDEX idx_results_publication ON public.results (publication_status);

CREATE TRIGGER trg_results_updated_at
  BEFORE UPDATE ON public.results
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. media — Images, video links and metadata (category acts as album)
-- ------------------------------------------------------------------------------
CREATE TABLE public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_type public.media_type NOT NULL,
  title text,
  asset_path text,
  external_url text,
  thumbnail_path text,
  caption text,
  alt_text text NOT NULL CHECK (char_length(trim(alt_text)) >= 3),
  category text NOT NULL,
  is_cover boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  publication_status public.publication_status NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_media_source CHECK (
    (media_type = 'image' AND asset_path IS NOT NULL AND external_url IS NULL)
    OR
    (media_type = 'video' AND external_url IS NOT NULL AND asset_path IS NULL)
  )
);

CREATE INDEX idx_media_publication_cat_sort ON public.media (publication_status, category, sort_order);
CREATE INDEX idx_media_featured ON public.media (publication_status, is_featured) WHERE is_featured = true;

CREATE TRIGGER trg_media_updated_at
  BEFORE UPDATE ON public.media
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 6. articles — News and race reports
-- ------------------------------------------------------------------------------
CREATE TABLE public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (char_length(trim(title)) >= 4),
  category public.article_category NOT NULL DEFAULT 'news',
  summary text NOT NULL,
  body text NOT NULL,
  cover_path text,
  author_name text,
  is_featured boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  publication_status public.publication_status NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_articles_publication_date ON public.articles (publication_status, published_at DESC);
CREATE INDEX idx_articles_category ON public.articles (category);
CREATE INDEX idx_articles_featured ON public.articles (publication_status, is_featured) WHERE is_featured = true;

CREATE TRIGGER trg_articles_updated_at
  BEFORE UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 7. enquiries — General and B2B enquiries (strictly private)
-- ------------------------------------------------------------------------------
CREATE TABLE public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type public.enquiry_type NOT NULL,
  name text NOT NULL CHECK (char_length(trim(name)) >= 2),
  company text,
  email text,
  phone text,
  interest text,
  subject text,
  message text NOT NULL CHECK (char_length(trim(message)) >= 10),
  status public.enquiry_status NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_enquiries_contact CHECK (
    (email IS NOT NULL AND char_length(trim(email)) > 0)
    OR
    (phone IS NOT NULL AND char_length(trim(phone)) > 0)
  ),
  CONSTRAINT chk_enquiries_b2b_company CHECK (
    type <> 'b2b' OR (company IS NOT NULL AND char_length(trim(company)) >= 2)
  )
);

CREATE INDEX idx_enquiries_type_status_created ON public.enquiries (type, status, created_at DESC);
CREATE INDEX idx_enquiries_status ON public.enquiries (status);

CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. site_settings — Editable public/internal configuration (NEVER secrets)
-- ------------------------------------------------------------------------------
CREATE TABLE public.site_settings (
  key text PRIMARY KEY CHECK (key ~ '^[a-z0-9_]+$'),
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
