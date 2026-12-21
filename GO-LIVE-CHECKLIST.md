# Love biteee go-live checklist

Status as of 21 Dec 2026. Tick each box only after you have seen it work.
Never paste secrets into chat. Enter them yourself in the dashboards.

## Already done
- [x] Payment-safety code written and tested (10,188 simulated cases, 153 tests, build green). Committed locally on `next-port-app-router`, not pushed, not deployed.
- [x] Full test-card payments passed on the test project: 3 quick clicks gave 1 request, for both the Rs 99 change and the Rs 911 plan.
- [x] Production Supabase: `idem_key` columns exist and both indexes exist (`change_requests_member_idem_key`, `change_requests_one_open_per_order`).

## You do (only you can)
1. [ ] **Razorpay KYC**: finish business verification so live payments are allowed.
2. [ ] **Live Razorpay keys**: in the Cloudflare Worker `love-biteee-next`, replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with the live pair. Today the site uses a `rzp_test_` key, so no real money can be taken.
3. [ ] **Razorpay webhook** (Razorpay dashboard, Webhooks):
   - URL: `https://lovebiteee.com/api/razorpay-webhook`
   - Events: `payment.captured` and `order.paid`
   - Set a new secret, and put the same value in the Worker secret `RAZORPAY_WEBHOOK_SECRET`.
4. [ ] **Turnstile secret**: add `TURNSTILE_SECRET` to the Worker (Cloudflare, Turnstile, your site, Secret key). Without it the human check is not enforced on the server.
5. [ ] **Always Use HTTPS**: turn it on for lovebiteee.com in Cloudflare (SSL/TLS, Edge Certificates) so http redirects to https.
6. [ ] **Staff accounts**: create the real doctor and admin accounts on production and set up their two-step login. Remove or never create test accounts there.
7. [ ] **Doctor or dietitian review** of the protein article before it is published.

## Needs your yes, then I do it
8. [ ] Push the branch to GitHub.
9. [ ] Deploy to production.

## After deploy (smoke test, 10 minutes)
10. [ ] Open lovebiteee.com on your own phone. Home page, Create plan form, and sign-in load without errors.
11. [ ] Place one real Rs 99 change order yourself. Expect: one payment, one request in the admin screen, one confirmation email.
12. [ ] Refund that Rs 99 in the Razorpay dashboard.
13. [ ] Check the Razorpay webhook shows a delivered event with a 200 response.
14. [ ] Press the pay button 3 times fast on a real order. Expect one payment only.

## Rollback (if the first live payment misbehaves)
- Cloudflare dashboard, Workers, `love-biteee-next`, Deployments: roll back to the previous version (the one from 19 Dec).
- The database changes are safe to leave in place; the old code ignores them.
- If a customer was charged twice, refund one payment in Razorpay. The admin gets a "Possible double payment" email for this.

## Backups
- [x] Supabase Pro daily backups confirmed (Database, Backups, Scheduled backups: 19, 20, 21 Dec present). Storage files are not part of them.
- [x] Own full export script written and tested: `next-app/scripts/backup-data.mjs` (all tables, all sign-in accounts, all uploaded files, one encrypted file).
  - Make one: `BACKUP_PASSPHRASE="long secret" node scripts/backup-data.mjs --env <file with the production SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY> --out <folder>`
  - Check one: same passphrase, `--check <file>`. Unlock to JSON: `--decrypt <file> --to data.json`.
  - Keep the passphrase in a password manager. Without it the file cannot be opened. Store backup files on the client's own drive, never in git. They hold customers' health details.
  - Run it weekly once there are customers, and before any big change.
- [ ] Automatic nightly export: `.github/workflows/nightly-backup.yml` (written, not yet running). To turn on, in the client's GitHub repo (keep it PRIVATE): Settings, Secrets and variables, Actions, add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (production values) and `BACKUP_PASSPHRASE`. Then Actions, "Nightly data backup", Run workflow once to prove it works. Backups are kept 90 days as downloadable artifacts; download one monthly to the client's own drive.
- [ ] Restore test: try "Restore to new project" (beta) with the client's OK, before launch while there is no customer data.

## Known limits (accepted)
- A customer who deliberately pays two different payment windows can be charged twice. It is flagged to the admin for a manual refund. Automatic refunds are not built.
- A notification email can be lost if the database drops at the wrong moment, and a plan email can arrive twice after a failure. Money and plan are never lost.
- Not tested on a real phone, only an emulated one.
