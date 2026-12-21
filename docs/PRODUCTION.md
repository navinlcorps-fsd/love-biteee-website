# Production preparation (draft, 18 Dec 2026)

Nothing here has been run against production. Every step that changes a live system needs the owner's yes. The older, shorter list is `docs/CUTOVER.md`.

## 0. What exists today

| Piece | State |
|---|---|
| Live site `love-biteee.pages.dev` (Cloudflare Pages, branch `main`) | The OLD pre-port version. Untouched. |
| New app, branch `next-port-app-router` | Not pushed to GitHub, not merged. |
| Staging Worker `love-biteee-next` at `https://love-biteee-next.workspace-mockup-sandbox.workers.dev` | Deployed with Razorpay TEST keys and the dev Supabase project. |
| Supabase | One project (dev). Has migrations 0001 to 0008 applied (0007 and 0008 were run by hand in the SQL editor). |

## 1. A separate production Supabase project

1. Create a new Supabase project (do not reuse the dev one: it holds test users and test orders).
2. Run the migrations in order, one SQL editor run each. **0007 must be its own run** (a new enum value cannot be used in the run that adds it):
   `0001_init`, `0002_member_accounts`, `0003_customer_reviews`, `0004_single_plan_doctor_role`, `0005_accounts_changes_tracking`, `0006_cms_errors` (also creates the public `site-media` bucket), `0007_order_status_expired`, then `0008_one_open_order_per_member`.
3. Authentication settings: site URL = the real domain; add the real domain to Redirect URLs; turn on email confirmation; set custom SMTP (the built-in mailer is limited to a few emails an hour and confirmation emails did not arrive in testing).
4. Create the first admin: sign up normally, then insert a row in `profiles` with `role = 'admin'`. Staff must enrol two-step verification at first sign-in (`REQUIRE_2FA` is on unless set to `off`; never set it to `off` in production).
5. Give the doctor account `role = 'doctor'` and the dietitian `role = 'dietitian'` (via the Team tab or SQL).
6. Check backups: confirm the plan includes them and do one test restore before taking real orders. The free tier may not include any.

## 2. Secrets on the production Worker (`src/lib/env.ts`)

Required: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `DIETITIAN_EMAIL`, `DOCTOR_EMAIL`, `SITE_URL`, `GROQ_API_KEY`.
Optional: `GROQ_MODEL`, `AI_PROVIDER` (`openai` default, `groq` or `nvidia`), `NVIDIA_API_KEY`, `NVIDIA_MODEL`, `OPENAI_API_KEY`, `OPENAI_MODEL` (default `gpt-4o-mini`), `AI_TIMEOUT_MS`, `REQUIRE_2FA`.

- Razorpay keys must start `rzp_live_` in production. The app shows a TEST MODE badge for `rzp_test_` keys, so a missing badge confirms live mode.
- `TURNSTILE_SECRET` is empty on staging. In production the captcha must be enforced.
- `DOCTOR_EMAIL` is unset on staging, so doctor emails are not sent there.
- Never reuse dev keys. Never commit `.dev.vars`.

## 3. Email

Verify a sending domain in Resend (SPF and DKIM records) and set `MAIL_FROM` to an address on it. Until then plan emails to real customers may fail. The plan is still released to the customer's dashboard when an email fails, and the audit log records `emailed: false`.

## 4. Razorpay

1. KYC and activation for live mode.
2. Add the live webhook `https://<domain>/api/razorpay-webhook` with the same secret as `RAZORPAY_WEBHOOK_SECRET`, events `payment.captured` and `order.paid`.
3. The app also asks Razorpay directly when a customer returns, so a missed webhook does not lose an order, but the webhook is still required.
4. Razorpay needs the live terms, privacy and refund pages to be reachable and complete.

## 5. Legal text

- Replace the bracketed placeholders (legal business name, address, support email, Grievance Officer) on `/refund`, `/terms`, `/privacy` and the contact page.
- Have a lawyer review all three. Points to raise: DPDP Act consent for health data, the doctor-review wording and medical disclaimers, the cancellation rule, the 7-day free change and Rs 99 change fee against consumer law, liability limits, the under-18 block.
- Tamil is not needed now. Keep the language switch hidden.

## 6. Cloudflare

- Workers Paid plan (size and CPU limits). Staging upload is about 5.7 MB, 1.14 MB gzipped.
- Deploy to a preview Worker first, repeat the checks below against it, then point the domain at the Worker.
- Keep the Pages project for rollback for a week of clean error logs (Admin, error log).

## 7. Checks to repeat on the production-like build

Run before pointing the domain:
1. Full order with the automatic route (no condition, no allergy) using Razorpay test keys.
2. Full order with a condition or allergy; doctor approves; customer sees the plan.
3. Double-tap Pay: exactly one order, one payment.
4. Pay again from an account with a plan: refused (`has_plan`).
5. Admin approve on a medical plan: refused (`doctor_only`). Admin reject: works.
6. Delete my account (customer) and a data request.
7. Lighthouse mobile on `/`, `/plans`, `/create-plan`, `/account`, `/refund`, `/terms`, `/privacy`.

## 8. Order of cutover

1. Production Supabase ready (section 1).
2. Secrets set (section 2), email domain verified (section 3).
3. Deploy the Worker to a preview URL; run section 7.
4. Razorpay live webhook (section 4).
5. Legal text final (section 5).
6. Owner says yes. Merge the branch, push, point the domain at the Worker.
7. Watch the error log and Razorpay dashboard for the first day. Submit the sitemap.
8. Rollback: point the domain back at the Pages project (kept for a week).

## 9. Known limits

- Orders made under the old three-plan version have plan keys `personal` and `plus`. The delivery code now tolerates them (tested).
- A plan whose email fails is still released to the dashboard; staff are not alerted about failed emails yet.
- The AI step can fail (rate limit, timeout). Rule-based dish names are used then, and the safety check still runs.

## 10. Supabase settings that the code relies on

- Keep **Confirm email** on (Authentication, Sign In / Providers, Email). The account page links earlier orders to a member by matching email, which is only safe when the email has been confirmed.
- Site URL `https://lovebiteee.com`, redirect URL `https://lovebiteee.com/**`.
