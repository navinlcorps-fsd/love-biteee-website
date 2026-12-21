# Love biteee website audit

Scope: the Next.js application in `next-app`, its referenced Supabase migrations, and a local browser walkthrough. This is an initial launch-readiness review, not a completed production security assessment. No application code was changed.

## Verified checks

- `npm test`: all 145 tests across 7 files passed.
- `npm run typecheck`: passed.
- Local homepage rendered; mobile plan wizard at 390 × 844 completed through the price/consent preview using synthetic details.
- Required-field validation displayed errors; the wizard calculated a preview and displayed the ₹911 price.
- No browser errors or warnings were captured in the inspected portion of the journey.
- No payment, signup, email delivery, account deletion, or production data mutation was performed. Production build, live infrastructure, real payment settlement, clinical accuracy, and full accessibility compliance remain unverified.

## Findings, in priority order

### 1. High — Edited piece-based portions can have inconsistent nutrition totals

Evidence: `next-app/src/lib/pipeline.ts:173–186`; called by `next-app/src/app/api/review/route.ts` when staff edit plans.

`recomputePlan` calculates calories, macros and cost from rounded input grams, then changes grams again to match a whole number of pieces without recalculating nutrition. The displayed portion and its computed nutrients can disagree. For illustration, for a food with a 40 g piece, a 60 g edit becomes two pieces / 80 g, while nutrients still correspond to 60 g. This is especially consequential in plans sent after medical review.

Fix: normalize the final serving size first, calculate all nutrient values from that final weight, and test piece-boundary edits and daily totals.

### 2. High — Missing payment configuration can finalize unpaid orders

Evidence: `next-app/src/app/api/order/route.ts:59–61`; the paid-change fallback in `next-app/src/app/api/account/route.ts` similarly opens a request without payment when credentials are absent.

With a database configured but either payment credential missing, checkout reaches an implicit demo path and finalizes the order as if paid. This is a configuration-dependent production risk, not evidence that the current production deployment is misconfigured.

Fix: require an explicit demo environment flag; production checkout should return an unavailable response if required configuration is incomplete. Apply the same rule to paid changes.

### 3. High — Retention cleanup conflicts with the published retention promise

Evidence: `supabase/migrations/0001_init.sql:102–106`; `next-app/src/app/(inner)/privacy/page.tsx:27`.

The policy describes keeping answers/plans while an account is open and for 12 months after the last plan or change. The supplied cleanup function instead deletes customers based on customer creation time; the customer foreign key cascades deletion to orders. If scheduled as written, it can remove orders independently of recent activity, including associated payment records. No scheduling configuration was found in the inspected migrations, so deployment scheduling also needs verification.

Fix: define retention separately for health data and financial records, anchor expiry to the intended activity date, anonymize appropriate fields, and verify the scheduled job and restore process.

### 4. Medium — Business identity fields are still placeholders

Evidence: `next-app/src/app/(inner)/privacy/page.tsx:27` and `next-app/src/app/(inner)/terms/page.tsx:27`.

Both pages contain literal prompts such as `[add registered business name]`, `[add full postal address]`, `[add support email]`, and `[add name and contact details]` for the grievance contact. These unfinished fields undermine trust immediately before customers submit health information and pay.

Fix: publish verified business and support details consistently across the legal pages and contact experience. This finding concerns unfinished content; it is not a legal compliance determination.

### 5. Medium — Immediate deletion promise has an undisclosed exception

Evidence: `next-app/src/app/api/account/route.ts:43–46`; privacy page's account-deletion language.

The policy promises immediate removal when an account is deleted, but the API refuses deletion with HTTP 409 while any order is `in_review`. A pending review can therefore block the advertised self-service action.

Fix: support an explicit cancellation/withdrawal workflow, or clearly explain the temporary restriction and provide an actionable support path. Define handling for abandoned reviews.

### 6. Medium — Personal draft data persists without expiry, while health selections are omitted

Evidence: `next-app/src/client/wizard-plus.ts:9,44–67`.

Drafts store name, phone, email, body measurements and preferences in localStorage without a timestamp or expiry. The same saving code omits allergies, health conditions and selected foods. A return visit can restore identity/body details while losing safety-relevant selections, despite the general promise to save draft answers. The UI has a clear-saved-answers button, which helps but does not address automatic expiry or incomplete restoration.

Fix: add a short, documented expiry and make restoration deliberate. Either restore safety answers reliably or require users to reconfirm them before checkout with clear wording that those answers were not saved.

## Design and conversion observations

The cream, burgundy and green visual system, prominent food image, clear primary action and visible one-time price create a coherent first impression. The mobile wizard remains readable at the inspected width and exposes its progress and price.

The first wizard step requires name, phone and email before showing the free numbers. Consider calculating the initial preview from age, sex, height, weight and goal, then requesting contact details when the customer decides to continue. This is a conversion hypothesis, not a measured abandonment finding.

On the inspected mobile viewport, the storage notice overlays part of the first form until dismissed. Consider a smaller notice or reserved space. Repeated claims about experience and medical review would benefit from visible, verifiable team credentials and a concrete explanation of the review service.

## Suggested release sequence

Correct serving arithmetic, isolate demo mode, and reconcile data-retention behavior first. Then complete business details, align deletion behavior with its promise, and fix draft restoration. Follow with a production build and a dedicated test-environment journey covering payment capture, review, delivery failure/retry, refunds, account deletion, and keyboard/screen-reader use. Confirm the deployed version is the Next.js app: this workspace also contains older static versions and root deployment instructions targeting `public`.
