# International experience upgrade — 9 November 2026

## Inspection before implementation
- Astro 7 static site, TypeScript, Tailwind 4, self-hosted Fraunces/Inter, Keystatic development CMS. Existing dependencies installed.
- Clean initial working tree on dev-2026, two commits ahead of origin. Work isolated on feat/international-experience-upgrade.
- English/Korean routes include tours, destinations, hotels, experiences, guides, services, contact, trip planner and legal pages. Preserve existing URLs, translations, map, filters and trip builder.
- Existing logo, owner-supplied portrait, blue/navy/gold tokens, photo-credit register and responsive AVIF/WebP media are suitable for reuse.
- Shared SEO already supplies canonicals, social metadata, breadcrumbs, JSON-LD, hreflang and generated sitemap. Staging defaults to noindex; preserve it.
- EnquiryForm posts to /api/enquiry.php; TripBuilder posts to /api/trip-builder.php. PHP mail recipients and Turnstile configuration stay unchanged. No real submissions permitted in QA.
- Responsive navigation, skip link, focus styling and reduced-motion support exist; verify modified templates across requested widths.

## Content architecture
- /: refreshed hero, company introduction, existing travel features and a concise partnership invitation.
- /about: company overview, mission, vision, seven values and leadership link.
- /leadership/upul-thabrew: supplied biography, tourism direction, business interests and attributed profile philosophy.
- /services: retain existing service detail pages and expand coordination categories with clear supplier conditions.
- /partnerships/south-korea: inbound/outbound cooperation, partner audiences and existing enquiry form.
- Existing destination routes retain their content and photography; add Bentota to the same collection/template.

## Outstanding verification
- Existing source-of-truth address is No. 08, Old Kottawa Road, Mirihana, Nugegoda 10250; supplied brief says 8/2/1. Preserve current address pending owner verification.
- hello@paradisetravels.lk is already configured publicly and documented by the repository. Mailbox operation has NOT been verified; no test email sent. Preserve existing usage and recipients without adding historical personal emails.
- Supplied landline +94 11 281 1766 is not confirmed in current business facts; do not publish it yet. Existing mobile/WhatsApp +94 77 393 9989 retained.
- Legal display name expanded to supplied Paradise Travels Private Limited; existing registered-name abbreviation represents the same supplied entity, not an independent legal verification.
- Additional supplied corporate appointments (Paradise Holdings, Kingdom of Solution Guarantee, Hevensa Global), IHRO/Lions affiliations, JO Paradise Holdings and Venus Kota require confirmation before public use; omitted from public profile.
- Supplied leadership biography and philosophy are owner-provided background, not independently verified records. Existing portrait is identified in repository comments as owner supplied; approval/release must be reconfirmed before deployment. Existing photo-credit records retained.
- Group/corporate and outbound Korea coordination are enquiry-led opportunities, not guaranteed operations or confirmed partnerships. Supplier availability and terms apply.

Production deployment: NOT PERFORMED. No infrastructure, secrets, mail configuration or live data changed.

## Implementation delivered
- Preserved the official logo, navy/royal-blue/gold palette, editorial typography, existing destinations, Korean pages, island explorer, hotel listings, tour filters, destination search, trip builder and contact integrations.
- Updated `/` with the supplied hero direction, separate tour/planning/partner calls to action, company introduction and a concise Korea partnership invitation. Shortened entrance motion; reduced-motion mode also disables slide transitions.
- Updated `/about` with company overview, vision, mission, seven values and Korea cooperation. A deliberate mobile headline break prevents font-induced reflow.
- Created `/leadership/upul-thabrew` with the existing owner-supplied portrait, biography, tourism leadership, business interests, international focus, community outlook and supplied philosophy. Included conservative Person schema with the existing verified Paradise Travels position only.
- Expanded `/services` with all eight requested coordination categories while retaining both existing service-detail URLs. Availability-dependent proposals are distinguished from existing services.
- Created `/partnerships/south-korea` with inbound opportunities, outbound enquiry support, partner audiences and the unchanged enquiry component/endpoint, with a partnership subject.
- Created `/destinations/bentota` in the existing collection/template. Other requested destinations and scenic-rail/tea experiences retain their established routes and content.
- Updated shared navigation/footer, legal display name, photo credits and accurate sitemap modification dates for changed pages. Contact page retained and verified.
- Corrected an existing footer credit accessible-name mismatch using visible link text plus a screen-reader new-tab notice.

## Photography provenance
Bentota photograph: Pavan Lulla, “Bentota Beach - panoramio.jpg”, CC BY 3.0. Source and licence are linked in `/photo-credits`; page notes explain web resizing/cropping. Source: https://commons.wikimedia.org/wiki/File:Bentota_Beach_-_panoramio.jpg . Destination background: Sri Lanka Tourism https://www.srilanka.travel/index.php?destination=19&route=attractions%2Fdestination . Existing images and their attribution are retained.

## Reproduce local verification
- `npm run check`
- `npm run lint`
- `npm run build` (staging/noindex; no deployment script)
- `npx playwright test --config playwright.upgrade.config.ts` (serves static build on port 4322; excludes two PHP-dependent cases)
- `npm run dev -- --host 127.0.0.1` (live development preview on port 4321)

The static browser suite does not run the PHP server-validation submission test or the combined PHP health test. Equivalent static sitemap/robots/company-summary checks and new safe browser validation are covered separately. No real enquiry was submitted; mailbox delivery, live Turnstile and PHP mail operation were not tested. Automated accessibility checks do not establish full WCAG conformance; assistive-technology and real-device review remain advisable.

## Actual validation results
- Final Astro check: 145 files, zero errors, warnings or hints. ESLint passed. `git diff --check` passed.
- Final static build: 89 pages. Existing empty-testimonials collection warning remains; no fake testimonials were added.
- Final safe Playwright suite: 38 passed, 1 device-specific case skipped. New mobile navigation is tested independently. All eight requested viewport widths tested across ten routes, with no horizontal overflow or uncaught page errors.
- Existing English/Korean templates, tour filters, trip-builder review, town/destination search, keyboard skip link and 404 behavior passed regression checks.
- Internal-link audit: 55 distinct internal link targets checked from changed pages; zero broken responses.
- Sitemap includes the three new routes; staging noindex and Person schema checked. Shared canonical, social metadata and breadcrumb behavior preserved.
- Desktop and mobile screenshots inspected. About font-loading CLS corrected from 0.166 to 0; footer accessible-name audit finding corrected and rechecked.

### Local Lighthouse (mobile simulation, single runs)
| Template | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 95 | 100 | 100 | 69 | 2.7 s | 0 |
| About | 99 | 100 | 100 | 69 | 2.2 s | 0 |
| Leadership | 99 | 100 | 100 | 69 | 2.1 s | 0 |
| Services | 99 | 100 | 100 | 69 | 2.1 s | 0 |
| Partnerships | 98 | 100 | 100 | 69 | 2.3 s | 0 |
| Bentota | 98 | 100 | 100 | 69 | 2.2 s | 0 |

SEO scores of 69 reflect intentional staging `noindex`/robots blocking, which remains enabled. These runs do not certify production SEO or field performance. Leadership/services/partnerships/Bentota runs preceded the shared footer label correction; About and Home were re-audited after that fix with no failed automated accessibility audits. The homepage LCP measurement must be compared with the 2.5s project hard limit; any excess remains a pre-deployment performance follow-up. No Lighthouse reports were uploaded externally. Raw local reports are in /tmp/paradise-*-lighthouse*.json.

## Preview and production status
- Development preview confirmed HTTP 200: http://127.0.0.1:4321/
- Static QA preview: http://localhost:4322/
- Branch: feat/international-experience-upgrade. Changes are local and uncommitted for review; no push performed.
- Production deployment: NOT PERFORMED.
- Await explicit owner deployment approval after reviewing the local preview and outstanding verification above.


## Phase 2 continuation
The subsequent premium-experience/content/conversion work and current measurements are recorded in [PHASE-2-REPORT.md](PHASE-2-REPORT.md). The Phase 1 figures above are historical; use the Phase 2 report for the current local preview and validation results.
