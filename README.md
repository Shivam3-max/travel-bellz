# Travel Bellz — website

Next.js 16 site for **Travel Bellz Private Limited** (Panchkula), authorised Thomas Cook India franchise partner.
Strategy and sitemap: [docs/STRATEGY.md](docs/STRATEGY.md).

## Run

```bash
npm install
npm run dev      # http://localhost:3850
```

## Ready-made tours (seeded on deploy)

`src/data/seed-packages.json` holds ready-made tours: the 12 Winter 2026–27 Europe group tours (ids `TBW01`–`TBW12`) and
49 group tours across South East Asia, China & Japan, the Middle East, Africa and Australia & New Zealand (ids `TBA01`–`TBA49`).
On the first start after a deploy, any tour in that file the database hasn't seen before is added to Admin › Custom packages
as **published**. Each id is added only once: edits made in the admin are kept, and a tour deleted in the admin does not
come back. To ship more tours, append entries with new ids — reusing an old id does nothing. They have no price yet
("On request"); set prices per tour in the admin.

## Package data

All holiday packages come from thomascook.in and are refreshed with two scripts:

1. `node scripts/harvest.mjs srp` — loads Thomas Cook listing pages in headless Chrome and saves the package list to `data/raw/srp/`.
   Use `SRP_LIST=data/raw/priority-srp3.txt` to limit it to region/state pages (recommended).
2. `node scripts/harvest.mjs pdp` — loads each package page and saves itinerary, inclusions, hotels and notes to `data/raw/pdp/`.
3. `npm run data` — compacts everything into `src/data/generated/*.json` and `data/packages/<id>.json`.

The harvester is deliberately slow (1–2 tabs, 3–6 s pauses) and stops itself after 4 failures in a row.
Thomas Cook's firewall blocks fast scraping — keep `WORKERS` at 1–2.

## Images

`node scripts/fetch-images.mjs` downloads **CC0 / public-domain** photos from Wikimedia Commons for every key in
`data/image-queries.json` into `public/img/{dest,theme,svc}/`, renamed by destination. Sources are logged in
`data/image-credits.json`. Grayscale or dull photos are rejected automatically. To replace a photo, drop your own
`public/img/dest/<slug>.jpg` and run `npm run data`.

**Image speed:** after adding or replacing any photo in `public/img/`, run `npm run images`. It makes WebP copies at
several widths in `public/img/w/` (only the changed photos are redone), and pages automatically serve the smallest copy that
fits each slot. Photos without copies still work; they just load the full-size original. Commit `public/img/w/` and
`src/data/generated/img-variants.json` along with the photos. Photos uploaded in the admin panel are shrunk to WebP
(max 2400 px) in the browser before upload, so they need no extra step.

**Hero banners are intentionally empty** (`HeroSlot` in `src/components/ui.tsx`) — add Travel Bellz's own creatives there.

## Before launch — fill in

- Contact details, logo, forex rates and visa pages are now managed in the admin panel (Site settings, Forex rates, Visa countries)
- Confirm the WhatsApp number (set to the office phone for now)
- Privacy policy and terms (placeholders)
- Team and office photos on /about; Google Maps embed URL in Site settings
- Enquiries are saved to the admin Leads section — connect an email/WhatsApp notification service before launch
- Optional: every enquiry can also be copied into one tab of a Google Sheet (Admin → Site settings → Google Sheet) — setup in [docs/google-sheet-enquiries.md](docs/google-sheet-enquiries.md)
- Thomas Cook's approval for franchise wording and any use of its brand marks

## Admin panel — http://localhost:3850/admin

First visit opens **/admin/setup** to create the super admin (your own email + password). After that, sign in at /admin/login.

| Section | What it controls |
|---|---|
| Dashboard | New leads, enquiries per day, pipeline, follow-ups due, catalogue stats, recent activity |
| Leads & enquiries | Every website form / trip-planner submission + manual walk-in leads; status pipeline, owner, follow-up date, value, notes, call/WhatsApp/email buttons, CSV export |
| Thomas Cook packages | Hide, feature on home page, override price/badge/offer, add day-wise itinerary, hotels, inclusions |
| Our own packages | Build Travel Bellz packages (or copy a Thomas Cook one), draft/publish |
| Destinations | Replace photos, write intros, pin to top |
| Hero banners | Upload artwork for every page's empty banner slot; home page rotates; schedule start/end dates |
| Visa countries | Add/edit visa pages, documents, processing time, service fee |
| Forex rates | Indicative rates for converter & table |
| Testimonials, FAQs, Media library | Content shown on the site |
| Staff & roles | Super Admin / Manager / Travel Agent accounts |
| Site settings | Phone, WhatsApp, email, address, map, socials, announcement bar, SEO |
| Activity log, Data & sync | Audit trail, catalogue rebuild, database backup download |

Data lives in `data/admin.db` (SQLite, built into Node) and uploads in `data/uploads/` — back both up. Both are git-ignored.
Roles: **Agent** sees only Dashboard + their own/unassigned leads; **Manager** everything except staff, settings and sync.

## End-to-end tests

`tests/e2e/run.mjs` drives a real browser (Playwright) through the whole site: every public page and link, all enquiry
forms, wishlist/compare, and every admin action (leads, packages, destinations, banners, visa, forex, testimonials,
FAQs, media, settings, staff roles, profile, sync). It creates and deletes data, so run it **only against a local
server with an empty data folder**, never the live site (it refuses travelbellz.com):

```bash
npm run build
DATA_DIR=/tmp/tb-e2e SITE_URL=http://localhost:3860 npx next start -p 3860   # empty folder each run
E2E_DATA_DIR=/tmp/tb-e2e npm run test:e2e                                    # in a second terminal
```

Failures are listed with a screenshot in `tests/e2e/results/`. `E2E_ONLY=<regex>` runs matching tests only.
