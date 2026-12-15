# Huddle scam checker

Run `npm ci` and `npm run dev` in `apps/web`. The homepage checks English text locally using the patterns in `lib/scam.ts`. It does not verify senders, fetch submitted links or call a hosted AI service. The document reader is available at `/review`.

Run `npm test`, `HUDDLE_STATIC_EXPORT=1 npm run build -- --webpack`, `npm run typecheck` and `python3 scripts/seo-audit.py` before publishing. The build copies the local OCR and PDF assets from npm packages. These generated files are excluded from Git.

## Live website deployment

The existing Cloudflare Worker serves the exported pages. Build with `HUDDLE_STATIC_EXPORT=1 npm run build`, validate with `npx wrangler deploy --dry-run --keep-vars`, then publish with `npx wrangler deploy --keep-vars`. Normal Next builds retain server support for the future backend.

The production Worker bundle was downloaded into `.deployment/legacy-worker.mjs` before cutover. Its existing API implementation, D1 binding, secrets and runtime compatibility are retained. This ignored file must be recovered from the current production Worker when setting up another checkout; do not deploy the older root or extracted legacy code as a replacement. New public pages are served before the legacy Worker. The new `/admin` is a read-only homeowner dashboard protected by the existing `HUDDLE_ADMIN_USER` / `HUDDLE_ADMIN_PASS` secrets. Automatic document analysis is not enabled.

Pre-redesign rollback version: `4aa8fd00-cb47-49df-80a6-2aaf1209bd5a`. To restore the previous complete site and asset version, run `npx wrangler rollback 4aa8fd00-cb47-49df-80a6-2aaf1209bd5a --name huddle`. The admin release adds only `homeowner_daily` via `worker/schema.sql`; legacy tables are unchanged. Pre-admin rollback version: `4497c3fd-9971-486c-b620-64f383042897`.

## Run

```sh
cd apps/web
npm install
npm run dev
```

Open http://localhost:3001. The legacy app uses port 3000.

## Verify

```sh
npm test
npm run build
```

## Current delivery

- Warm, responsive Huddle homeowner website with accessible navigation.
- Interactive, explicitly fictional comparison: source dialogs, scope distinctions, question copying, browser print/PDF.
- Local-only quote preparation: 2–5 quotes, multi-file grouping, type/size checks, paste fallback, project context.
- Introductory guides, methodology, privacy, about and how-it-works pages.
- Public metadata, canonical URLs, robots and sitemap routes.
- Protected dark admin console: traffic, search/AI referrals, countries, reporting periods, CSV, SEO and system status.

This is a foundation/UX preview. Files are not uploaded or analyzed. Aggregate document-load telemetry is stored in Cloudflare D1 from December 6, 2026. Existing Basic authentication protects the admin. No customer-document storage or extraction endpoint exists yet. No sample result is presented as analysis of a user's documents.

## Phase tracker

1. **Audit / isolation — done locally.** Existing dirty root and extracted copy preserved. Production source/deployment reconciliation remains required before cutover.
2. **Brand / public website / comparison UX — implemented and verified.** Production build and four focused tests pass. Desktop/mobile homepage, evidence dialog and two-text-quote preparation verified in-browser. Upload UI is deliberately local-only.
3. **Secure platform — next.** Supabase project, private storage, anonymous ownership, admin MFA, migrations/RLS, retention and deletion. Credentials must be configured outside git.
4. **Extraction — pending.** Durable job service, PDF/image/HEIC processing, schema validation, citation checks, corrections. Select and configure provider and budget.
5. **Real comparisons — pending.** Category scope matching, deterministic money checks, versioned findings, server-generated report exports. Replace preview processing only after evaluation gates pass.
6. **Admin — partial.** Read-only analytics and SEO/system panels are live. Remaining: Operational overview, jobs/retries, project access auditing, quality datasets, costs and limits, feedback, content publication.
7. **Search launch — partial.** Technical foundations and three introductory guides exist. Add reviewed category pages, permissioned/synthetic examples, structured data, Search Console and privacy-safe analytics.
8. **Pilot / migration — pending.** Permissioned evaluation corpus, user testing, legacy bot retirement, production redirect map, deployment and rollback.
9. **Growth — pending.** Search-driven expansion, optional save/share, revision comparisons.

## Required launch decisions / dependencies

- Production Supabase and Vercel projects and authorized credentials.
- OCR/extraction provider, model and budget; durable job runner.
- Named admin authentication provider and MFA enrollment.
- Confirm retention (proposed seven days), deletion and provider data policies.
- Reconcile live legacy deployment before any DNS or bot retirement changes.
- Privacy policy must be revised for actual production behavior before real uploads.

## Non-negotiable correctness rules

### Design refresh

The homeowner preview now uses self-hosted Manrope and Instrument Serif, a larger interactive comparison, source dialogs, a status-difference filter, mobile navigation, and a shared paper/forest/terracotta palette. Taste Skill informed composition and plain category copy; Modern Web Guidance informed table semantics, responsive overflow, focus treatment, and dialog labeling. Product constraints take precedence over static-page template rules: fictional examples stay labeled, incomplete analysis stays disclosed, and Next.js remains ready for the planned backend. The design skill's standalone static-export and headless-browser gates were not run.

- Not mentioned is different from excluded.
- Missing costs are never invented or added to a supposedly normalized price.
- Important extracted statements need verified evidence or a visible unresolved state.
- Money calculations use decimal-safe representations; deposits and allowances cannot be counted twice.
- Anonymous users still require server-verified ownership of all private resources.
- Private customer documents never enter analytics, public examples or public search indexes.

## Admin analytics

Run `node --test worker/console.test.mjs` for authentication and analytics tests. Apply `worker/schema.sql` with Wrangler D1 before deploying. Every `/admin` variant and `/api/console/` endpoint is protected in the Worker, with private/no-store and noindex headers; failed logins are rate-limited. Keep existing production secrets unchanged. Local test credentials belong only in ignored `.dev.vars`.

Counts represent document page loads, not unique visitors; client-side navigation is not counted. Only day, public path, coarse referrer channel, country and count are stored. Known bots and DNT/GPC requests are excluded. No historical data is fabricated. Search Console rankings, AI citations, extraction, saved projects and conversion tracking are not connected.

## December 6 tools release

`/tools` now provides a deposit-percentage calculator and links to `/tools/quote-worksheet`, a usable manual 2–5 quote comparison. Users enter prices, pricing models, scope statuses and source notes, filter differences, copy clarification questions and download a text report. Data remains in memory; no files are analyzed and no worksheet entries are sent to the server. Public tools have canonical metadata and sitemap entries. New money parsing and question-generation tests cover invalid values, exact cents and unresolved scope. Automated extraction and private storage remain future work.

## Project-specific comparison release

Added `/compare/hvac-quotes` and `/compare/roofing-quotes`, linked from tools and guides and included in the sitemap. Each provides original document-reading scenarios, primary-source further reading, and a manual worksheet preselected to the relevant 15-item checklist. General checks and notes remain shared; category-specific notes stay in memory when switching and only the active category is exported. Tests cover category isolation in generated questions/reports. No engineering, installation, pricing or contractor-quality verdict is inferred.
