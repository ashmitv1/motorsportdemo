# Motorsport Website & Lightweight CMS

Commercial motorsport digital platform built by **THE VISION SOCIAL** (provisional demo branding: **VELOX MOTORSPORT**).

> **Important:** This repository runs in **local demo mode** by default (`APP_MODE=demo`) using fictional placeholder records and local persistent storage (`.demo-data/store.json`). Always configure `APP_MODE=production` and connect a real Supabase project before deploying for a live client.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide Icons
- **3D & Motion:** Three.js, React Three Fiber, GSAP + ScrollTrigger (reduced-motion & WebGL fallback included)
- **Backend:** Dual-mode repository — Local Demo Store (`APP_MODE=demo`) / Supabase PostgreSQL + Auth + Storage (`APP_MODE=production`)
- **Validation & Security:** Zod, server-side RBAC, Row-Level Security (RLS) SQL migrations, magic-byte image validation, honeypot + rate limiting, CSP & security headers
- **Testing:** ESLint, TypeScript (`tsc --noEmit`), Vitest, Playwright

## Quick Start (Local Demo)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local Demo Admin Access

Visit [http://localhost:3000/admin](http://localhost:3000/admin) (redirects to `/admin/login`).

Default local demo credentials (override via `.env.local`):
- `DEMO_ADMIN_EMAIL` defaults to `admin@velox-demo.local`
- `DEMO_ADMIN_PASSWORD` defaults to the value configured in `.env.local` (or fallback in `src/lib/auth/demo-session.ts` for local demo presentation only — **change immediately** before any shared staging deployment)

> Demo mode is strictly disabled when `APP_MODE=production`.

## Available Scripts

```bash
npm run dev        # Start local development server
npm run lint       # Run ESLint checks
npm run typecheck  # Run TypeScript strict compiler check
npm run test       # Run Vitest unit & integration tests
npm run build      # Create production build
npm run start      # Serve production build locally
npm run test:e2e   # Run Playwright browser tests (requires running server)
```

## Public Routes

- `/` — Cinematic 3D hero homepage with dynamic sections & next-event countdown
- `/about` — Organization story, mission, vision, values, timeline, initiatives & leadership
- `/drivers` · `/drivers/[slug]` — Driver directory (category filter + pagination) & profile pages
- `/calendar` · `/calendar/[slug]` — Championship/training calendar (filters + IST times) & event detail pages
- `/results` — Event-grouped race classification archive
- `/media` — Categorized photo/video gallery with keyboard-accessible lightbox
- `/news` · `/news/[slug]` — Editorial news & race reports with safe Markdown & sharing
- `/interaction` — General/training enquiry form, contact details & WhatsApp link
- `/b2b` — Commercial sponsorships & B2B enquiry page

## Administrator Routes (`noindex`)

`/admin/login` · `/admin` · `/admin/drivers` · `/admin/events` · `/admin/results` · `/admin/media` · `/admin/articles` · `/admin/enquiries` · `/admin/settings`

## Documentation

- [docs/database-schema.md](docs/database-schema.md) — Tables, constraints, indexes & RLS policy summary
- [docs/admin-guide.md](docs/admin-guide.md) — Non-technical CMS user manual
- [docs/deployment-guide.md](docs/deployment-guide.md) — Supabase setup, admin provisioning, hosting & launch steps
- [docs/asset-checklist.md](docs/asset-checklist.md) — Client asset & credential replacement checklist
- [docs/requirement-checklist.md](docs/requirement-checklist.md) — PRD/SRD traceability matrix
- [docs/DEVELOPMENT_PROGRESS.md](docs/DEVELOPMENT_PROGRESS.md) — Phase-by-phase build log
