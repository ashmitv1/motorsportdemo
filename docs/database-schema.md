# Database Schema & RLS Documentation

Source: SRD v1.0 Section 6 + approved minimal extensions (strictly **8 application tables**).
Migrations:
- `supabase/migrations/202612290001_initial_schema.sql`
- `supabase/migrations/202612290002_rls_and_storage.sql`

## Tables

| Table | Purpose | Key Constraints | Public (`anon`) RLS |
|---|---|---|---|
| `admin_profiles` | Verified admin identities (`user_id` PK → `auth.users`) | `role = 'admin'` only; no client insert/update/delete | Denied |
| `drivers` | Driver roster & stats | Unique lowercase slug; `publication_status` enum | `SELECT` published only |
| `events` | Championships & training programmes | Unique slug; `end_at >= start_at`; separate `status` & `publication_status` | `SELECT` published only |
| `results` | Event-linked race classifications | `event_id` FK (`ON DELETE RESTRICT`); `driver_id` nullable FK (`SET NULL`); unique `(event_id, category, position)` where not archived; requires `position` OR `result_code` (`DNF`/`DNS`/`DSQ`) | `SELECT` only when result AND parent event are published |
| `media` | Images & allowlisted video links | Source check: image requires `asset_path`, video requires `external_url` | `SELECT` published only |
| `articles` | News & race reports | Unique slug; safe Markdown body | `SELECT` published & `published_at <= now()` |
| `enquiries` | General & B2B leads | Requires `email` OR `phone`; B2B requires `company` | Denied (inserted exclusively via server endpoint `POST /api/enquiries`) |
| `site_settings` | Public editable org/about settings | `key` PK; `is_public` boolean; NEVER secrets | `SELECT` where `is_public = true` |

## Storage Buckets
- `public-media`: Public read, admin write, JPEG/PNG/WebP, 5 MB max.
- `private-media`: Admin-only read/write, JPEG/PNG/WebP, 5 MB max.
