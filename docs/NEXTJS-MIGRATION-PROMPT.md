# Prompt: rebuild Love biteee in Next.js + TypeScript with NO change in behaviour or look

Paste everything below the line into OpenCode (or any coding agent), with the repository `D:\lovebiteee` open on the branch `work/logo-and-experience`.

---

## Role and goal

You are porting an existing, working production-bound website to **Next.js (App Router) + TypeScript**, deployed on **Cloudflare Workers via `@opennextjs/cloudflare`**, with **Supabase** (Postgres + Auth + Storage) unchanged. The current site is plain HTML/CSS/JS in `public/` plus Cloudflare Pages Functions in `functions/`.

## THE STRICT RULE

**Nothing the user or the client can see or rely on may change.** Same pages, same URLs, same wording, same look at every screen size, same API paths, request and response shapes, status codes, error codes, emails, PDF, prices, rules, headers, and database. If you think something should be improved, do NOT change it: write it in `docs/MIGRATION-NOTES.md` under "Suggestions" and carry on. The old code is the specification. When the old code and your idea disagree, the old code wins.

Do not touch: `supabase/` SQL files, the database schema, `.dev.vars`, any secret, `docs/QUOTATION.md`. Never print or commit secret values. Do not deploy anywhere. Do not push. Work in a new folder `next-app/` on a new branch `next-port`; leave `public/` and `functions/` untouched until the very end (they are the reference).

## What exists today (the reference)

- **Size:** about 5,400 lines in about 110 source files. Browser JS 22 files (about 1,830 lines, long lines), server code 33 files (about 1,235 lines), CSS 7 files (about 1,150 lines), HTML 21 pages (about 750 lines, very long lines), SQL 8 files.
- **Public pages (`public/*.html`):** `index`, `plans`, `how-it-works`, `why-us`, `programs`, `programs/{weight-loss,muscle-gain,eat-better,pcos,thyroid,diabetes}`, `contact`, `privacy`, `terms`, `refund`, `data-request`, `create-plan`, `account`, `review`, `404`. URLs work with and without `.html` (see `public/_redirects`). Also `robots.txt`, `sitemap.xml`, `llms.txt`, favicons, `public/media`, `public/fonts`, `public/brand`.
- **Server-rendered by a Function:** `/blog` and `/blog/[slug]` (`functions/blog/*`, `functions/_lib/blog.js`, template `public/blog-template.html`).
- **API routes (`functions/api/*.js`):** `account`, `client-error`, `cms`, `cms-upload`, `config`, `content`, `data-requests`, `geo`, `my-plans`, `order`, `order-status`, `plan`, `plan-pdf`, `privacy-request`, `razorpay-webhook`, `review`, `reviews`, `staff-status`, `team`.
- **Shared libraries (`functions/_lib/*.js`):** `ai`, `blog`, `cms`, `engine` (the plan builder, **also shipped to the browser as `public/engine.js`: keep ONE TypeScript module used by both**), `errors`, `mail`, `pdf`, `pipeline`, `sb`, `shim`, `util`.
- **Middleware (`functions/_middleware.js`):** wraps `/api/*` for error logging; device-specific path rewrite for `/m/` and `/t/` (those folders do not exist, keep the behaviour anyway); cache and `vary` headers.
- **Headers:** `public/_headers` (CSP, HSTS, nosniff, referrer policy, permissions policy, cache rules). Functions responses do not get `_headers`, so the blog sets them itself. In Next.js apply the same headers to EVERY response.
- **Browser JS:** `app.js` (the questionnaire and checkout), `engine.js`, `foods.js` (81 foods, IFCT 2017 values), `account.js`, `review.js`, `cms.js`, `mfa.js`, `lb-auth.js`, `content.js`, and small scripts (`menu.js`, `site.js`, `notice.js`, `cta-bar.js`, `turnstile.js`, `i18n-pages.js`, `live.js`, `fx.js`, `plans-fx.js`, `pages.js`, `wizard-plus.js`, `data-request.js`, `site-info.js`).
- **Database:** Supabase tables in `supabase/migrations/0001..0006`. Server code uses the service-role key through `functions/_lib/sb.js`; the browser only uses Supabase Auth through `lb-auth.js`.
- **Environment variables (names only):** `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, `GROQ_MODEL`, `RESEND_API_KEY`, `MAIL_FROM`, `DIETITIAN_EMAIL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `SITE_URL`, optional `REQUIRE_2FA`. Local values are in `.dev.vars` (never read it aloud, never copy it into a committed file; create `next-app/.dev.vars.example` with names only).

## Target

- `next-app/` with Next.js (latest stable), App Router, TypeScript `strict: true`, deployed with `@opennextjs/cloudflare` (Node.js runtime, NOT the Edge runtime). Check the current OpenNext Cloudflare docs before writing config; do not guess flags.
- Route handlers in `app/api/**/route.ts` with **identical paths** to today (`/api/order`, ...). Same methods, same JSON, same status codes, same `cache-control`, same same-origin checks, same rate limits, same audit-log entries.
- Pages in `app/**/page.tsx`. Reuse the existing CSS **verbatim** (import the same files in the same order, same class names, same specificity). Convert HTML to JSX 1:1 (text, order, attributes, ids, classes, `aria-*`, inline SVG). Do not "clean up" markup. Keep fonts, image paths, favicons and `?v=` irrelevant (use content hashing but identical files).
- The browser scripts become **client components or small client modules** that do exactly what the scripts do now. Where a script attaches to server-rendered HTML by id or class, keep the same ids and classes.
- One `engine.ts` shared by server and browser (same functions, same results to the last decimal; add rounding tests).
- Keep all behaviour listed under "Behaviour that must survive" below.

## How to work: one unit at a time, each gated by tests

For EVERY unit below: (1) write or port the code, (2) write the test that proves it matches the old code, (3) run it, (4) fix until green, (5) commit with message `port: <unit>`, (6) only then start the next unit. If a unit cannot be made green after 3 honest attempts, stop and write the blocker in `docs/MIGRATION-NOTES.md`; do not skip silently and do not weaken the test.

**How to prove "no change":** build a *golden-master* harness first (Unit 0). Run the OLD site (`npx wrangler pages dev public`) and record real outputs for fixed inputs; run the NEW app on another port and require identical outputs. Compare API JSON field by field (ignore ids, timestamps and random tokens), HTML text content, and page screenshots (Playwright, 3 viewports: 390, 768, 1280 px; pixel difference must be under 0.1% per page, otherwise fix the page). Tests must run with one command: `npm test`.

### Units, in this order

0. **Baseline and harness.** Commit the current state. Create `next-app/`, Vitest, Playwright, and a script that starts the old and new servers. Record golden outputs (screenshots of every page, JSON of every public API, the PDF text of a sample plan).
1. **Scaffold on Cloudflare.** Next.js + TS strict + OpenNext Cloudflare, `wrangler.jsonc`, env typing, security headers on all responses identical to `public/_headers`. Test: `/` returns 200 with the headers; `npm run preview` works in the Workers runtime.
2. **`util`, `sb`, `errors`, `cms` libs** (`functions/_lib/util.js`, `sb.js`, `errors.js`, `cms.js`). Unit tests with mocked `fetch`: `sameOrigin`, `safeEqual`, `clean`, `esc`, rate-limit call, `userFromJwt` including the two-step (aal2) rule and `REQUIRE_2FA=off`.
3. **`engine` + `foods`** (plan builder and the 81-food table). Golden test: for at least 40 fixed profiles (vary age, sex, goal, diet, allergies, health conditions, region, budget) the new `assess` and `build` output equals the old output exactly.
4. **`mail`, `pdf`, `ai`, `blog`** libs. Golden test: the PDF for a fixed plan has the same page count and the same extracted text; each email builder returns the same subject and the same HTML after whitespace normalisation.
5. **Middleware** (error logging for `/api/*`, device rewrite, `vary` and cache headers). Test each path.
6. **Public API, read-only:** `config`, `content`, `geo`, `reviews` (GET), `staff-status`, `order-status`. Golden JSON comparison.
7. **Customer API:** `plan`, `plan-pdf`, `order` (live and offline modes), `my-plans`, `account` (GET and all POST actions including `delete_account`), `reviews` (POST), `privacy-request`, `client-error`. Use the TEST Supabase project and Razorpay TEST keys from `.dev.vars`. Cover: every error code, rate limits, the one-plan-per-account rule, the 409 cases, duplicate-payment recording, account deletion keeping payment records.
8. **Payments:** `razorpay-webhook` (signature check with HMAC-SHA256 of the raw body, amount check, concurrent duplicates), reconcile functions in `pipeline`. Replay the old payment-safety test scenarios: unpaid order stays draft, double webhook, late duplicate payment audited, simultaneous approvals send once.
9. **Staff API:** `review` (approve, reject, edit, claim-before-send), `reviews` moderation, `team` (invite), `data-requests`, `cms`, `cms-upload` (magic-byte check, 2 MB limit). Two-step login rule: a staff token without aal2 gets 401 on every staff route.
10. **Blog pages** `/blog` and `/blog/[slug]` (server rendered, same markup rules, same 404 page, same headers).
11. **Static pages, one by one:** `privacy`, `terms`, `refund`, `contact`, `data-request`, `404`, then `why-us`, `how-it-works`, `plans`, `programs` and the six program pages, then `index`. For each: screenshot diff at 3 viewports, text content diff, links check (every `href` resolves), `.html` and extensionless URLs both work, canonical and meta tags and JSON-LD identical.
12. **Client behaviour of public pages:** `menu.js`, `site.js`, `notice.js`, `cta-bar.js`, `fx.js`, `live.js`, `plans-fx.js`, `pages.js`, `i18n-pages.js` (the language switch stays hidden exactly as now), `content.js` (editor overrides, price and delivery replacement, banner, extra FAQs, approved reviews, browser error reporting).
13. **`create-plan` (questionnaire and checkout):** port `app.js`, `wizard-plus.js`, `turnstile.js` as a client component. Playwright journey test: fill every step, see the numbers, pay with the Razorpay test popup open (popup opens, no CSP violation), lost-connection handling (no fake thank-you), the "could not confirm your last payment" banner, the `lb-pending` and `lb-draft` localStorage keys.
14. **`account`:** sign in, sign up, reset password, set-password from an invite or recovery link, plan view, progress logs, report a problem, paid change, delete account.
15. **`review` dashboard:** sign in, two-step set-up and code entry, New plans, Change requests, Team, Data requests, Reviews, Website (Settings, Page text, Photos, Blog), Errors. Editing text and photos on the Next.js pages must still work: the editor reads the live pages and matches text by its original wording, so keep text identical.
16. **Whole-site checks:** `robots.txt`, `sitemap.xml`, `llms.txt`, favicons, `_redirects` behaviour, 404 handling, accessibility (keyboard order and focus the same), Lighthouse mobile scores not lower than the old site, no console errors on any page.
17. **Cutover notes only:** write `docs/CUTOVER.md` (how to deploy, env vars, how to roll back). Do not deploy.

## Behaviour that must survive (non-exhaustive, test each)

- One plan, ₹911 (editable in the CMS); ₹99 for every change after 7 free days; the price charged is the price from site settings; already-paid orders keep their price.
- Tier `auto` (no medical condition) and `review` (medical condition or allergy); statuses draft, in_review, approved or sent, failed; reviewers see only what they should (doctor sees `review` tier only, admin sees all).
- Refund wording, privacy, terms and contact pages exactly as now.
- Payment safety: webhook plus reconcile, no double charge, claim-before-send, duplicate payment recorded and the admin emailed.
- Emails: payment received, plan ready (with PDF), reviewer alert, change received, staff invite, hold or reject email.
- Security: CSP and all headers, same-origin check on POST, rate limits (`hit_rate_limit` RPC), Turnstile on public forms, row-level security untouched, audit log entries, magic-byte upload check, constant-time signature comparison, no secrets in the browser, `noindex` on `review`, `account`, `/blog-template.html` equivalent.
- Browser storage keys: `lb_sess`, `lb-pending`, `lb-draft`.

## Rules of engagement

- TypeScript strict, no `any` unless commented with a reason. No new runtime dependencies without need; list every dependency you add and why in `docs/MIGRATION-NOTES.md`.
- No new features, no renamed routes, no changed copy, no "modernised" design.
- Small commits, one unit each. After each unit, print: unit name, tests run, tests passed, anything that differs from the old behaviour (must be none).
- If a test needs credentials or a service you cannot reach, say so and stop on that unit instead of mocking away the risk.
- At the end produce: the file list with line counts, a table "old file -> new file", the list of tests with results, the Lighthouse comparison, and the Suggestions list.
