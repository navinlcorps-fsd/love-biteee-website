# Love biteee (prototype)

Indian-food diet and nutrition plans, pay per plan. Static site in `public/`, API in `functions/` (Cloudflare Pages Functions), database in Supabase.

## Run locally
1. Fill `.dev.vars` (copy of `.dev.vars.example`). Everything is optional: with no keys the site runs in demo mode.
2. Static preview only: `python -m http.server 8788 --directory public`
3. With the API: `npx wrangler pages dev public` (reads `.dev.vars`).

## Supabase
1. Create a project, run `supabase/migrations/0001_init.sql` in the SQL editor.
2. Copy URL, anon key and service-role key into `.dev.vars`.
3. Create a reviewer: sign up a user in Auth, then `insert into profiles (id, role) values ('<user id>', 'dietitian');`
4. Reviewers sign in at `/review.html`.

## Flow
form -> `/api/order` (re-validates, triage, builds plan in code, stores) -> Razorpay (or demo) -> `/api/razorpay-webhook` (HMAC checked, amount checked, idempotent) -> Groq names dishes only -> auto plans are emailed as PDF; plans with health flags wait for a dietitian at `/review.html`.

## Before launch
Verified IFCT food data (foods.js values are placeholders), real stories replacing "Sample" cards, dietitian review of program pages, native Tamil review, backups and a tried restore, CSP header, self-hosted fonts, WebP images, lawyer review of privacy and terms.
