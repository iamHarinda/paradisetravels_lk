# Phase 4 — nonvisual consent and enquiry improvements

Date: 9 November 2026. Status: implemented and locally verified. **Production deployment remains NOT APPROVED.** No commit, push, deployment, real enquiry, real email, production database or infrastructure change was performed.

## Approved scope

`PHASE-3-PROPOSED-CORRECTIONS.md` was reviewed before implementation. Work was limited to consent withdrawal/preferences, accurate confirmation copy, enquiry validation/abuse/retry handling, compatible fixes for the original dependency findings, and associated automated QA. The owner separately approved **ten-minute hashed submission receipts**. No database migration, new external service, queue, scheduled task or mailbox retention policy was introduced. Existing analytics, Turnstile, mail and optional webhook integrations are retained. Business information, design, photography, legal terms and deployment tooling were not revised.

The existing uncommitted Phase 1–3 work was preserved. Phase 4 changes are compared against `qa/phase-4-before.json`, rather than attributed wholesale from `git diff`. HEAD remains `b1dfac8211bb7afb38dc6b48a783800b239fdd06`.

## Implemented behaviour

### Consent

- Google Analytics, Clarity and Ahrefs now wait for explicit acceptance or an existing saved grant. Initial, declined and invalid/unavailable preferences release no optional analytics loader or application events.
- The existing footer preference control reopens the existing card without changing the active choice. The existing `pt-consent` browser preference is retained; no new consent expiry/version policy was invented.
- Withdrawal cancels pending loaders, forwards Google denial and Clarity Consent V2 denial, disables GA, removes accessible recognised analytics cookies and unloads already-running vendors through a page reload. A saved denial prevents reloading them. Cross-tab withdrawal is handled.
- The existing banner design is unchanged. Its provider list and the English privacy analytics section describe all three providers and the actual withdrawal behaviour. The Korean banner provider list was updated, but native/legal review remains outstanding. No anonymisation or delivery guarantees were added.

Files: `src/scripts/consent.ts`, analytics components, `src/lib/analytics.ts`, and the analytics section of `src/pages/privacy.astro`.

### Enquiries

- English and Korean thank-you pages no longer claim that a confirmation email was sent. The English page uses the proposed approved wording. The Korean email claim was removed without inventing a new Korean translation; the existing team-review sentence remains.
- The shared PHP handler rejects invalid request methods, unsupported content types, bodies over 64 KiB, cross-site/disallowed origins, malformed UTF-8, nested/scalar mismatches, overlong values and invalid options. Missing Origin/Referer remains supported for legitimate privacy/no-JavaScript clients, subject to spam checks.
- Trip server validation mirrors existing field choices and limits: days 1–90, adults 1–100, children 0–50, valid calendar dates and listed options/interests. No new business limits or child-age policy were invented.
- The existing five-attempt/ten-minute rate window uses an atomic lock. Cloudflare visitor headers are trusted only from its verified proxy CIDRs, with an optional sample-config override. Missing storage/configuration fails safely; public Turnstile verification fails closed and checks the returned hostname. Local bypasses require genuine loopback requests; the rate bypass additionally requires PHP's local server.
- Safe generic failures hide PHP/transport/configuration details. API responses are noncacheable. Frontend retries reset CAPTCHA, retain accessible field errors, reveal the affected trip step, and accept only the existing same-origin English/Korean success destinations.
- Existing recipient configuration, mail templates, endpoints and optional webhook integration remain. Actual ignored configuration and SMTP credentials were not read or modified for QA.

### Approved duplicate handling

Receipts use an HMAC filename derived from normalised submitted values and the existing verification secret. Files contain only a P/S/F state and timestamp, with restrictive permissions; no contact details or enquiry contents are written to receipt storage. Campaign/page metadata does not change duplicate identity.

Within 600 seconds, a successful duplicate returns success without repeating staff mail, traveller acknowledgement or webhook. Concurrent requests receive a retry response; uncertain staff handoff is suppressed with a contact fallback. A known failed mail handoff can be retried. Receipt state is recorded before best-effort acknowledgement/webhook processing. This is a bounded duplicate safeguard, not a durable exactly-once delivery queue.

**Retention implementation limit:** records expire logically at 600 seconds and expired unlocked records are removed during subsequent request cleanup. On an idle server, an expired file may physically remain until the next request or host temporary-file cleanup. No background cleanup service was added. Rate-limit storage keeps its existing window/policy. Real mailbox/webhook retention remains outside this approval.

## Dependency review

Only three installed package versions changed; lifecycle scripts were disabled during installation. Scoped Zod overrides preserve the separate Zod 3 dependency used by browser tooling.

| Original finding | Applied change | Result |
| --- | --- | --- |
| Vite, high | 8.3.2 → 8.3.3 | Patched, build/browser/visual checks pass |
| undici, high | 8.11.2 → 8.12.2 | Patched; engine requirement unchanged |
| Zod, high | 4.6.5 → 4.6.6 | Patched; Astro/sitemap scope only |
| minimatch, moderate | Deferred | Installed 10.x has no compatible published patch; available 11.x remediation is a major change |
| Keystatic chain, moderate | Deferred | npm suggests Keystatic 0.0.46, a substantial downgrade; not applied |

The production dependency audit now reports **0 high, 2 moderate**, down from the original three high/two moderate findings. The complete development tree still reports **14 high, 16 moderate and 2 low** findings. These broader tooling chains are recorded, not represented as resolved; reassessing major tooling changes requires separate scope approval. Do not run `npm audit fix --force`. The undici runtime requirement was already Node ≥22.19; Node 26.10 was used for these checks. Patch overrides require review during future dependency maintenance.

Evidence: `qa/phase-4-lock-changes.json`, `qa/phase-4-production-dependencies.json`, `qa/phase-4-all-dependencies.json`.

## Verification

| Check | Result |
| --- | --- |
| Astro type/content check | 153 files; zero errors, warnings or hints |
| ESLint | Passed |
| Staging build | 89 content pages, passed; staging remains noindex |
| Full local browser regression | **69 passed**, 0 failed |
| Isolated PHP pipeline suite | **75 passed**, 0 failed |
| Actual production-mode consent bundle | **8 checks passed**, inert vendor stubs; zero real external requests |
| Approved screenshot comparisons | **9 exact matches**, maxDiffPixels 0 |
| Affected-page accessibility audits | Contact, trip planner, privacy and thank-you: **100 each**, no reported failures |
| Homepage Lighthouse, three runs | Performance 96–97, accessibility 100, best practices 100; median LCP **2,480 ms** vs Phase 3 **2,479 ms** |

The nine screenshot comparisons cover desktop home/about/leadership/services/partners/contact and mobile home/services/partners. They use existing Phase 2 images without updating baselines or relaxing thresholds. Responsive image warming reproduces the original baseline capture conditions. The screenshots cover the staging presentation; production consent interaction is tested separately. All compared Astro style blocks, global styles/tokens, images, logos, fonts, unaffected source and deployment files match the before inventory/approved archive. The only visible text edits are the approved consent/privacy and confirmation corrections. No layout/style changes were made.

The PHP harness copies handlers into a temporary fixture, supplies synthetic `.invalid` addresses/configuration, disables native transport functions and uses asserted stubs. It tests staff failure, acknowledgement failure, escaping, server limits, CAPTCHA failures, proxy spoofing, atomic rate limits, parallel duplicates, successful replay, uncertain handoff, retry and expiration/cleanup. The browser tests intercept enquiry responses and external traffic. Two incompatible legacy static-preview smoke patterns remain excluded by the documented QA config; isolated PHP tests cover the actual server behaviour and the upgrade suite separately checks indexing.

The production-mode build was written only to `/private/tmp/paradise-phase4-production` using Astro's build command, without packaging, uploading or live verification. Its test exercises the real bundled controller and existing consent buttons/footer control, intercepts all nonlocal requests, and substitutes inert scripts for the three vendors. Controller/browser tests additionally cover vendor denial queues, blocked storage, application event gating and cross-tab changes.

Reproduction commands:

```sh
npm run check
npm run lint
npm run build
python3 scripts/test-enquiry-phase4.py
npx playwright test --config playwright.upgrade.config.ts
SITE_ENV=production npx astro build --outDir /private/tmp/paradise-phase4-production
node scripts/test-consent-production-phase4.mjs
node scripts/audit-experience.mjs phase4-home / 3
```

Evidence: `qa/phase-4-regression.json`, `qa/phase-4-enquiry-tests.json`, `qa/phase-4-production-consent.json`, `qa/phase-4-design-preservation.json`, `qa/phase-4-performance.json`, and `qa/phase-4-accessibility.json`. SEO scoring in local Lighthouse is reduced by intentional staging noindex.

## Remaining release gates

The Phase 3 release hold remains. Owner confirmation of legal/company/address/contact and leadership claims/portrait rights, native Korean review, legal/privacy/terms review, and verification of the existing secure payment-link statement remain outstanding. This work does not certify those claims.

Before any separately approved production release, verify paired public/secret Turnstile keys and approved hostnames, host PHP extensions and temporary-storage permissions/persistence, actual mail delivery and best-effort webhook operation using explicitly authorised controlled tests. PHP `mail()` handoff success is not proof of delivery. No real mailbox, CAPTCHA service or webhook was contacted in these tests. Cookie deletion covers accessible known first-party analytics cookies; inaccessible third-party/HttpOnly cookies cannot be cleared by page JavaScript. No actual vendor/session-replay masking verification was performed.

The deployment script's existing automatic configuration upload, prior-manifest deletions, cache purge and IndexNow side effects remain unchanged and unapproved. A verified production rollback artifact and deployment-specific approval remain necessary. The approved source archive is not a production rollback artifact.

## Local preview

Development preview remains running in the background at **http://127.0.0.1:4321/** (verified HTTP 200). Static QA preview is on port 4322. Local previews are not configured to send real enquiries. **Do not commit, push or deploy this work without separate approval.**
