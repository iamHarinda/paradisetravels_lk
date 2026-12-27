# Phase 3 — Release readiness

Date: 9 November 2026 (Asia/Colombo)  
Branch: `feat/international-experience-upgrade`  
Recommendation: **HOLD RELEASE — approved design preserved; factual, privacy, security and delivery gates remain open.**  
**Production deployment: NOT PERFORMED.** No commit, push, DNS, database, credential, live configuration or booking changes.

## 1. Approved design preservation

The Phase 2 visual design remains locked. No application source, approved photography, layout, typography, brand token, navigation behaviour or PHP endpoint was changed in Phase 3.

- A source-only local checkpoint contains **415 files**: `/private/tmp/paradise-approved-phase2-2026-11-09.zip` (12caa49dc7ff72b46bba64e5b7d0197f897d801eb90272ac510d4fed9b6f8bd6).
- Full file paths, sizes and SHA-256 hashes: [approved inventory](qa/phase-3-approved-inventory.json).
- Ignored `.env` and `paradise-config.php` are not in the archive. Their existence was checked, but their contents were not read or printed. No credentials were copied into QA fixtures or reports.
- Inventory covers the existing source/configuration/lockfile, approved assets, public files, content, documentation and tests. HTML inventory: [built pages before QA](qa/phase-3-built-pages-before.json).
- Rebuilding produced **107 byte-identical HTML files**: 89 content pages, 17 legacy redirect documents and one Naver verification file. **No approved runtime file changed.** All 769 referenced asset paths resolve.
- Only one existing QA file changed: `tests/upgrade.spec.ts` now checks indexing according to the selected build mode. Its previously unconditional local-noindex expectation would conflict with the existing production-mode CI build. Local noindex still passes. This is a test-only fix; public markup and behaviour are unchanged.
- New work consists of audit scripts, evidence and reports. [Preservation verification](qa/phase-3-static-audit.json) identifies the test-only delta explicitly.

The checkpoint is in temporary storage and is **not a production deployment or rollback artifact**. Copy it to an approved durable private backup location before relying on it long-term. Do not extract it over the working tree or upload it to `public_html`.

## 2. Git working-tree status and scope

HEAD remains `b1dfac8211bb7afb38dc6b48a783800b239fdd06`. Phase 1 and Phase 2 were already uncommitted at audit start and remain intact. Initial Git status is retained in the approved inventory. Existing changes cover company/leadership/partnership content, the compact homepage, services, destination links, shared form feedback, metadata dates and QA. No unrelated changes were identified among the initial files.

No index staging, commit, reset, stash, checkout, push or remote write was performed. The snapshot permits recovery of the current uncommitted approved source without requiring a commit. Its test-only pre-Phase-3 state is preserved even though the indexing assertion has since been corrected.

## 3. Business information consistency

“Consistent” below means verified against repository/compiled output, **not independently verified against company records or mailbox operations**.

| Detail | Current source/output | Assessment |
| --- | --- | --- |
| Brand | Paradise Travels | Consistent; logo retained. |
| Full company name | Paradise Travels Private Limited | Centralised in `src/lib/site.ts`, used in pages, footer and Organization/TravelAgency data. Registered spelling still needs owner evidence. |
| Abbreviated company name | Paradise Travels (Pvt) Ltd | Remains in approved logo alt text, legal meta descriptions, map query and PHP notification footer. Do not silently change a registered/brand spelling; confirm acceptable usage. |
| Address | No. 08, Old Kottawa Road, Mirihana, Nugegoda 10250, Sri Lanka | Consistent across central site data, schema and PHP email constants. Supplied brief instead says **8/2/1**; owner must resolve the unit/address conflict. |
| Telephone / WhatsApp | +94 77 393 9989; `tel:+94773939989`; `wa.me/94773939989` | Formatting and links consistent. Operational ownership not independently tested. |
| Landline | Supplied +94 11 281 1766 | Not confirmed in source of truth; remains unpublished. |
| Email | hello@paradisetravels.lk | Only business email found in built public HTML. Central site data and PHP defaults agree. Mailbox delivery is unverified; real server recipients were not read. |
| Company history | Established 2007 | Existing owner/repository fact; not confused with Chairman’s personal three-decade experience. |
| Leadership | Upul Thabrew; Chairman & Managing Director | Name/title match team data, portrait alt, caption and Person schema. Short “Chairman” wording is used in prose/headings. Owner record in `CLAUDE.md` confirms spelling/title; current documentary confirmation is still requested for release. |
| Extra appointments/affiliations | No named external appointments on the new profile | Paradise Holdings, Kingdom of Solution, Hevensa, IHRO/Lions, JO Paradise and Venus Kota appointments/relationships were not added as verified public credentials. |

PHP notification constants duplicate business data separately from TypeScript. The current contacts agree, but any approved future correction must cover both. Current secret configuration can override mail recipients; defaults alone do not prove live routing.

## 4. Leadership and outstanding factual verification

`/leadership/upul-thabrew` has an existing original portrait, descriptive alt text, professional introduction, Paradise Travels role, supplied Korea-experience statement, business/community interests and supplied philosophy. Person schema contains the person’s name, current Paradise Travels role and organisation URL; it does not invent awards or external appointments.

The team entry remains `reviewed: false`. The three-decade experience and humanitarian background are supplied biography, not independent verification. The source comment identifies the portrait as owner supplied in October 2026; no release/permission document is present. Approved visual design is not treated as documentary confirmation of every credential or image right. Unverified additional affiliations remain omitted. Existing biography statements must receive factual approval or approved replacement wording before publication of this release.

## 5. Enquiry system assessment

Pipeline: existing static form → `/api/enquiry.php` or `/api/trip-builder.php` → field parsing and spam guards → PHP `mail()` handoff for staff → best-effort traveller acknowledgement → optional webhook → success response. This is **PHP mail transport**, not a newly configured SMTP integration.

**Positive controls observed:** POST-only handling; required name/email and enquiry-message checks; field length caps; email-format validation; escaped HTML notification fields; MIME/header encoding; honeypot; nominal five attempts per ten minutes per IP; Turnstile verification when configured; no-store JSON/error responses; frontend native validation, accessible field errors, `aria-busy`, concurrent-submit guard and success redirect conditioned on HTTP success plus `ok`.

**26 isolated PHP cases passed** using exact copied handlers in a synthetic directory tree. Native `mail` and `curl_exec` were disabled and replaced with local stubs; no real configuration was loaded, no form was submitted over HTTP and no real mail/webhook/Turnstile request was sent. Cases cover method/honeypot, malformed fields, header-injection email rejection, decoded HTML escaping, rate threshold, spam-check failure/success, staff failure, traveller acknowledgement failure, webhook failure, cross-origin input and trip-detail bounds. [Evidence](qa/phase-3-enquiry-audit.json), reproducible with `python3 scripts/audit-enquiry.py`.

Findings:

- Empty Turnstile secret bypasses verification. The **local staging contact build has no Turnstile widget**, so live deployment needs a paired public-key/secret configuration check. Live values were not inspected.
- Turnstile checks `success` only, without explicit returned hostname/action validation.
- No Origin/Referer check or CSRF binding in the handler. These are public stateless forms, so the immediate issue is abuse/spam rather than authenticated-account impersonation. Cloudflare/WAF controls may add protection but were not verified.
- `HTTP_CF_CONNECTING_IP` is trusted whenever supplied. Unless the origin is restricted to trusted proxy traffic, a spoofed header changes the rate bucket. The isolated audit demonstrates this code path; it does not assert that the live origin is reachable directly.
- Rate-limit read/check/write is not one atomic transaction; storage write errors are suppressed. Parallel-worker robustness/host permissions need a reviewed design.
- Trip detail strings are capped but dates, party counts, durations and choices lack semantic server-side validation. A synthetic invalid date/negative count is accepted by the copied handler.
- Frontend duplicate protection is per in-flight form only. No persistent idempotency exists for retry after a lost response, refresh or another tab.
- Staff `mail()` false returns 502. PHP `mail()` true means transport acceptance, **not recipient delivery**. Traveller acknowledgement and webhook failures still return success and have no retry/monitoring queue.
- Both thank-you pages claim acknowledgement email was sent even when that mail call failed; direct thank-you-page visits also do not prove receipt. The English page additionally promises a secure payment-link step needing business confirmation.
- PHP 8.5 emits a `curl_close()` deprecation on the tested cURL paths. The audit captures it separately; deployment must use a compatible supported PHP setup with errors not displayed to visitors. No handler was changed.

**A separately approved controlled live delivery test is required** to verify mailbox reception, reply routing, spam-folder placement and any traveller acknowledgement. That approval must identify permitted test recipients; it is not implied by this audit. Mail settings/SMTP credentials remain unchanged.

## 6. Korean content assessment

All **22 built Korean pages** loaded in the 375px mobile layout with `lang="ko"`, no horizontal overflow and no uncaught page errors. All 55 distinct internal targets extracted from these pages resolved. [Korean audit](qa/phase-3-korean-audit.json).

The existing EN/KO mapping still passes reciprocal hreflang and mobile language-switch tests. No new alternate-language links or translations were added. Core company/contact fields derive from `SITE`; Korean Contact uses its localised form and map labels. New English Leadership/Partnerships have no Korean counterpart and correctly omit SEO language equivalence. English About/Services contain new material not fully represented in Korean.

Native review remains required for biography/fluency statements, visa guidance, service scope, acknowledgement wording and natural professional tone. The Korean home’s explorer uses generic “자세히 보기” link text and some cards lead to English destination routes despite Korean equivalents. Lighthouse reports this extra descriptive-link SEO issue (61 rather than the usual staging 69); it is **not explained by noindex alone**. Visible Korean wording and destination routing were not silently changed.

KakaoTalk-labelled floating contact uses a `tel:` fallback rather than a verified channel link. Supply/approve the actual channel or a clearer label. This is a usability limitation, not evidence of a tested KakaoTalk integration.

## 7. Legal and privacy findings

Privacy, Terms and Cancellation are visible **drafts**, stay noindex and are excluded from the sitemap. No reviewed cookie policy exists separately; the Privacy draft contains an analytics/cookie section and the footer offers cookie settings.

- Privacy broadly promises deletion, limited use and rights without an approved retention schedule/controller process. The handler emails the visitor’s IP, landing page/campaign tags and optional trip details to staff; it can also forward them to a configured webhook. IP, optional webhook processors, cross-border handling and mailbox/backup retention need explicit assessment/disclosure.
- The policy’s “no personal identifiers”, “stores nothing” and “anonymised recordings” descriptions require vendor/configuration validation; cookieless does not establish that no personal data is processed.
- GA4/Ahrefs loaders run before acceptance in the production-only source. Clarity loads after grant. **Withdrawing consent is not forwarded to an already-loaded Clarity instance.** A fake-DOM/source simulation confirms the gap without any real analytics requests: [consent audit](qa/phase-3-consent-audit.json).
- Maps load on visitor request; Turnstile loads on form interaction if configured; fonts are self hosted. Those flows, supplier disclosures and any child-age collection need to be reflected accurately.
- The current blanket PDPA/GDPR rights wording needs counsel review. The [DPA’s current statement](https://www.dpa.gov.lk/notice.php) distinguishes provisions not yet commenced; this report does not certify legal scope/compliance. [Google](https://developers.google.com/tag-platform/security/concepts/consent-mode) describes consent-mode pings; [Microsoft](https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2) documents grant/denial propagation.
- Terms/cancellation are short quote-led summaries, not approved comprehensive contracts. Confirm actual deposit/payment, refunds, complaints, supplier responsibility and business processes before adding promises.

Proposed corrections and decision points are in [PHASE-3-PROPOSED-CORRECTIONS.md](PHASE-3-PROPOSED-CORRECTIONS.md), **outside public pages**. No legal/consent text was published or silently rewritten.

## 8. Performance measurements

Same approved static output, local compressed server `127.0.0.1:4322`, Chrome 153, Lighthouse mobile simulation with 150ms RTT/1638.4Kbps throughput/4× CPU slowdown, fresh profiles per run. [Numeric evidence](qa/phase-3-performance.json).

| Run set | Performance | LCP values | Median LCP | CLS |
| --- | --- | --- | --- | --- |
| Phase 2 reference | 97 / 96 / 96 | 2.484 / 2.480 / 2.478s | 2.480s | ~0.0204 |
| Initial Phase 3 (browser tests also running) | 96 / 96 / 97 | 2.568 / 2.496 / 2.481s | 2.496s | ~0.0204 |
| Isolated Phase 3 repeat | 97 / 96 / 96 | 2.479 / 2.479 / 2.482s | **2.479s** | ~0.0204 |

The isolated repeat reproduces the prior result within measurement noise, meeting the ≤2.5s median target. The first concurrent run included one over-target sample; the site has little LCP margin and should be checked on the final host after approved deployment. No visual change or speculative performance optimisation was made. Accessibility/best-practice scores remain 100. These laboratory results do not certify field performance.

## 9. Automated test results

| Check | Actual result |
| --- | --- |
| Astro check | 149 files; 0 errors/warnings/hints. |
| ESLint | Passed, including after the test-only correction. |
| Optimised static build | 89 content pages built; existing empty-testimonials collection warning only. |
| Existing safe Playwright suite | **45 passed**, no executed case skipped; 8 requested widths (320–1440px), explorer/search/trip-builder/navigation/forms/metadata verified. |
| Test-only indexing correction | Additional targeted check passed. Production build mode is now expected to index; the local staging build still must not index. No production build was deployed or enabled. |
| Fresh Lighthouse audits | 18 English/Korean pages scored 100 accessibility and 100 best practices; homepage repeat also scored 100/100. SEO is 69 under staging protection except Korean home (61, with the additional descriptive-link finding). [Evidence](qa/phase-3-accessibility.json). |
| PHP syntax | `_lead.php`, enquiry, trip-builder and health all pass `php -l`. |
| PHP pipeline | 26 isolated cases passed, with native outbound functions disabled. |
| Full built-site static audit | 89 content pages, 17 redirects, 1 technical Naver file; 282 unique internal targets/anchors and 769 asset paths; zero missing targets/assets, zero content-page metadata issues. |
| Korean browser audit | 22 pages, 55 internal targets; no broken responses, overflow or uncaught page errors. |
| Preservation | All approved runtime files and all 107 generated HTML files unchanged. Only the documented test assertion differs from the checkpoint. |

The established static Playwright config deliberately excludes two PHP-dependent smoke cases. They are **not** reported as passing; the isolated PHP audit supplies safe branch coverage without using a live mailbox. Native-screen-reader/manual language review and actual production mail receipt remain untested.

Local noindex/robots protection remains enabled; production-only analytics are absent from the staging output. Canonicals retain the live apex HTTPS URL. Ownership verification file intentionally lacks normal page metadata and is counted separately rather than treated as a content-page defect.

## 10. Security findings and severity

| ID | Severity | Finding / release condition |
| --- | --- | --- |
| B01 | BLOCKER | Confirm registered company identity and resolve the address conflict before release claims are approved. |
| B02 | BLOCKER | Approve leadership factual statements and portrait rights; unverified additional appointments must remain omitted. |
| B03 | BLOCKER | Approve legal/privacy terms and resolve consent withdrawal/disclosure mismatch before analytics-enabled release. |
| B04 | BLOCKER | Establish approved live mail-routing/delivery evidence and paired Turnstile configuration. Local stubs cannot prove reception. |
| B05 | BLOCKER | Approve a deployment/backup procedure that does not silently overwrite secrets or delete remote files. Explicit deployment approval is still absent. |
| H01 | HIGH | Existing Clarity grant is not revoked on a later decline; review the legacy consent API and actual vendor settings. |
| H02 | HIGH | Public confirmation text promises an email that backend best-effort acknowledgement does not guarantee; requires approved copy/process correction. |
| H03 | HIGH | Conditional fail-open spam protection, unbound origin and trusted CF-IP header need release hardening/proxy verification. No authenticated session is involved. |
| H04 | HIGH | Five dependency package findings: 3 high (undici, Vite, Zod), 2 moderate (minimatch/Keystatic chain). Triage compatible remediation before release. |
| H05 | HIGH | Trip-builder values lack semantic server validation; settle business ranges and reject malformed values. |
| H06 | HIGH | No durable duplicate/retry handling; confirmation/webhook failures are best effort with no monitoring/retry. Obtain an explicit operational decision. |
| M01 | MEDIUM | Native Korean review, generic descriptive-link issue, missing English/Korean content parity and KakaoTalk fallback need review. |
| M02 | MEDIUM | Actual retention, optional webhook processors, IP/child-age handling, vendor configuration and rights procedures are unverified. |
| M03 | MEDIUM | Rate-limit read/check/write race and suppressed write failures; verify host storage/permissions and trust boundary. |
| M04 | MEDIUM | Local QA used Node 26.10.0 and PHP 8.5.12. Repository/CI targets Node 22; rerun the release candidate on that target and verify real hosting PHP/extensions/error settings. |
| M05 | MEDIUM | Live CSP currently observed as upgrade-only; no HSTS observed in this HEAD response. Consider a tested policy after reviewing all required origins, not a blind header change. |
| L01 | LOW | Remove obsolete `curl_close()` usage after compatibility review; PHP 8.5 deprecation was captured, not hidden as a passing runtime condition. |
| L02 | LOW | Strengthen future secret-file ignore rules and move the temporary checkpoint to approved durable storage. No existing ignored secret was exposed. |

`npm audit --omit=dev --json` exited nonzero because of findings. Installed versions: undici 8.11.2 via unifont/Astro; Vite 8.3.2 via Astro/plugins; Zod 4.6.5 via Astro/sitemap; minimatch 10.2.6 via Keystatic 0.6.9. These are package-level findings, not five independent CVEs. They concern the Node development/build dependency tree; Hostinger serves static output and PHP, with Keystatic/Node enabled only for local development. **No live exploitability conclusion is inferred from severity alone.**

[Dependency evidence](qa/phase-3-dependency-audit.json). Primary advisories include [Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5), [undici](https://github.com/advisories/GHSA-2m5v-pch6-74hx), [Vite](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) and [minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249). No install/update or `audit fix` was run; npm’s suggested Keystatic downgrade is not an approved compatibility solution.

Read-only public HEAD checks: HTTPS returned 200 with default TLS verification; HTTP returned 301 to the HTTPS apex. Observed nosniff, same-origin framing, strict referrer and permissions headers match the host/config intent. [Sanitised evidence](qa/phase-3-public-headers.json). This does not verify every production path or origin restriction. No production changes or real enquiries resulted from those reads.

## 11. Production readiness checklist and blockers

All boxes below are deployment-time/owner gates, **not actions performed now**.

- [ ] Close B01–B05 and explicitly accept/resolve HIGH findings with documented owners.
- [ ] Review the final source diff and approved inventory; approve a commit separately if wanted. A design sign-off does not authorise a commit/push/deployment.
- [ ] Select compatible advisory remediations in an isolated branch/candidate, inspect the lockfile, rerun QA and compare approved visuals. Keep the current preview available.
- [ ] Build the reviewed candidate with the agreed Node 22 toolchain and install from the lockfile. Confirm PHP version plus `mbstring`, `curl`, `mail()` support, errors-off/logging and writable rate-limit storage on the real host.
- [ ] Verify environment **names/settings** privately: `SITE_ENV`, search verification IDs, public Turnstile key, protected PHP mail/to/from/secret/webhook configuration, analytics accounts, and any deployment/cache credentials. Do not print secrets. Keep the local checkout staging/noindex.
- [ ] In a separate approved release workspace, build explicitly with production mode. Do not upload the present staging `dist/` or the source checkpoint. The Node adapter/Keystatic must not be deployed as an assumed shared-hosting Node service.
- [ ] Before upload, inspect release HTML for `index, follow` on intended public pages and no staging `noindex`/`X-Robots-Tag`; confirm intended noindex remains on thank-you/styleguide/legal drafts until legal approval changes that policy deliberately.
- [ ] Check production robots allows appropriate crawlers, restricts API/CMS/thank-you, and advertises `https://paradisetravels.lk/sitemap.xml`. Keep the local `Disallow: /` file unchanged.
- [ ] Validate canonical apex HTTPS URLs, genuine reciprocal hreflang, sitemap contents/lastmod, redirects and real 404s. Do not submit URLs/IndexNow until explicitly approved.
- [ ] Validate production analytics consent behaviour with vendor requests intercepted before any approved live telemetry test; inspect accept/decline/withdrawal, cookies and session-replay masking.
- [ ] Complete separately approved controlled mail tests for staff and visitor recipients, reply routing, provider conditions and spam placement. Check relevant domain-mail authentication privately; no mailbox/SMTP modification was done in this audit.
- [ ] Keep PHP config outside public root. Verify the host’s `_lead.php`/config deny rules, HTTPS redirects, security headers and caching across HTML, assets, forms and errors on real Apache/LiteSpeed. Static Node preview does not execute `.htaccess`.
- [ ] Confirm AVIF/WebP, CSS/JS/fonts and HTML load correctly on hosting; preserve hashed old assets during transition so existing pages do not lose dependencies.
- [ ] Back up the current live site and protected configuration securely, record versions/checksums and rehearse rollback in an isolated location.
- [ ] Review deploy-script side effects: it can upload a local PHP configuration, delete files missing from the previous manifest, purge Cloudflare and call IndexNow. **Do not run it under a general preview/build approval.** Separate secret and deletion approval is needed.
- [ ] Obtain explicit production deployment approval, then verify real HTTP/indexing/form/navigation/performance behaviour and keep rollback ready. Nothing in this report grants that approval.

## 12. Rollback plan

Before any future deployment, create an authorised backup of the actual live `public_html`, its `.htaccess`, previous asset manifest and separately secured server configuration. Label it by release/date/hash. Do not rely on the unverified existing root ZIP or the staging/source checkpoint as a known-good production artifact.

Rehearse restoring a backup into a separate directory and verify hashes, routes, PHP compatibility, headers and asset references. For an approved release, upload assets first and switch HTML/rules only after dependencies are available; avoid destructive removal during the rollback window.

If a release fails, use the authorised host process to restore the previous matched HTML/assets/rules as a set. Restore secrets only if they were intentionally changed and an explicit secure rollback was approved; do not overwrite unrelated configuration, data or other applications. Purge only the relevant cache with approval, verify HTTPS, public indexing and enquiry health through approved tests, and retain release logs. Do not rewrite Git history or reset this uncommitted working tree to roll back hosting.

## 13. Final recommendation and review checkpoint

**Hold deployment.** The visual design is preserved and local technical regression is strong, but the remaining factual/legal approvals, real mail verification, conditional security safeguards, consent gap and dependency triage prevent an unconditional release-ready recommendation.

Review the separate [proposed corrections](PHASE-3-PROPOSED-CORRECTIONS.md). Approve bounded nonvisual follow-up changes and confirm the business/legal facts before a new release decision. No factual/public wording, native Korean translation, dependency update, mail configuration or analytics behaviour was silently changed.

Development preview remains **http://127.0.0.1:4321/**. Static QA preview: http://127.0.0.1:4322/.

**Production deployment: NOT PERFORMED.** No commit or push. Stop here for owner review and explicit future production approval after blockers are closed.
