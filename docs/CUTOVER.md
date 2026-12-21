# Cutover checklist (Next.js on Cloudflare)

Do not run any step without the owner's yes.

1. Run `supabase/RUN_IN_SQL_EDITOR_0006.sql` in Supabase. Then test CMS, blog posts, uploads, error log, reviews and dynamic price on the new build.
2. `cd next-app && npm install && npm test && npm run typecheck && npm run preview` (builds the browser scripts, then the Workers bundle).
3. Copy the secrets from the Pages project into the new Worker (`wrangler secret put` for each name in `src/lib/env.ts`). Use live Razorpay keys, a separate production Supabase project, set `SITE_URL`.
4. Deploy to a preview Worker first; repeat the old-vs-new checks against the preview URL (`scripts` in the scratchpad were ad hoc; port them into `tests/` first).
5. Point the domain at the Worker. Keep the Pages project for rollback until a week of clean error logs.
6. After go-live: Razorpay webhook URL, Supabase redirect URLs, sitemap submission.


## Added before go-live
- **Cloudflare Workers Paid plan (about $5 a month) is needed.** The bundle is about 5 MB gzipped (free limit 3 MB) and the free CPU limit is too small. It is for size and speed, not security.
- **Set `DOCTOR_EMAIL`** (new secret) next to `DIETITIAN_EMAIL`. Medical-condition, allergy and risk plans email the doctor; the admin gets a copy to follow. Create at least one account with the `doctor` role, or those plans wait.
- **Check the AI key.** Run `npm run agent:eval` in `next-app` with a working key (Groq now, or OpenAI GPT-6 Luna after the switch). All 8 cases must pass.
- **Who is automatic:** only plans with no health condition, no allergy and no risk flag are sent without a person, after the safety checks in `src/lib/agent/guard.ts`. See `docs/AGENT.md`.
- Tamil text for the changed review wording is not updated. Keep the language switch hidden until it is.

## Staging (set up 13 Dec 2026)
- URL: https://love-biteee-next.workspace-mockup-sandbox.workers.dev (Worker `love-biteee-next`, separate from the live Pages site `love-biteee`). Uses the dev Supabase project and Razorpay TEST keys.
- Redeploy: `cd next-app && npm run build:client && npx opennextjs-cloudflare build && npx wrangler deploy`.
- Secrets were set from `.dev.vars` with `SITE_URL` pointed at staging. Change one with `npx wrangler secret put NAME`.
- Bundle: 5.7 MB upload, 1.14 MB gzipped (dry run).
- To test payments: in the Razorpay TEST dashboard add the webhook `https://love-biteee-next.workspace-mockup-sandbox.workers.dev/api/razorpay-webhook`, using the same secret as `RAZORPAY_WEBHOOK_SECRET`.
- Still to set: `DOCTOR_EMAIL`, `TURNSTILE_SECRET` (empty now). In Supabase Auth add the staging URL to the redirect list.
