# Administrator CMS User Guide

Welcome to the lightweight Motorsport CMS (`/admin`). Every change made here updates the public website automatically without editing source code.

## 1. Signing In
1. Go to `/admin/login`.
2. Enter your assigned administrator email and password.
3. Click **Sign In to CMS**. *(There is no public sign-up page.)*

## 2. Dashboard Overview (`/admin`)
Shows live database-derived totals: Active Drivers, Upcoming Events, Published Results, Published Articles, Media Records, New Enquiries, and New B2B Leads, plus the 5 most recent enquiries.

## 3. Managing Content

### Drivers (`/admin/drivers`)
- Click **Add Driver** to create a profile, upload a JPEG/PNG/WebP portrait (≤ 5 MB), write a biography (Markdown supported), add achievements (one per line), and enter career stats.
- Check **Featured on Home** to highlight the driver on the homepage.
- Use **Publish**, **Unpublish**, or **Archive**. Draft and archived profiles are hidden from public URLs.

### Events & Calendar (`/admin/events`)
- Create **Championship** or **Training Programme** events.
- Enter dates in **IST (Asia/Kolkata)** — they are converted and stored in UTC automatically.
- Keep **Operational Status** (`scheduled`, `ongoing`, `completed`, `postponed`, `cancelled`) separate from **Publication Status** (`draft`, `published`, `archived`).
- The homepage countdown always tracks the earliest published upcoming event.

### Race Results (`/admin/results`)
- Select an existing event (orphaned results are blocked).
- Optionally link a published driver profile, or type a guest driver's name.
- Enter either a finishing **Position** (1, 2, 3...) or a non-classified code (`DNF`, `DNS`, `DSQ`), plus timing and points.
- Duplicate positions within the same event and category are automatically rejected.
- Results appear publicly **only** when both the result **and** its parent event are published.

### Media Gallery (`/admin/media`)
- Add images (≤ 5 MB, JPEG/PNG/WebP) or approved **YouTube / Vimeo** external video URLs.
- Always enter descriptive **Alt Text** for accessibility.
- Choose an album **Category** (`Racing`, `Championships`, `Drivers`, `Training`, `Behind the Scenes`, `Video Highlights`).
- Deleting a media item is automatically blocked if it is still referenced by a driver, event, or article.

### News & Race Reports (`/admin/articles`)
- Write content in clean Markdown (`## Headings`, lists, bold, quotes) and use **Live Preview** before publishing.
- Raw HTML and scripts are automatically stripped for security.

### Enquiries Inbox (`/admin/enquiries`)
- Filter between **General** and **B2B** enquiries and by status (**New**, **Contacted**, **Closed**).
- Click **View** to inspect full message details and contact info.
- Enquiries are strictly private and never accessible to anonymous visitors.

### Website Settings (`/admin/settings`)
- Update organization name, tagline, contact emails, phone, WhatsApp number, social URLs, form privacy notice, and About Us copy.
- **Never** enter API keys, passwords, or secrets into Website Settings.
- In local demo mode only, a **Reset Demo Data** button restores the initial fictional dataset.
