# Requirement Traceability Checklist (PRD & SRD v1.0)

Legend: **Demo Verified** = implemented & working in `APP_MODE=demo`; **Arch Ready** = Supabase/prod SQL & code implemented, awaiting live credentials; **Out of Scope** = explicitly excluded.

| ID | Requirement | Implementation | Status |
|---|---|---|---|
| P01 / F01 | 3D homepage hero + static fallback + reduced motion | `src/components/three/hero-3d-layer.tsx`, `hero-scene-canvas.tsx`, `cinematic-hero.tsx` | Demo Verified |
| P02 / F02 | About Us page (CMS-editable fields) | `src/app/(public)/about/page.tsx`, `/admin/settings` | Demo Verified |
| P03 / F03 | Drivers directory & `/drivers/[slug]` | `src/app/(public)/drivers/**`, `/admin/drivers` | Demo Verified |
| P04 / F04 | Calendar (filters, IST) & manually managed results | `src/app/(public)/calendar/**`, `/results`, `/admin/events`, `/admin/results` | Demo Verified |
| P05 / F05 | Media gallery, uploads & allowlisted video embeds | `src/app/(public)/media/page.tsx`, `media-gallery-client.tsx`, `/admin/media` | Demo Verified |
| P06 / F06 | General enquiry form & contact channels | `src/app/(public)/interaction/page.tsx`, `POST /api/enquiries` | Demo Verified |
| P07 / F07 | News & race reports + safe Markdown | `src/app/(public)/news/**`, `safe-markdown.tsx`, `/admin/articles` | Demo Verified |
| P08 / F08 | B2B partnerships landing & enquiry form | `src/app/(public)/b2b/page.tsx`, `POST /api/enquiries` | Demo Verified |
| P09 / F09–F13 | Secure Admin CMS, CRUD, uploads & enquiry inbox | `src/app/admin/**`, `src/actions/**`, `/api/admin/upload` | Demo Verified / Arch Ready (Supabase) |
| P10 / F14 | Responsive 360–1920px & keyboard/WCAG 2.2 AA practices | Mobile nav, focus rings, ARIA labels, lightbox Escape/arrows | Demo Verified |
| P11 / F14 | Baseline SEO, OG, sitemap, robots, noindex admin/staging | `layout.tsx`, `sitemap.ts`, `robots.ts`, `next.config.ts` | Demo Verified |
| P12 / F14 | Handover docs, README, migrations & asset checklist | `README.md`, `docs/*.md`, `supabase/migrations/*.sql` | Complete |
| P13 | Next-event countdown & season/category filters | `event-countdown.tsx`, `/calendar` filters | Demo Verified |
| P14 | GSAP scroll reveals & reduced-motion support | `scroll-reveal.tsx`, `globals.css` | Demo Verified |
| P15 | WhatsApp/social links, share buttons & lightbox | `interaction/page.tsx`, `share-buttons.tsx`, `media-gallery-client.tsx` | Demo Verified |
| — | Live timing / telemetry / payments / accounts / forums | Explicitly excluded per PRD §10 & budget | Out of Scope |
