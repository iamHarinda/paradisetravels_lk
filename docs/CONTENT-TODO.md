# Content TODO

Everything the site needs from the owner before launch. **[launch]** = blocks Phase 4 sign-off.
Never fill these with invented data (CLAUDE.md hard rule 1). Pages still containing `{{TODO}}` text are listed by the audit in the build notes.

## 0. Owner feedback, 21 October 2026 — what changed and what is still needed
The owner reviewed the site and confirmed: source markets (Korea first), 12 airlines, three services (Tours, Visa
consultation, Air ticketing), five tour types (Round Trips, Honeymoon, Golf, Tea, Ayurveda), the hotels used for tour
stays in six areas, a blue-and-gold look, Jetwing-style imagery and map, airline logos and country flags, and a
Korean-market / Naver plan (docs/13-korea-naver-plan.md). Built: `/tours/<type>`, `/hotels`, `/ko/…` pages, Island
Atlas map, new home page. Removed: hotel-deal rates, day tours and the other nine services (old URLs redirect).
Still needed from the owner:
- [ ] **[launch] Korean copy review by a native speaker** (or a hired Korean travel writer) — every `/ko` page incl. the six guides in `src/data/ko-guides.ts`, `/ko/itinerary/7-days`, `/ko/private-driver`, `/ko/about`, `nameKo`/`blurbKo` in `src/data/stays.ts`,
      `ko` blocks in `src/data/tour-types.ts` and `src/data/island-highlights.ts`, form labels, confirmation email.
- [x] Korean spoken: the Chairman has 30+ years of experience with Korea and speaks Korean fluently (owner,
      2026-10-21) — now on About (EN/KO), the leader card and the Korean contact block.
- [ ] Still to add on About: company milestones and the 2020 repatriation-flight story (Daily News, 26 May 2020).
- [x] KakaoTalk friend invite from the owner added (27 December 2026): `SITE.kakao` + `public/kakao-qr.svg`. If he renews his QR code in KakaoTalk, update both.
- [ ] **[launch] Naver Search Advisor** verification code → `NAVER_SITE_VERIFICATION` env var (docs/13 §1).
- [ ] **스리랑카 호텔 할인 page** — only if the owner has real, publishable hotel discounts (rate parity, hard rule 2).
- [ ] **Colombo "Marriott"** — which property (Colombo Marriott Hotel / Courtyard by Marriott Colombo)? (`src/content/hotels/marriott.json`)
- [ ] **Dolphin Hotel** — confirm the town (listed under Negombo).
- [ ] Confirm hotel names as written (fixed "innamon Citadel" → "Cinnamon Citadel"; "RIU (Ahungalla)" → "RIU Ahungalla";
      "Habarana Lodge" → "Cinnamon Lodge Habarana"; "Amaya (Amaya Lake, Dambulla)" → "Amaya Lake").
- [ ] **Golf packages** — which courses the agency books (e.g. Royal Colombo GC, Nuwara Eliya GC, Victoria Golf & Country
      Resort, Shangri-La Hambantota) so they can be named on `/tours/golf`. No golf or tea itinerary exists yet.
- [ ] **Hotel photos** with permission — hotels are shown by name over a landscape of the area until then.

## 1. Review draft copy — [launch]
All launch content was drafted from the project docs and well-established facts, and is marked `reviewed: false`.
A local expert / the owner must check every entry before launch (docs/05 §7), especially:
- [ ] **Travel times and distances** on destination pages (marked "approx.").
- [ ] **Best months** per destination/tour (Yala, Udawalawe and wildlife tour months are general knowledge, not from docs/11).
- [ ] **Tour itineraries** (8 tours) — routes, pacing, overnight stops.
- [ ] **Tour inclusions / exclusions** — confirm whether entrance fees, safaris and meals are included (the public placeholder was removed; lists show only confirmed items).
- [ ] Service pages (Visa consultation, Air ticketing) — claims about how each service works (e.g. group/worker ticketing).
- [ ] Tour-type pages (`src/data/tour-types.ts`) and Island Atlas highlights (`src/data/island-highlights.ts`).
- [ ] Pillar guides need expanding to ~2,500 words (ETA, Best time to visit) + team review.
- [ ] Add authoritative sources (e.g. Department of Meteorology) to the seasons, getting-around and travel-tips guides — they currently list none.
- [x] Official list of 40 ETA-free countries published in the ETA guide (+ South Korea noted on `/ko/visa`), last checked 2026-10-22.
- [x] Tourist hotline 1912 (SLTDA; connects to the Tourism Police) in the travel-tips guide.
- [x] Yala: 2026 partial closure (Blocks 1 & 2, 14 Sep–15 Oct) noted; re-check every year.
- [x] "Best time to visit" guide: month-by-month section added (from the season data used across the site).
→ When an entry is checked, tick "Reviewed" in Keystatic.

## 2. Brand — [launch]
- [x] Logo supplied (800×800 JPG, `src/assets/brand/logo-original.jpg`) — now used in header, footer, favicon, app icons and JSON-LD.
- [ ] Logo as a vector file (SVG/AI/EPS) from the designer — the current one is cut out of a JPG, so edges are soft at large sizes.
- [ ] Default social share image (1200×630). `public/og-default.png` is a text-only placeholder.
- [ ] Tagline choice (docs/05 §2) — the site currently uses the hero line "Sri Lanka, beautifully planned."
- [x] Colours: blue and gold (owner, Oct 2026) — `src/styles/tokens.css`.

## 3. Photos & video
Photos (22 December 2026): 27 landscape photos (2400 px) from Pexels, Unsplash and Wikimedia Commons replaced the
wrong-place, small or doubtful ones. The rest are the owner's photos. Sources and licences: `src/data/photo-credits.json`.
Owner's photos no longer used are in `assets-src/photos-not-in-use/`.
- [ ] Owner to approve the new photos, including the two Wikimedia ones (Dambulla cave, Nuwara Eliya golf), which need a visible credit.
- [ ] No photo of Adam's Peak or Horton Plains yet: both map cards show misty Nuwara Eliya tea slopes.
- [ ] Confirm written permission/licence for each photo. Two carry a photographer's watermark — Anuradhapura 1 ("Isuru Sathsara Photography") and Hikkaduwa 1 ("Tien Nung Ching") — and are credited to them on `/photo-credits`. Fill in the photographer for the others if a credit is required.
- [ ] Photos still needed: airport, flights and hotels.
- [ ] Higher-resolution files: most of the set is 640–1200 px wide and portrait. Full-width heroes on large desktop screens look soft; ask for the originals (≥ 2400 px wide, landscape where possible).
- [ ] Hero video (8–12 s, see docs/09 §3) — the home hero is a photo slideshow (Sigiriya, Ella, tea country, leopard, Galle, Mirissa).
- [ ] The owner wants Jetwing-level imagery: professional photos of Sri Lanka (licensed stock or a shoot) will lift the site further than any code change.
- [ ] Photos the client asked for on 22 December 2026 that still need a licence or written permission before use: Polonnaruwa (storyofsrilanka.com), Dambulla (ekhohotels.com), Kandy (mercuryholidays.co.uk), Nuwara Eliya (lankanstays.com), Yala (trawell.in), Galle (booqify.com), Mirissa (mirissacabs.com), Udawalawe (tripspoint.com), Colombo (rexby.com), Negombo (jetwinghotels.com), Bentota (agoda.net hotel photo), Trincomalee (trincobeach.com), Arugam Bay (sankileisure.com).
- [ ] Hotel photos (from each partner hotel, with permission).
- [ ] Office, team and Chairman/MD photos.
- [ ] Ayurveda: the herbal-massage photo is a stock studio shot; replace it with the partner resort's own photo.

## 3a. Airline logos
The home page and Air Ticketing page show the 12 airlines the owner confirmed (21 October 2026): SriLankan (UL),
Singapore (SQ), Cathay Pacific (CX), China Eastern (MU), Korean Air (KE), Emirates (EK), Malaysia (MH), Air India (AI),
flydubai (FZ), Thai (TG), Turkish (TK), British Airways (BA). List: `src/data/airlines.ts`.
- [ ] **SriLankan Airlines and Malaysia Airlines logos** — added 22 December 2026 from Wikipedia at the owner's request. They are the airlines' trademarks, not free-licence files: get the official artwork or approval from each airline.
- [ ] Check each airline's agent brand-usage rules (some airlines provide official logo files to agents) and replace the community-sourced artwork if required.
- [ ] Keep the list current — remove any airline the agency stops ticketing.

## 4. Business details
- [ ] **[launch]** Office opening hours and WhatsApp reply hours → contact page, `TravelAgency` schema, and a "we reply within X" promise on the thank-you page (currently "as soon as we can").
- [ ] Office map coordinates (for `geo` in schema) — from the Google Business Profile.
- [ ] Price range for schema (`priceRange`).
- [x] Chairman/MD photo replaced (2026-12-22) — `src/assets/team/upul.jpg` and `upul-share.jpg` (original: `assets-src/team/upul-original-2026-12.jpg`).
- [x] Name spelling confirmed: **Upul Thabrew** (2026-10-21).
- [ ] Owner to approve the short bio on About (team entry).
- [ ] Company history milestones, the Korea connection, and the 2020 Daily News repatriation article (About page).
- [x] SLTDA registration number (TS/TA/1375) shown on /about#licences from the owner-supplied certificate.
- [ ] **Certificate scans**: add the ORIGINAL scans to `src/assets/images/certificates/` as `sltda-travel-agent-registration-ts-ta-1375.<jpg|png|webp>` and `caasl-air-transport-licence-a-833.<jpg|png|webp>` (until then the cards show details only).
- [ ] **Air Transport Licence A-833**: certificate shown is valid until 27 January 2026, and the "historical record" notice was removed at the owner's request (22 Dec 2026); the validity date still shows in the card details. **Supply the renewed CAASL certificate as soon as possible.**
- [ ] IATA/other accreditations (only what can be proven).
- [ ] **Chairman-selected photos** (see `docs/CHAIRMAN-IMAGE-INVENTORY.md`): Adobe Stock ref 01 needs a purchased licence; Pinterest refs 03, 06/07, 12, 14–17 need the photographer's permission; refs 08–11, 13 appear AI-generated — confirm they should be dropped.
- [ ] Other profiles for `sameAs` and the footer: Instagram, YouTube, LinkedIn, Tripadvisor, Google Maps URL, Google review link.
- [ ] Languages the team actually supports (see the Korean question in §0).

## 5. Prices & hotels
- [ ] **[launch]** Tour prices ("from US$ X pp") — all tours show "Price on request" until set (`priceFromUSD`).
- [x] Hotel list for tour stays (30 hotels, 6 areas) — supplied by the owner; shown by name only, no rates (hard rule 2).

## 6. Reviews
- [ ] **[launch]** Real Google/Facebook/Tripadvisor reviews with permission (add in Keystatic → Reviews). The review wall shows a "gathering reviews" message until then.

## 7. Legal — [launch]
- [ ] Terms & conditions (`/terms` — interim text says the quote sets the terms; draft, noindex).
- [ ] Cancellation policy (`/cancellation-policy` — interim text; draft, noindex).
- [ ] Privacy policy legal review + a specific retention period (`/privacy` — interim "only as long as needed"; draft, noindex).
- [ ] Accepted payment methods and deposit policy (FAQ "How do I pay?" — interim: payment link, amounts in the quote).

## 8. Decisions (docs/12 "Owner decisions needed")
- [ ] Payment gateway & deposit policy.
- [ ] Lead storage: Google Sheet / Airtable / hosted DB → set `LEAD_WEBHOOK_URL`.
- [ ] Allow AI crawlers? Currently **allowed** in production `robots.txt` (recommended in docs/06 §7).
- [ ] Analytics tool (GA4 with consent, or cookieless Plausible/Umami/Cloudflare). Click and lead events are already pushed to `dataLayer`.

## 9. Setup (owner / developer accounts)
- [ ] GitHub: protect `main`; decide how `dev-2026` merges into `main`.
- [ ] Hostinger Node.js app connected to GitHub (README → Deploy).
- [ ] Cloudflare: DNS, SSL Full (strict), cache rules, Turnstile keys, security headers.
- [ ] Email provider (Resend or Hostinger SMTP) for `hello@paradisetravels.lk`.
- [ ] Keystatic GitHub App (visit `/keystatic` on the deployed site and follow the setup).

## Homepage carousel — iStock licences (9 December 2026)

- [ ] Buy iStock licences for the 7 carousel photos and save the downloads as `src/assets/images/licensed/istock-<id>.jpg` — list in `docs/HERO-CAROUSEL-ISTOCK.md`.
