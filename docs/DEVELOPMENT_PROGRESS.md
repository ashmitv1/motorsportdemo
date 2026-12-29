# Development Progress Tracker

Project: **Motorsport Website & Lightweight CMS** (Client of **THE VISION SOCIAL**, INR 30,000 baseline)
Baseline Docs: `docs/Motorsport_Website_PRD.pdf` (v1.0), `docs/Motorsport_Website_SRD.pdf` (v1.0)
Strategy: Demo-first execution (Phase 1 -> Phase 7) with dual-mode repository (`APP_MODE=demo` | `APP_MODE=production`).

## Phase Status

| Phase | Description | Status | Notes |
|---|---|---|---|
| Phase 0 | Planning, PRD/SRD review, architecture & approval | Completed | Approved to execute continuously |
| Phase 1 | Foundation, design system, layout, configs | Completed | Next.js 15, TS strict, Tailwind v4, `brand.ts`, UI primitives, Navbar/Footer, 404/Error |
| Phase 2 | Complete premium public website + 3D hero + GSAP | Completed | All 12 public routes, R3F telemetry sculpture + static fallback, GSAP ScrollTrigger |
| Phase 3 | Database migrations, RLS, auth, demo data layer | Completed | 8-table schema, RLS + dual-bucket Storage SQL, dual-mode repo, fictional seed (8 drivers, 10 events, 30 results, 20 media, 8 articles, 5 enquiries) |
| Phase 4 | Complete administrator CMS & media management | Completed | Overview, Drivers, Events, Results, Media (upload + allowlisted video), Articles (safe Markdown preview), Settings, Auth gate |
| Phase 5 | Enquiry forms, validation, rate limiting & inbox | Completed | `POST /api/enquiries`, Zod, honeypot, rate limit (Upstash + fallback), General & B2B forms, private inbox |
| Phase 6 | SEO, security, responsiveness, a11y, testing & perf | Completed | JSON-LD, sitemap, robots, noindex admin/staging, CSP headers, 23 Vitest + 11 Playwright E2E passed, 0 overflows 360–1920px |
| Phase 7 | Demo delivery readiness & production handover docs | Completed | Visual polish pass applied (refined 3D halo, mobile hero, upcoming-first calendar), clean demo store, full handover docs |

## Verification Log

- **TypeScript (`npm run typecheck`)**: `tsc --noEmit` — **0 errors**
- **ESLint (`npm run lint`)**: **0 errors**, 25 warnings (`@next/next/no-img-element`, intentional for dynamic CMS/demo image paths with `unoptimized` in demo mode)
- **Unit & Integration (`npm run test`)**: **3/3 files, 23/23 tests passed**
- **Production Build (`npm run build`)**: **Passed** (Route `/` First Load JS: 166 kB; inner pages 107–120 kB; Three.js lazy-loaded)
- **Playwright E2E (`npm run test:e2e`)**: **11 passed, 1 skipped (desktop-only admin test), 0 failed** (13.8s)
- **Visual & Responsive Audit (`capture-audit.mjs`)**:
  - All 12 public routes: HTTP `200`
  - All 7 protected admin routes (authenticated): HTTP `200`
  - Unpublished draft slugs (`/drivers/tomas-berg-draft`, `/news/pre-season-livery-reveal-draft-note`): HTTP `404`
  - Horizontal overflow across `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`: **None (0)**
  - Stuck invisible GSAP sections: **0**
  - Console errors: Only the 2 expected `404` responses while testing unpublished draft URLs
  - Screenshots inspected visually (`desktop-home.png`, `mobile-home.png`, `desktop-drivers.png`, `desktop-calendar.png`, `desktop-results.png`, `desktop-media.png`, `desktop-b2b.png`, `desktop-admin.png`, `desktop-admin-drivers.png`, `mobile-drivers.png`, `mobile-menu.png`)

## Known Limitations / Production Prerequisites

- **Supabase live database testing**: SQL migrations & RLS policies are written and production client code is implemented, but live execution against a Supabase project requires client credentials (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- **Chrome DevTools remote debugging**: Host browser did not have `chrome://inspect/#remote-debugging` enabled; verification & screenshots were completed via Playwright Chromium instead.
- **Lighthouse score**: Not run directly against a deployed production HTTPS host yet; local build optimizes LCP via static hero image priority, `next/font`, and lazy-loaded R3F 3D bundle.
- **Client assets & branding**: Provisional brand (`VELOX MOTORSPORT`), generated royalty-free demo imagery, and fictional records must be replaced before live production deployment (see `docs/asset-checklist.md`).
- **Distributed rate limiting**: Upstash Redis REST integration is wired; configure env vars in serverless production hosting for multi-instance limits.
- **Optional email alerts**: Not enabled (no paid email provider credentials supplied). Enquiries persist cleanly without email.
