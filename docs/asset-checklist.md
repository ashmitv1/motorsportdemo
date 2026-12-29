# Client Asset & Credential Replacement Checklist

All images, driver identities, events, results, articles, and contacts currently loaded in `APP_MODE=demo` are **fictional demonstration assets** and must be replaced before live production launch.

## Brand & Identity
- [ ] Final organization name & tagline
- [ ] Official SVG/PNG logo (light & dark variants)
- [ ] Approved brand colour palette & typography (update `src/config/brand.ts` & `src/app/globals.css`)
- [ ] Favicon & social OG share image (1200×630)

## Visuals & 3D Hero
- [ ] Approved licensed GLB/glTF vehicle model (≤ 5 MB) placed in `public/models/` & referenced in `src/config/brand.ts` *(optional — procedural sculpture + fallback works without GLB)*
- [ ] High-resolution hero fallback image (`public/images/hero-car.jpg`)
- [ ] Authentic garage, pit-stop, track action, training & hospitality photographs
- [ ] Verified media rights confirmation for all photographs and videos

## Dynamic Content (Entered via CMS)
- [ ] About Us copy (history, mission, vision, values, milestones, leadership team)
- [ ] Driver profiles, portraits, biographies, career summaries, achievements & stats
- [ ] Official championship & training calendar (IST dates, venues, categories)
- [ ] Verified historical race results
- [ ] Categorized gallery images & approved YouTube/Vimeo video links
- [ ] Initial news articles & race reports

## Contact, Legal & Operations
- [ ] Official contact email, B2B partnerships email & phone number
- [ ] Official WhatsApp Business number
- [ ] Verified social media URLs (Instagram, YouTube, X, LinkedIn)
- [ ] Client-approved privacy notice wording & data retention policy

## Production Accounts & Credentials
- [ ] Client-owned Supabase project (`URL`, `anon` key, `service_role` key)
- [ ] Commercial hosting account (e.g., Vercel Pro / Cloudflare / VPS)
- [ ] Custom domain & DNS records
- [ ] Designated initial CMS administrator email
- [ ] Optional: Upstash Redis credentials (distributed rate limiting)
- [ ] Optional: Transactional email API key (enquiry alerts)
