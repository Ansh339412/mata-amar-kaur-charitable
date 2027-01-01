# Dhanoa Welfare and Staff Manager · v10

Private release candidate based on commit 64e4c0a and the 1 January 2027 release review. The original tree and its history are preserved. No live service was provisioned. Publication is on hold until the register and hosted tests are complete.

## Run and inspect

Use Node 24. Install with `npm ci`, then run `npm run verify`. Run `npm run dev` for public layout development. The Vite development server alone does not provide Functions or private sign-in. A hosted build requires explicit stage settings. Generate local preview files by running `npm run build` with no stage. Open preview/Dhanoa-Welfare.html and preview/Staff-Demo.html for offline review. These files are self-contained, use illustrations, sample publications and simulated private records, and reset on refresh. Keep them out of dist. No sample records belong in hosted databases.

## Architecture and workflow map

| Surface | Implementation | Data and access |
|---|---|---|
| Public | React 19, TypeScript, Tailwind, Vite, Lucide, src/main.tsx, Front.tsx, ui.tsx and arrival.tsx | Prerendered public pages with browser interactions. src/data.ts and pages.txt hold the office and programme copy. |
| Donations | src/Giving.tsx, functions/api/bank.ts and [action].ts, server/bank.ts | GET /api/bank returns only approved public fields. POST /api/transfer accepts a reference when enabled. No online money movement or public receipt lookup. |
| Content | src/Journal.tsx, server/seo.ts, Functions /api/articles, /api/cover, /news/:slug, /blog/:slug | Published revision through the public_articles view. Search, pagination, per-article metadata and sitemap. |
| Contact and readership | forms.tsx and POST actions contact, subscribe, confirm, unsubscribe | Neon messages and readers. Resend sends subscription confirmations. scripts/newsletter.mjs is a separate operator tool. No automatic donation email. |
| Analytics | arrival.tsx and POST /api/visit | Optional aggregates in page_visits. A rotating browser identifier estimates visitors. No financial or form content in traffic statistics. |
| Manager | /manage/ and /manage/api, server/identity.ts, staff.ts, transfers.ts, src/Portal.tsx and Records.tsx | One enabled trust_manager behind Cloudflare Access. GET session, articles and traffic. POST save and finance. Reads of private financial details also use POST bodies. |
| Operations | Cloudflare Pages dist, Pages Functions, public/_routes.json, /api/health, /sitemap.xml and /robots.txt | Stage-specific Neon PostgreSQL branches, REST SQL driver, two service logins, no additional staff roles. |

The homepage links to /work, /schools, /students, /trees, /relief and /contact. About and participation include /about, /trust, /operators, /board, /members, /branches, /overseas, /objectives, /mission, /plans, /equipment, /partners, /involved, /supporters and /visit. Updates include /news, /blog, /gallery, /photos, /archive and /camps. /giving, /transfer-help, /privacy, /terms, /cookies, /confirm and /unsubscribe complete the public routes. Unknown pages have a dedicated 404.

## Review materials

- PRE_LAUNCH_PLACEHOLDER_REGISTER.md tracks approvals and missing information.
- DONATION_WORKFLOW.md explains every supported decision.
- SECURITY_REVIEW.md records threats, safeguards and residual risks.
- DATABASE_MIGRATION_GUIDE.md and ROLLBACK_AND_RECOVERY.md cover access and recovery.
- DEPLOYMENT_GUIDE.md and TESTING_REPORT.md distinguish local checks from hosted acceptance.
- CHANGELOG.md and CHANGED_FILES.txt document changes. The archive includes history/dhanoa.bundle. Use git clone history/dhanoa.bundle restored to inspect the commits in another directory.
