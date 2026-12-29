# Production Deployment & Handover Guide

## 1. Prerequisites
- Client-owned **Supabase** project (Pro tier recommended for commercial use: no 7-day auto-pause, daily backups).
- Commercial-use-compatible hosting account (e.g., **Vercel Pro**, Cloudflare Workers/OpenNext, or client VPS). *Note: Vercel Hobby prohibits commercial client websites.*
- Custom domain + DNS access for HTTPS.
- Final approved client assets (see `docs/asset-checklist.md`).

## 2. Database Setup (Supabase)
Run the SQL migrations in order via Supabase CLI or SQL Editor:
1. `supabase/migrations/202612290001_initial_schema.sql`
2. `supabase/migrations/202612290002_rls_and_storage.sql`

> **CRITICAL:** Do **NOT** run `supabase/seed.sql` on the live production database. It is strictly for development/staging tests.

Verify RLS and policies with:
`supabase/tests/rls_verification.sql`

## 3. Disable Public Sign-Up & Provision Initial Admin
1. In **Supabase Dashboard → Authentication → Providers → Email**, disable **Enable Sign Ups** (or disable new user registration globally).
2. Create the client's first admin user manually in **Authentication → Users → Add User** (with a strong unique password).
3. Grant the `admin` role via SQL Editor:

```sql
INSERT INTO public.admin_profiles (user_id, role, display_name)
VALUES ('<USER_UUID_FROM_AUTH_USERS>', 'admin', 'Team Administrator');
```

## 4. Storage Buckets
Migration `202612290002` creates:
- `public-media` (public read, admin-only write, 5 MB limit, JPEG/PNG/WebP)
- `private-media` (admin-only read/write, 5 MB limit, JPEG/PNG/WebP)

## 5. Environment Variables
Copy `.env.example` into hosting environment settings and set:
- `APP_MODE=production` (**critical** — disables local demo store & demo auth)
- `NEXT_PUBLIC_SITE_ENV=production` (enables SEO indexing; keep `staging` for staging sites)
- `NEXT_PUBLIC_SITE_URL=https://your-production-domain.com`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only — NEVER expose client-side)*
- Optional: `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` for distributed rate limiting across serverless instances
- Optional: `RESEND_API_KEY`, `ENQUIRY_NOTIFICATION_TO`, `ENQUIRY_FROM_EMAIL`

## 6. Post-Deploy Smoke Checks
- Confirm `/api/health` returns `{"status":"ok","mode":"production"}`.
- Confirm `/admin` redirects unauthenticated visitors to `/admin/login`.
- Confirm no fictional demo content or provisional branding appears publicly.
- Submit a test general and B2B enquiry; verify they appear in `/admin/enquiries` and are blocked from anonymous DB reads.
- Check `/robots.txt` and `/sitemap.xml` list only published public URLs.
- Verify custom domain HTTPS and run Lighthouse against mobile & desktop production URLs.

## 7. Estimated Recurring Infrastructure Costs (Client-Paid)
- **Hosting:** Vercel Pro (\$20/mo/seat) or alternative commercial host/VPS (\$0–\$5+/mo)
- **Database/Auth/Storage:** Supabase Pro (\$25/mo) recommended for commercial SLAs & daily backups
- **Domain:** ~\$1–\$2/mo (billed annually)
- **Optional Upstash Redis / Email Alerts:** Free tier to \$5–\$20/mo depending on volume
