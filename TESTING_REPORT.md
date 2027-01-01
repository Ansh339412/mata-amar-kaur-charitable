# Local verification · v10

Release decision is hold for private staging and owner approvals. Tests used isolated PostgreSQL and artificial records. No transfers, real financial receipts, remote SQL operations, hosting changes or mail deliveries were made.

| Check | Result and evidence |
|---|---|
| Baseline | v9 npm test passed before edits. The v10 clone retains the same baseline Git commit. |
| Pipeline | npm run staging:check passed with local preview settings. Node 24, strict unused-code TypeScript checks, Prettier, Vite and Wrangler Functions compilation succeeded. This uses a local worker asset stub. No Cloudflare project was accessed. |
| Database | scripts/check.mjs passed PGlite DDL, role restrictions, publication conflicts and scheduling, JPEG cover round trip, contact and newsletter simulation, rate limits and opt-in traffic. Revocation and reapplication of 010 preserved both simulated reports. |
| Finance | Checked disabled form, invalid input, injected status field, missing consent, duplicate reference normalisation, search, counts, denied origins, unauthorised actor, revocation, unknown object, invalid amount and reference, repeated decisions, reason requirement, rejection, receipt gates, receipt privacy and history. |
| Identity and failure handling | scripts/access.mjs used a temporary signing key and mock issuer. Valid, malformed, expired and wrong-audience tokens, missing settings, redacted database failure and build guard failures passed. |
| Edge | scripts/edge.mjs checked 13 routes and one incorrect origin. Anonymous manager and direct API access returned 401. No approved bank configuration yielded null. Public receipt route returned 404. Missing database configuration returned 503. Preview robots denied crawling. |
| UX | Chromium at 320, 390, 768, 1024, 1366 and 1920 CSS pixels. scripts/browser.py passed navigation, skip link, Escape, carousel focus, reduced motion, form failure, unavailable bank details, simulated report, staff review, rejection, issuance, traffic, activity, cover upload and print media. Inspected the simulated PDF text for watermark and masked reference. No recorded page exceptions or horizontal overflow in checked flows. |
| Page matrix | scripts/routes.py checked 36 public HTML documents at six widths, including the missing-page template. 216 layout checks passed with headings and no detected horizontal overflow. |
| Accessibility | axe-core WCAG A and AA rule subsets found zero violations on eight selected public and staff states at 390 px. This is a limited automated check. No WCAG certification. |
| Build contents | 37 HTML files and 1,633 local reference occurrences passed static path checks. Approximate gzip sizes in kB were 12.93 public JS, 8.09 staff JS, 80.24 shared JS, 10.99 public CSS and 3.17 staff CSS. Local WebP files, font display swap, intrinsic image areas, below-fold lazy loading and reduced-motion rules are retained. |
| Dependencies and credentials | npm audit reported zero known vulnerabilities across 236 dependencies. Limited pattern scanning passed. Independent secret scanning and security review remain outstanding. |

## Reproduction

Install Node 24 and run npm ci. Run npm run staging:check locally, then npm audit. For the browser scripts use Python Playwright, set CHROMIUM to a compatible executable and AXE_PATH to the local axe-core distribution's axe.min.js. Run npm run browser and python scripts/routes.py. Use COVER_FIXTURE pointing at /tmp/cover10 from the browser run and rerun npm test for the valid JPEG database round trip. Browser tests intercept local fixture responses and never initiate transfers.

## Remaining release gates

- [ ] Owner evidence for all blocking register rows, including branding, illustrations, policy wording and operating procedures.
- [ ] Private tenant, approved domain, DNS, TLS, Access, signed-in and revoked user checks, protected aliases, deployed CSP and actual mail delivery.
- [ ] Neon branch isolation, grants, real concurrent decision tests, backup restore, incident exercise and approved retention.
- [ ] Firefox, WebKit, physical devices, assistive technologies, browser zoom, copy permissions, real printing and field performance. Chromium was the available test engine.
- [ ] Final independent review and explicit publication approval.
