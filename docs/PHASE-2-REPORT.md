# Phase 2 — Premium experience and conversion

## Audit and priorities (before implementation)
Work continues on `feat/international-experience-upgrade`. Phase 1 changes are uncommitted and retained, including the new leadership, partnership and Bentota routes. No unrelated working-tree edits were identified or discarded.

1. Shorten the homepage: overlapping tours, five tall stacking cards, hotel showcase, itinerary cards, guide cards and a full globe/airline section produce a very long page. Keep all underlying routes, the island explorer and search; use compact signature experiences and service links instead of repeating every catalogue.
2. Make traveller and professional journeys distinct: primary trip-planning CTA, destination discovery and a discreet partner link. Replace tentative B2B phrasing with practical proposal stages and one existing enquiry form.
3. Rewrite About, leadership and service presentation around customer needs, process and scope. Keep the company’s 2007 history separate from the Chairman’s supplied personal experience.
4. Improve Bentota as the destination model, and add useful itinerary/nearby links to existing destination pages through their shared template without inventing transfer times or guarantees.
5. Investigate homepage LCP under consistent mobile Lighthouse conditions before/after. The current hero photo is already eager/high-priority with AVIF/WebP; previous reports identify render delay rather than a missing priority hint. Audit animation, fonts and page complexity before adding preloads.
6. Preserve form endpoints and security. Add frontend context/help and exercise error/retry/confirmed-success paths with intercepted local responses, never a real submission. Remove stale error-description references if found.
7. Audit EN/KO language navigation, metadata and genuine hreflang pairs; retain existing Korean copy and flag professional review needs. Investigate the skipped test: the prior single-project desktop configuration did not set `isMobile`, so the mobile-only smoke test intentionally skipped.

Existing design strengths: official logo, navy/blue/gold palette, responsive licensed photography, editorial serif, contact centralisation, local noindex, shared canonicals/social metadata, accessible navigation and a functional trip builder. Existing legal policies are marked draft; do not present them as legally approved.

## Safety boundary
Local changes only. No deployment, push, DNS, database, mail-recipient or secret changes. No new dependencies. Existing English and Korean content routes and working integrations remain available.


## Development and content delivery
- Homepage: supplied “Extraordinary Journeys. Meaningful Connections.” direction, primary planning CTA, destination CTA and discreet professional entry point. Compact five-category experience photography, a company introduction and destination/town search precede the preserved interactive island explorer. Services, reasons to travel, Korea connections, leadership, partner invitation and final enquiry follow in the requested order.
- Replaced repeated homepage catalogue presentations with concise links to their existing tours, hotels, flight, visa and guide routes. Components remain in the project; Korean homepage content and its existing presentations are retained. Desktop homepage height fell from the previous ~15,255px capture to 8,631px at 1440px width (the earlier capture is a visual reference, not a new three-run layout benchmark).
- About: rewritten corporate introduction, who we are, practical approach, vision, mission, seven values, international outlook and leadership. The company’s established-2007 statement is distinct from the Chairman’s individual experience.
- Leadership: professional introduction, Paradise Travels leadership, industry interests, Korea relationships, community outlook, future direction and professional enquiry link. The owner-supplied philosophy remains identified as supplied profile copy. Other corporate titles/affiliations remain withheld pending verification.
- Services: five customer-solution groups, each with audience, practical support, convenience and next step. Clear separation between established service areas and proposals requiring supplier confirmation. Existing air-ticketing and visa URLs retained; copy now explains fare rules, official-channel guidance, limitations and individual confirmation rather than promising approvals or immediate availability.
- Partnerships: dedicated B2B narrative, why Sri Lanka, collaboration value, proposal opportunities, experience photography, three collaboration stages and enquiry. Subject preselected as “International Travel Partnership”; helpful agency-specific prompts use the existing secure form component and unchanged PHP endpoint.
- Destinations: Bentota expanded with distinctive introduction, reasons to visit, beach/river considerations, two itinerary approaches, geographical context and internal planning links. The shared destination template adds travel-coordination guidance, qualified season advice and nearby-destination discovery for all 16 entries. Nearby suggestions use coordinates, not invented road travel times. Bentota is linked from the beaches experience.
- English collection review: retained useful destination and guide paragraphs rather than rewriting accurate material for novelty. Replaced all eight identical tour closing paragraphs with tour-specific planning advice; polished tour/experience introductions, contact and trip-planner copy, shared CTA text and the Chairman card bio. Existing travel dates, durations, prices and factual guide content were not independently re-certified wholesale.
- The existing ETA guide notice was checked against the official ETA portal on 9 November 2026; its `lastChecked` and primary source were updated. Its service CTA now explains that decisions remain with authorities. Remaining dated guides retain their own prior-check dates and owner/local-expert review requirements.

## Design and maintainability
Reused the official logo, blue/navy/gold tokens, self-hosted fonts, licensed photographs, existing media, card, heading, button, leadership and enquiry components. Added one small signature-experience component and shared travel-offer/process data used by the homepage, Services, About and Partnerships. No dependencies or backend handlers changed. Long-form service blocks and compact experience grids reduce repeated tall cards. Desktop dropdown and mobile drawer behaviour, keyboard focus, search suggestions, town search, trip-builder review and island explorer filtering remain functional.

The English hero presents content at first paint, retains manual slideshow navigation and delayed image loading, and avoids staggered text entrances and continuously transformed initial imagery. Existing Korean motion remains; reduced-motion visitors receive a still hero. Header transitions also respect reduced motion. All media continues through responsive AVIF/WebP components with dimensions and lazy loading below the fold.

## Enquiry behaviour
- Existing `/api/enquiry.php` and `/api/trip-builder.php`, recipients, Turnstile and notification setup preserved.
- Shared optional message help and context-specific label added without introducing new database fields.
- During submission the form exposes `aria-busy` and prevents duplicate concurrent submissions.
- Server field errors preserve original help-text associations. Retrying removes stale error IDs and restores valid descriptions.
- Success redirect requires both a successful HTTP response and backend `ok`; a misleading success-shaped HTTP 503 response cannot redirect to confirmation.
- Local tests intercept every submission exercised. No real enquiry, email, payment or booking was sent. Live delivery and Turnstile operation remain unverified.

## Technical validation
- `npm run check`: 149 files, 0 errors, 0 warnings, 0 hints.
- `npm run lint`: passed.
- Optimised static `npm run build`: 89 pages; staging/noindex preserved. The existing empty-testimonials content-collection warning remains; no testimonials were fabricated.
- `npx playwright test --config playwright.upgrade.config.ts`: 45 passed, no skipped executed cases. The two PHP-dependent cases are deliberately excluded from this static/no-submission suite; they are not reported as passing.
- Previous skipped mobile-menu test investigated and fixed to explicitly use a 375px viewport. It now executes and passes instead of skipping under the desktop-only configuration.
- Eight widths: 320, 360, 375, 390, 430, 768, 1024 and 1440. Coverage includes all 16 destination routes, all eight tour detail routes, core changed templates and the trip planner. No horizontal overflow or uncaught page errors in these cases.
- 105 internal URLs/anchors checked, no broken responses or missing anchor targets. Unique metadata and responsive main-image loading verified on the key changed English pages.
- Existing smoke checks passed for English/Korean templates, canonical/schema metadata, tour filters, destination and town search, trip-builder review, keyboard skip link and actual 404 status.
- Added and passed island-explorer filtering/card selection, desktop dropdown Escape behaviour and intercepted form error/network/retry/confirmed-success checks.
- Desktop/mobile screenshots reviewed. The final scrolled header computes navy text in reduced-motion mode; the logo, photographic hierarchy and CTA placement are retained.

## International readiness
The existing EN/KO mapping has reciprocal language metadata and passes HTTP checks for every mapped pair. Mobile language switching between English and Korean Contact passes. Pages without a Korean equivalent (including Partnerships) have no alternate-language SEO links; their navigation goes to the Korean travel homepage and its accessible label says so. No new machine-translated Korean copy was published.

Native Korean editorial validation remains required, especially the longer destination guides, visa and air-ticketing service descriptions, leadership wording and currency/seasonal phrasing. The English About page now contains additional company/approach sections not translated into Korean; the pages remain genuine company-introduction counterparts, rather than word-for-word translations. There is no Korean equivalent of the new leadership or partnership page.

## Performance benchmark
Three clean-profile Lighthouse mobile runs before and after, same local compressed static server (`127.0.0.1:4322`), HeadlessChrome 153, Lighthouse simulated mobile throttling (150ms RTT, 1638.4Kbps throughput, 4× CPU slowdown). No reports uploaded externally. Full raw reports remain in the operating system temporary directory under `paradise-phase2-audits`; durable numeric results are in `docs/qa/phase-2-lighthouse-summary.json`.

| Metric | Before | After |
| --- | --- | --- |
| Performance scores (three runs) | 95 / 95 / 95 | 97 / 96 / 96 |
| LCP (three runs) | 2.705 / 2.707 / 2.707s | 2.484 / 2.480 / 2.478s |
| Median LCP | 2.707s | **2.480s** |
| Median CLS | 0 | 0.0204 |
| Accessibility / best practices | 100 / 100 | 100 / 100 |
| Initial measured script transfer | 8,757 bytes | 2,155 bytes |
| Measured CSS transfer | 16,766 bytes | 16,572 bytes |
| Total measured transfer | 303,861 bytes | 400,539 bytes |

Median LCP improved by ~8.4% and meets the ≤2.5s target. Layout shift remains below the 0.03 project target, and total, script, font and stylesheet transfer remain below the project budgets. Total image transfer increased with the compact photographic presentation; image quality settings were not reduced to obtain the LCP result.

The actual LCP element is the eager/high-priority hero photograph. Reports showed rendering delay rather than a priority/discovery problem. The changes reduce repeated homepage DOM/presentations, remove critical-viewport entrance/continuous-image motion on English, and remove redundant homepage component scripts. No blanket image preloading, third-party optimiser or new font dependency was introduced. These are laboratory measurements, not field or production Core Web Vitals.

### Key-template Lighthouse mobile runs
| Route | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| /about | 99 | 100 | 100 | 69 | 2.108s | 0.0000 |
| /leadership/upul-thabrew | 99 | 100 | 100 | 69 | 2.108s | 0.0000 |
| /services | 99 | 100 | 100 | 69 | 1.953s | 0.0000 |
| /partnerships/south-korea | 97 | 100 | 100 | 69 | 2.405s | 0.0169 |
| /destinations/bentota | 98 | 100 | 100 | 69 | 2.255s | 0.0000 |
| /contact | 99 | 100 | 100 | 69 | 1.880s | 0.0000 |

Additional accessibility/best-practice audits of air ticketing, visa consultation, the tour index and a tour detail, the experience index and a beach experience, and the trip planner all scored 100/100 with no failed automated accessibility audits. In total, 14 distinct pages were audited including the homepage and six key templates. Durable supplemental scores are in `docs/qa/phase-2-accessibility-summary.json`.

SEO scores of 69 are expected in this staging build because indexing/crawling is intentionally blocked. Canonicals, titles, descriptions, social metadata and genuine hreflang pairs are tested separately. Local protection has not been added to production-only configuration. Automated accessibility scores do not certify full WCAG compliance; screen-reader and real-device checks remain distinct manual work.

## Outstanding verification before deployment
- Resolve address conflict: current repository/website uses No. 08, Old Kottawa Road, Mirihana, Nugegoda 10250; supplied material says 8/2/1.
- Public `hello@paradisetravels.lk` is preserved from existing configuration, but mailbox operation and actual delivery are not verified. No historical personal email added; no recipient/SMTP changes.
- Supplied landline is still unverified and unpublished. Existing mobile/WhatsApp/KakaoTalk contact remains centralised.
- The Chairman’s experience, humanitarian background and philosophy remain supplied biography, not independently verified corporate records. Reconfirm portrait permission/release before deployment.
- Additional positions, official company names and IHRO/Lions affiliations require current verification. No extra appointments, subsidiary relationships, endorsements, awards or partner agreements were invented.
- Korean copy requires professional review. Existing legal policies remain drafts requiring owner/legal review; no claim of legal approval was added.
- Destination transfer times, seasons, itineraries and provider capabilities retained from existing content still require the existing local-expert/owner checks. The source recheck for ETA does not verify every travel guide or Korean translation.

## Local preview and production safety
Development preview: **http://127.0.0.1:4321/** (running, HTTP 200 verified). Static QA server: http://127.0.0.1:4322/.

Review routes: `/`, `/about`, `/leadership/upul-thabrew`, `/services`, `/partnerships/south-korea`, `/contact`, `/destinations/bentota` and `/plan-your-trip`.

**Production deployment: NOT PERFORMED.** No push, DNS, live environment, database, production mail or booking changes. Phase 1 and Phase 2 changes remain local and uncommitted on `feat/international-experience-upgrade`. Stop for owner review; explicit deployment approval is required.
