# Love biteee — UX / CRO / SEO audit (Dec 2026)

Based on a live walkthrough of the production markup and the mobile build (home, plans, programs, why-us, and the full create-plan wizard incl. its client validation in `src/client/app.ts`). Priced context: one plan ₹911, "see your numbers free before you pay."

---

## A. Form friction — create-plan wizard (highest priority)

The funnel is the business. Every field before the "free numbers" moment is a place people quit. Findings in drop-off order.

### A1 — CRITICAL: Step 1 demands Name + Mobile + Email before any value
`validate(1)` requires **7 fields**: name, phone, email, age, sex, height, weight — three of them personal contact details — before the user has seen a single calorie number. This directly contradicts the homepage promise *"See your numbers free before you pay."* In India, the mobile-number field is the single biggest abandonment trigger (spam-call fear).

**Fix:** Re-order the wizard so value comes first.
1. Goal + activity + body stats (age/sex/height/weight) → **compute and show the free targets**.
2. Diet / region / foods.
3. **Then** ask name + email (and phone only if you truly need it) right before plan delivery / payment.
Collecting contact details *after* the aha-moment typically lifts completion substantially. If phone isn't used pre-purchase, drop it from the pre-pay flow entirely or make it optional.

### A2 — HIGH: Account creation is stacked on top of payment
At pay time the user hits, in sequence: consent checkbox → Turnstile → **create account (email + password, min 8 chars)** → Razorpay. That's four separate gates at the moment of peak intent and peak anxiety. The password step especially adds cognitive load and a reason to bail.

**Fix:** Defer account creation — create the account automatically *from* the completed order (they already gave email), or use email magic-link / OTP instead of a password. Keep only consent + payment at the checkout moment; everything else happens post-purchase.

### A3 — MEDIUM: Phone validation is brittle
`/^[6-9]\d{9}$/` rejects `+91 98765 43210`, `098765...`, or any spaces, with only "Enter a 10-digit mobile number." Users who paste or format their number get bounced.
**Fix:** Strip spaces, `+91`, and a leading `0` before validating; show a `+91` prefix in the field so the format is obvious.

### A4 — MEDIUM: Errors aren't brought into view or focused
`validate()` on "Next" sets error text but doesn't scroll to or focus the first bad field. On the long Step 1, the error can be off-screen, so the button "does nothing" from the user's point of view.
**Fix:** On failure, focus + scroll to the first `.bad` field.

### A5 — MEDIUM: Validate only on submit, not on blur
Errors surface only when the user clicks Next, so they fix fields in a batch after a rejection. Blur-level validation (validate each field when the user leaves it) catches mistakes in context.

### A6 — LOW: Region has 8 single-column radio options (Hick's law)
Eight region choices in one list is a lot to scan on mobile. Consider grouping (North / South / East / West → sub-region) or a searchable select.

### A7 — LOW: Reassurance microcopy missing on PII fields
No "why we need this" next to phone/email. One line — *"We email your plan here. No spam, no calls."* — measurably reduces abandonment on contact fields.

### A8 — LOW: Password step has no show/hide toggle or strength hint
Min-8 is enforced silently; add a show-password toggle and inline hint. (Moot if A2 removes the password.)

### A9 — LOW: Step label vs content mismatch
Step 3 is labelled "Health" but validates *diet* + *region* (eating preferences). Health conditions/allergies appear optional. Rename to "Your food" or move conditions here so the label matches.

---

## B. Design / "does it look AI-slop?"

Verdict: **mostly no.** The warm cream palette, maroon serif wordmark, hand-set brand type, real food photography with nutrient badges, and the leaf motif give it a genuine, ownable Indian identity — not a generic template. The tells that *do* read as AI-generic:

- **B1 — Voice is inconsistent.** Sharp, human lines ("Idli and dosa in Tamil Nadu, roti and dal in the north"; "Safety-checked before it reaches you") sit next to Title-Case filler ("Choose Your Goal", "See What You Get", "How Love biteee Works?"). The Title-Case generic headers are the slop signal. Rewrite them in the site's own sentence-case, specific voice.
- **B2 — Home H1 bug:** renders as **"Healthy Indian Meals**Designed for Your Goals"** — the spans concatenate with no space, so screen readers and Google read "MealsDesigned". Also this H1 is the weakest copy on the page; the `<title>` ("Indian diet plans built around how you eat") is stronger. Fix the space and sharpen the line.
- **B3 — "How Love biteee Works?"** — question mark on a statement; drop it.
- **B4 — Storage/consent banner covers the hero food photo** on first mobile load (dark panel over the thali). Make it a slim bottom bar, not a block over hero content.
- **B5 — create-plan wastes the first mobile screen** — ~280px of empty cream above the H1 pushes Step 1 below the fold. Tighten the top spacing so the form is visible without scrolling.

---

## C. CRO (beyond the form)

- **C1 — Trust signals are thin for a ₹911 upfront health purchase.** The only proof is "Since 2016 / Ten years." There are **no testimonials, no plans-delivered count, no named dietitian/doctor with credentials.** Per your no-fake-reviews rule these must be real — but even true, concrete proof ("doctor-reviewed by Dr. X, [qualification]", "N plans built") near each CTA would move conversion more than any copy tweak.
- **C2 — "See your numbers free" is a strong hook but buried** — it's a sub-line under the CTA. Make the free-preview-before-pay the explicit promise on the button or just above it.
- **C3 — Goal mismatch across pages.** Home lists **8** goals (incl. Weight Gain, Heart Health, General Wellness); /programs has **6**; the wizard `goal` has **4**. Clicking a home goal that has no program/wizard path is a dead end. Align the three lists.
- **C4 — Refund/changes wording:** plans page says "Free changes if you report a problem within 7 days"; elsewhere a ₹99 change fee exists. State the rule once, clearly (free when *we* got it wrong; ₹99 otherwise).

---

## D. SEO / AEO / GEO

Technical foundation is **strong** — unique titles, meta descriptions, canonicals, `robots: index,follow,max-image-preview:large`, OG + `twitter:card summary_large_image`, `lang="en-IN"`, viewport, every `<img>` has alt, lazy-loading, sitemap.xml (200), and robots.txt that explicitly welcomes GPTBot / OAI-SearchBot / ClaudeBot / PerplexityBot / Google-Extended (good AEO/GEO posture). JSON-LD present: Organization, WebSite, FAQPage, Product, BreadcrumbList, WebPage.

Gaps:
- **D1 — Meta descriptions run long:** home 217 chars, plans 178. Google truncates ~155–160. Trim so the key line survives in the SERP.
- **D2 — Same `og:image` (/og-logo.png) on every page.** Program pages would earn more clicks with a program-specific share image (the food photo). Low effort, real SERP/social CTR gain.
- **D3 — No `preconnect`** to the font host, Supabase image CDN, or Razorpay. Add `<link rel="preconnect">` for LCP.
- **D4 — AEO/GEO content depth:** you already have FAQPage schema (great for AI answers). To get *cited* by ChatGPT/Perplexity/AI Overviews, add short, factual, quotable Q&A blocks ("How many calories to lose weight on an Indian diet?", "Is idli good for weight loss?") on the program pages — the model-friendly format answer engines lift verbatim.
- **D5 — No `Review`/`AggregateRateerating` schema** — only add once you have *real* reviews (don't fabricate); until then the Product rich result shows price only.

---

## E. Performance (from the security scan + markup)

- **E1 — favicon, icons, robots.txt, sitemap.xml served with `max-age=0`** (ZAP "storable but non-cacheable"). These are static; give them a long cache (favicons/icons `max-age=31536000, immutable`; robots/sitemap a few hours). CSS/fonts already cached well.
- **E2 — No preconnect** (see D3).
- Positive: WebP photos, lazy-loading below the fold, cache-busted CSS, no blocking third-party scripts before load.

---

## Suggested order of work

1. **Reorder the wizard** (A1) + defer account creation (A2) — biggest conversion lever.
2. Fix the **H1 space bug** (B2) and **phone validation** (A3) — quick, high-value.
3. **Voice pass** on the Title-Case headers (B1/B3) + storage banner (B4).
4. **Align the goal lists** (C3) and add **real trust signals** (C1).
5. SEO polish: trim descriptions (D1), per-page OG images (D2), preconnect (D3), AEO Q&A blocks (D4).
6. Cache static assets (E1).
