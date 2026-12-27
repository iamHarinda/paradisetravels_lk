# Phase 3 — proposed corrections requiring approval

These are review proposals, **not published changes**. The approved layout, photography, palette and typography remain locked. Application source, PHP handlers, analytics behaviour and credentials were not modified in Phase 3. See the release-readiness report for evidence and severity.

## 1. Consent handling and privacy text

Targets: `src/components/analytics/Analytics.astro`, `src/pages/privacy.astro`, and native-speaker review of related Korean copy.

- Before: initial GA4/Ahrefs loaders run after page load even without acceptance; Clarity starts on acceptance using the older consent API. Later withdrawal updates Google but sends no denial to the already-loaded Clarity instance.
- Proposed technical result: use the currently recommended Clarity consent mechanism to forward both grant and denial; verify withdrawal ends cookie-based tracking and handles subsequent visits. Whether all analytics should be blocked until acceptance is an owner/legal decision, not inferred from a cookie banner.
- Proposed policy result: describe actual data flows and consent options accurately. Explain that cookieless analytics can still involve requests; do not equate “no cookies” with “no personal data”. Identify providers/configurations and confirm session-replay masking before making anonymisation promises.
- Acceptance: fake-loader unit tests plus an explicitly approved controlled production-mode browser test that blocks outbound analytics while exercising accept, decline, withdrawal and reload. A real analytics transmission test requires separate approval.

References: [Microsoft Clarity consent V2](https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2), [Google consent mode](https://developers.google.com/tag-platform/security/concepts/consent-mode).

## 2. Truthful enquiry confirmation

Targets: `src/pages/thank-you.astro`, `src/pages/ko/thank-you.astro`; separately review backend notification status and operational process.

- Before: both thank-you pages say confirmation email has been sent. The handler ignores the traveller confirmation mail result and returns success after staff-mail handoff. A direct visit to a thank-you URL also has no receipt verification.
- Proposed English text for business review: “Thank you for your enquiry. Our team will review the travel details you submitted. If you need to follow up, contact us by WhatsApp or telephone.” This avoids promising a delivered confirmation email.
- Do not publish the Korean equivalent until a native reviewer approves it. Confirm the English page’s promised secure payment-link process before retaining it.
- Acceptance: preserve the existing success layout; test staff-mail failure, acknowledgement failure, direct visits and retries with isolated mail stubs. A delivered-message claim needs actual delivery evidence, not PHP `mail()` success alone.

## 3. Enquiry hardening

Targets: `public/api/_lead.php`, `public/api/trip-builder.php`, and frontend fields only if needed. Endpoint URLs and recipients stay the same unless separately approved.

- Turnstile: establish a release configuration check for both keys and allowed hostnames; decide explicit missing-secret behaviour. Do not turn a currently accepting endpoint into a rejecting endpoint without reviewing deployment/configuration together.
- Origin: define an allowed-origin policy for this stateless public form, including legitimate no-JavaScript submissions. Review the absence of CSRF/origin binding as a spam/abuse issue; there is no authenticated account action to impersonate here.
- Rate limiting: trust the Cloudflare visitor-IP header only behind a verified restricted proxy path. Make read/check/write atomic, handle storage failure explicitly, and confirm persistence/permissions on the real host. Keep the local test-only bypass off in production.
- Trip builder: validate numeric ranges, date formats, choice enums and nested lists on the server, with accessible field errors. Agree business limits before inventing allowed party sizes or trip durations.
- Duplicate handling: decide a bounded idempotency window and retention policy so browser/network retries do not produce repeated staff notifications. The present frontend guard only prevents concurrent submissions in one form instance.
- Notifications/webhook: decide whether best-effort acknowledgements and webhook delivery are acceptable or need monitoring/retry. Do not add a new database or external queue without explicit scope approval.
- Acceptance: rerun the isolated PHP audit and add expected rejection/retry/idempotency cases, then perform separately approved mailbox delivery testing. No production credentials should appear in fixtures or reports.

## 4. Business, leadership and Korean wording

Owner confirmation is required for the registered name spelling, office unit/address, operational public mailbox, landline, Chairman/Managing Director titles, Korea-experience statement, humanitarian background and portrait rights. Keep unverified extra corporate appointments and affiliations out of a release.

The approved logo contains the abbreviated name. Do not replace it to harmonise spelling. Confirm whether full and abbreviated company names are acceptable in legal metadata and PHP emails.

Korean content must receive native review, particularly the experience/fluency statements, visa guidance and the acknowledgement email claim. The Korean home uses generic “자세히 보기” links and some explorer cards lead to English destination pages. Proposed improvements should identify the destination and link to a genuine Korean equivalent where one exists; visible wording or route behaviour must be reviewed rather than silently changed.

KakaoTalk-labelled floating contact currently uses a telephone URL. Supply and approve an actual channel/account link, or approve a clearer label. Do not invent a KakaoTalk handle.

## 5. Legal and retention corrections

Targets: drafts of Privacy, Terms and Cancellation Policy. Keep proposed wording outside public routes until reviewed.

Questions to settle:

1. Who is the legal data controller and responsible privacy contact, using the confirmed address/name?
2. What is the actual retention/deletion process for staff mailboxes, backups, supplier records and any optional webhook store? Do not invent a 30/90-day retention promise.
3. Disclose the operational capture of IP address, landing page and campaign tags. Explain any child-age details needed for itinerary planning and minimise unnecessary collection.
4. Identify optional webhook processors, Google Maps on request, Turnstile on form interaction, analytics/session replay, international transfers and the relevant controls.
5. Have counsel verify applicable Sri Lankan/EU/UK rights and scope. The present blanket PDPA/GDPR statement is not a legal determination; the [DPA’s own current statement](https://www.dpa.gov.lk/notice.php) distinguishes provisions not yet in force.
6. Confirm quotes, deposits, payment methods, cancellation/refund handling, supplier responsibility, complaints and contact procedures. Do not invent contractual deadlines, liability exclusions or statutory promises.
7. Decide whether the existing privacy section adequately serves as the cookie notice or whether a separate policy is appropriate. Confirm consent retention/versioning and withdrawal behaviour.

## 6. Dependency remediation and deployment tooling

- Review the five npm package findings in `docs/qa/phase-3-dependency-audit.json`: undici, Vite and Zod (high), minimatch and its Keystatic dependency chain (moderate). Investigate build/dev exposure and select compatible patched versions with a lockfile diff and visual regression comparison.
- Do not run `npm audit fix --force`: npm’s suggested Keystatic change includes a large downgrade and is not an assessed compatibility fix.
- The existing deploy script automatically uploads a local `paradise-config.php` if present, deletes files from the prior manifest, purges caches and submits IndexNow. Deployment approval must explicitly address these side effects; a safer separated secret-management/removal workflow should be reviewed first.
- Test rollback using a verified prior production artifact before enabling deployment. The approved-source snapshot is a local source backup, not a production artifact.

## Approval requested

Approve a bounded follow-up for the nonvisual reliability/security corrections above, with technical and native-language review where specified. Confirm business information and legal wording separately. This does **not** authorise package changes, production testing, credential changes, commit, push or deployment unless those actions are explicitly included in the approval.
