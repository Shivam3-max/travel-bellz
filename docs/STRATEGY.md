# Travel Bellz — Website Strategy

Travel Bellz Private Limited, Panchkula, is an authorised Thomas Cook India franchise partner.
The site sells the Thomas Cook product range (packages, forex, insurance, corporate, MICE) under the
Travel Bellz name, adds a Panchkula-based local service layer, and leads with **visa services** as
its own specialty.

## 1. Positioning

**"Thomas Cook's holidays, planned by your neighbours in Panchkula."**

| What customers get | Why it matters |
|---|---|
| The full Thomas Cook catalogue (group tours + customised holidays, India + world) | Brand trust, tested itineraries, a 140+ year operator behind every booking |
| A named local planner, office visits in Panchkula, WhatsApp-first service | Big portals feel faceless; Tricity customers want someone they can meet |
| Visa desk (own specialty), forex, insurance, corporate travel under one roof | One relationship for the whole trip, not five vendors |
| Tailor-made trips for any budget | The pre-made catalogue covers 80%; the rest is custom |

Tone: warm, expert, plain-spoken. Indian English. No hype, no fake urgency.

## 2. Who visits, and what they need

| Visitor | Arrives wanting | We give them |
|---|---|---|
| Honeymooners | Romantic, safe, a little special | Honeymoon hub (India / international), couple inclusions, budget bands |
| Families | Kid-friendly, value, no logistics stress | Family hub, group tours with a tour manager, Indian meals |
| Senior travellers / first-timers abroad | Hand-holding | Group tours, visa help, forex, insurance — "we do it all" |
| Friends / youth | Price + fun | Budget filter, short trips, adventure themes |
| Corporates / HR | Offsites, incentives, business travel | Corporate + MICE page, single enquiry form |
| Students / business travellers | Forex, visa, remittance | Forex + visa hubs with document checklists |

## 3. What the market leaders do well (and what we borrow)

| Site | Borrowed pattern |
|---|---|
| **Thomas Cook India** | Product truth: tour types (Group / Customised), Standard-Value-Premium classes, inclusion icons, day-wise itinerary |
| **MakeMyTrip Holidays** | Filter rail with live counts; duration and budget sliders; "starting from per adult" pricing |
| **Veena World / SOTC** | Group-tour clarity — "all-inclusive with tour manager", departure-city mindset, Indian meals |
| **Pickyourtrail / Thrillophilia** | Custom-trip builder as a guided multi-step form; trip-style chips; budget bands |
| **Airbnb / Booking.com** | One search box that understands destinations *and* themes; wishlist hearts; compare |
| **Atlys / VFS-style visa sites** | Visa by country with type, processing time, document checklist, clear "apply" CTA |

## 4. Navigation (the main improvement)

Thomas Cook's navigation is split by business line (Holidays / Forex / Flights / Hotels / Cruise…).
Travel Bellz navigation is split by **what the customer is trying to do**:

```
Holidays ▾      → India | International | Group Tours | Customised Holidays | Deals
                  + mega menu: top destinations by region, themes
Honeymoon       → one-click hub (India / International)
Plan My Trip    → tailor-made builder (the second package type)
Visa            → our specialty, by country
Forex           → buy, cards, sell, send money, converter
Corporate       → business travel + MICE
More ▾          → Travel Insurance, About, Contact, FAQ
```

Always visible: phone, WhatsApp, "Plan My Trip" button, wishlist count.

Principles
1. **Three clicks to any package**: Home → destination/theme → package.
2. **Search understands intent**: "Bali", "honeymoon", "Kerala family", "Europe group".
3. **Filters live in the URL** — shareable on WhatsApp, back-button safe.
4. **Every page ends in a human**: enquiry form, call, WhatsApp, or office visit.
5. **Mobile first**: bottom action bar (Call · WhatsApp · Enquire) on phones.

## 5. Two package types, presented side by side

| Ready-made packages | Tailor-made trips |
|---|---|
| Exactly as published by Thomas Cook — itinerary, hotels, inclusions, price | Built from scratch for the traveller |
| Group Tours (tour manager, fixed departures) and Customised Tours (private, flexible dates) | Trip builder: destinations → dates → travellers → budget → style → add-ons |
| "Starting price per adult", class options Standard / Value / Premium | Quote within 24 hours from a Panchkula planner |
| CTA: Enquire / Customise this trip | CTA: Get my plan |

Any ready-made package can be turned into a tailor-made one with one click ("Customise this trip"),
which pre-fills the builder.

## 6. Sitemap

- `/` Home
- `/holidays` all packages + filters (type, tour type, region, duration, budget, theme, inclusions, sort)
- `/holidays/india`, `/holidays/international` region hubs
- `/destinations/[slug]` destination page (packages + quick facts)
- `/packages/[slug]` package detail (overview, timeline, itinerary, inclusions, hotels, prices, notes, enquiry)
- `/themes/[slug]` honeymoon, family, adventure, pilgrimage, luxury, wildlife…
- `/honeymoon` honeymoon hub
- `/group-tours`, `/customised-holidays`
- `/deals` live offers (BOGO, discounts) from the catalogue
- `/plan-my-trip` tailor-made builder
- `/visa`, `/visa/[country]` visa desk
- `/forex` + `/forex/[service]` (buy currency, forex cards, sell, money transfer) and converter
- `/corporate` corporate travel + MICE
- `/travel-insurance`
- `/wishlist`, `/compare`
- `/about`, `/contact`, `/faq`, `/privacy`, `/terms`

## 7. Flights

No flight search or booking engine. Air tickets appear only as a quiet add-on
("Air tickets arranged on request") inside the trip builder, package inclusions and
corporate services.

## 8. Visual direction

- White background, as on Thomas Cook; deep blue primary, sunshine-yellow accent, slate text.
- Poppins headings, Inter body.
- Generous white space, rounded 16px cards, soft shadows, real destination photography.
- Hero banners are **empty placeholders** for Travel Bellz's own creative.
- A small bell motif in the logo and section dividers (from "Bellz").

## 9. Conversion & data

- Leads: enquiry, callback, WhatsApp click, trip-builder submission, visa/forex/corporate forms.
  Forms are front-end only for now (submit shows a confirmation); wire to email/CRM/WhatsApp next.
- Package data: harvested from thomascook.in into `data/` by `scripts/harvest.mjs` and compacted by
  `scripts/build-data.mjs`. Re-run to refresh prices and departures.
- Forex rates shown are indicative and editable in `src/data/forex.ts`; live rates need a feed.

## 10. To confirm with the client

- Logo, phone, WhatsApp number, email, office address, GSTIN, franchise wording approved by Thomas Cook.
- Whether to show Thomas Cook's name/logo as "Authorised Partner" (brand guidelines may apply).
- Visa countries and fees they actually handle.
- Testimonials, team photos, office photos.
