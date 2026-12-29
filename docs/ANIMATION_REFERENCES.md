# Animation References, Dependency Audit & License Verification

Prepared for **THE VISION SOCIAL — Motorsport Website & CMS**.
All visual enhancements preserve the existing Next.js 15 App Router, TypeScript strict mode, Tailwind CSS v4, GSAP, Three.js / React Three Fiber stack, **zero new npm dependencies added** (avoided Framer Motion bundle bloat).

---

## 1. Inspected Reference Repositories

| Reference | URL | License Check (Verified via GitHub API) | Action Taken |
|---|---|---|---|
| **F1 Website** (`Sekharendu/F1-website`) | https://github.com/Sekharendu/F1-website | README states MIT, **but no root `LICENSE` file exists** (`license: null`). Treated as unclear license. | **Zero code/assets copied.** Concepts independently recreated in TypeScript/Next.js/CSS/GSAP using our own bespoke imagery (`public/images/*.jpg`). |
| **Vengeance UI** (`Ashutoshx11/VengeanceUI`) | https://www.vengenceui.com/components | **Verified MIT License** (`Copyright (c) 2025-2026 Ashutoshx7` in repo root `LICENSE`). | Registry JSON & dependencies inspected directly. Selected concepts recreated with zero extra dependencies (`GSAP` + pure CSS) to avoid pulling `framer-motion` or `react-icons`. |

### Registry Dependency Audit (Vengeance UI)

Inspected directly from `https://raw.githubusercontent.com/Ashutoshx11/VengeanceUI/main/public/r/<component>.json`:
- Zero external dependencies: `corner-button`, `line-hover-link`, `image-reveal-list`, `logo-slider`
- Uses GSAP (already installed): `animated-footer` (also lists `next-themes`, omitted since site is intentionally dark-only)
- Requires `framer-motion` (skipped direct import to honor GSAP-first policy): `stagger-text`, `perspective-carousel`, `animated-number`, `stats-counter`, `social-flip-button`

---

## 2. Implemented Interactions Inventory

| Interaction / Component | Source Category | File | Route / Section | Mobile & Reduced-Motion Fallback | Perf Impact | Status |
|---|---|---|---|---|---|---|
| **3D Telemetry Halo & Airflow** | Original Three.js / R3F | `src/components/three/hero-scene-canvas.tsx`, `hero-3d-layer.tsx` | `/` Hero (`3D Telemetry` mode) | Hidden on `< 768px`, disabled under `prefers-reduced-motion`, offscreen `frameloop="never"`, ErrorBoundary + static hero image | Lazy-loaded (`ssr: false`), zero LCP block | Implemented & Verified |
| **Cinema Reel Mode Switcher** | Recreated from F1 ref concept | `src/components/home/cinematic-hero.tsx` | `/` Hero (`Cinema Reel` toggle) | User-controlled play/pause, muted (zero audio), never runs simultaneously with WebGL | Pure CSS crossfade/scale | Implemented & Verified |
| **Interactive Image Panels (4 Pillars)** | Recreated from F1 ref concept | `src/components/home/interactive-image-panels.tsx` | `/` Section `01` | Desktop hover/focus flex-grow expansion; mobile stacked tappable cards with visible copy | Pure CSS `flex-grow` & `transform` | Implemented & Verified |
| **Stagger Text** | Inspired by Vengeance UI (MIT), GSAP | `src/components/animations/stagger-text.tsx` | `/`, `/about`, `/b2b` Headlines | Immediate plain render under `prefers-reduced-motion` | Lightweight GPU `transform`/`opacity` | Implemented & Verified |
| **Corner Button** | Inspired by Vengeance UI (MIT), CSS | `src/components/vengeance/corner-button.tsx` | `/`, `/b2b`, CTAs | Instant hover color + focus outline on touch/keyboard | Pure CSS, 0 KB JS | Implemented & Verified |
| **Line Hover Link & Nav** | Inspired by Vengeance UI (MIT), CSS | `src/components/layout/navbar.tsx`, `src/components/vengeance/line-hover-link.tsx` | Global Navbar | Mobile drawer with Escape close & focus visibility | Pure CSS `scaleX` | Implemented & Verified |
| **Scroll Progress Bar** | Original | `src/components/animations/scroll-progress-bar.tsx` | Global top bar | `rAF`-throttled GPU `scaleX` | Negligible | Implemented & Verified |
| **Perspective Driver Carousel** | Inspired by Vengeance UI (MIT), CSS 3D | `src/components/drivers/perspective-driver-carousel.tsx` | `/` Section `04` | Keyboard arrows & buttons on desktop; crisp 2-col/1-col grid on mobile/tablet | Zero Framer Motion; CSS perspective | Implemented & Verified |
| **Animated Counter** | Inspired by Vengeance UI (MIT), GSAP | `src/components/animations/animated-counter.tsx` | `/drivers/[slug]` stats | Exact final number shown immediately under `prefers-reduced-motion` | Runs once on scroll | Implemented & Verified |
| **Image Reveal Mask** | Original GSAP ScrollTrigger | `src/components/animations/image-reveal.tsx` | `/`, `/about` photography | Instant visible image under `prefers-reduced-motion` | GPU `clip-path` + `scale` | Implemented & Verified |
| **Racing Stripe & Speed Lines** | Original CSS | `src/components/animations/racing-stripe.tsx`, `speed-lines.tsx` | `/` Hero & dividers | Animation paused automatically under `prefers-reduced-motion` | Pure CSS, 0 KB JS | Implemented & Verified |
| **News Image Reveal List** | Inspired by Vengeance UI (MIT), CSS | `src/components/news/news-image-reveal-list.tsx` | `/` Section `07` | Desktop sticky preview on hover/focus; mobile inline thumbnails | Pure CSS/React | Implemented & Verified |
| **Partner Logo Marquee** | Inspired by Vengeance UI (MIT), CSS | `src/components/b2b/partner-logo-marquee.tsx` | `/b2b` | Pauses on hover; static under `prefers-reduced-motion`; clearly labelled `(DEMO)` | Pure CSS `translateX` | Implemented & Verified |
| **Expandable Bento Grid** | Inspired by Vengeance UI (MIT), CSS | `src/components/b2b/expandable-bento-grid.tsx` | `/b2b` opportunities | Click/keyboard `aria-expanded` toggle works identically on touch & desktop | Pure React/CSS | Implemented & Verified |
| **Animated Footer** | Inspired by Vengeance UI (MIT), GSAP | `src/components/layout/footer.tsx` | Global footer | Pointer spotlight decorative only; wordmark visible without JS/motion | GSAP once-on-scroll | Implemented & Verified |

## 3. Motion Timing Standard

Centralized in `src/config/motion.ts`:
- Micro-interactions: `180ms`
- Button/link transitions: `250ms`
- Card/panel expansions: `420ms`
- Editorial reveals: `720ms`
- Hero coordinated entrance: `~1.05s`

## 4. Admin Dashboard Policy

All `/admin/*` CMS routes intentionally omit heavy cinematic animations, WebGL, and marquees to stay crisp, fast, and operationally focused.
