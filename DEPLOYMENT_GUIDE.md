# Private staging and controlled publication

**Status — staging build checked locally. No infrastructure changes authorised or performed.** The preferred host dhanoawelfare.org is a proposal only. The owner must check registration, availability, ownership and DNS control. Do not purchase or attach it without approval.

## 1. Isolate environments

Use a private repository. Keep Preview and Production in separate Access policies and Neon branches with different credentials. Use a clean preview database with synthetic records. Never clone real donor data to an open preview. Configure the Pages production branch explicitly. Confirm staging cannot promote automatically. The project name in wrangler.jsonc is proposed. Use the approved name and project ID before any remote operation.

Protect every preview deployment and alias with Cloudflare Access before uploading, including any custom staging host. Test a signed-out browser and direct asset URLs. Set PREVIEW_PROTECTED to yes only after the protection has been checked. This flag is a build acknowledgement, not an access control. Preview robots and prerendered pages disallow indexing. Restrict the default pages.dev host and production aliases separately. Require Access on /manage, /manage/ and all descendants, including /manage/api. Use the one approved email, MFA, short sessions, secure cookie attributes and a tested logout and revocation procedure. Keep the public site separate from this staff policy.

## 2. Build and bindings

Use Node 24 and npm ci in the project root. Use npm run verify as the build command with dist as the output and functions at the project root. Do not upload preview, documentation, source, tests or the history bundle as public assets. Vite produces separate staff and public entries. The prerender script produces static page directories. public/_routes.json delegates API paths, staff, article detail, sitemap and robots to Functions. Avoid a blanket SPA rewrite.

| Names | Scope and settings |
|---|---|
| SITE_URL, RELEASE_STAGE | Exact HTTPS origin without slash for build and runtime. Stage is preview or production. Use a stable staging origin and deliberately restrict unapproved hosts. |
| PREVIEW_PROTECTED | Preview build acknowledgement only. |
| RELEASE_APPROVED, CONTENT_APPROVED | Production build acknowledgements, both unset until documented approval. Set both to yes only after approval. No unattended promotion. |
| DATABASE_URL, STAFF_DATABASE_URL | Encrypted runtime bindings for separate non-owner logins on the same branch. See DATABASE_MIGRATION_GUIDE.md. |
| ACCESS_ISSUER, ACCESS_AUD | Exact Access team origin and application audience. Use a team subdomain under cloudflareaccess.com. |
| BANK_APPROVED, BANK_PUBLIC_JSON, REFERENCE_FORM | Runtime only. Default unset. See DONATION_WORKFLOW.md for the public field allowlist. |
| RECEIPTS_APPROVED, RECEIPT_TEXT | Runtime only. Require written approval before enabling. |
| RESEND_API_KEY, MAIL_FROM | Encrypted mail secret and verified sender. Confirm delivery to controlled recipients and validate unsubscribe before enabling public sign-up. |
| PAGES_PROJECT | CLI staging project name only. Use restricted credentials in the authorised operator environment. |

Use the blank .env.example for names. Keep local secrets in ignored .dev.vars. Never add client-prefixed variables. Remove obsolete financial provider keys and endpoints from deployment settings during an authorised maintenance window, preserving private archival records.

## 3. Rehearse before publishing

Run npm run staging:check with preview settings. This runs guard tests, type and formatting checks, PGlite, production bundling, static scans, worker compilation and local route assertions. It performs no deployment. Run browser checks described in TESTING_REPORT.md. When separately authorised, use the Pages project’s approved preview workflow or npm run stage with the authorised project and protected staging branch. The latter uploads files. It was not executed here.

After an authorised preview, test anonymous denial first. Then check membership revocation, MFA, logout, tenant-bound JWT validation, headers, database identity, healthy /api/health, CORS rejection, rate controls and mail. Use only artificial transfers. Exercise all status changes, duplicate races and document printing. Test image withdrawal, draft privacy, scheduled posts, sitemap, mobile and screen readers. Record the exact deployment ID and restore rehearsal.

## 4. Domain and production

After owner approval, add the verified domain in Pages Custom domains. Follow the DNS records supplied for that project and zone. Preserve existing mail and verification records. Verify certificate activation, HTTPS, full origin encryption where applicable, canonical hostname and redirects from approved aliases. Preserve paths and queries. Avoid moving a submitted POST across hosts. Check the expected origin on static pages, API, staff sign-in, articles and sitemap. Test access to deep links on refresh and confirm 404 handling. Recheck the canonical page and robots after the production build.

Record formal publication approval before changing production. Monitor worker errors, health responses, blocked access, submission counts and mail failures. Never log donor payloads or private credentials. Follow ROLLBACK_AND_RECOVERY.md for an incident.

References are [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/), [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) and [Bindings](https://developers.cloudflare.com/pages/functions/bindings/).
