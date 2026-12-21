# Codex changes for Claude review

Prepared 11 December 2026. **Local edits only; not deployed or committed.**

## Review boundary

Review `codex-review/changes.patch`, not the entire repository working-tree diff. The `fresh/` directory was already untracked and populated when Codex started. Other changes in `public/`, `functions/`, `world/` and `staging/` predate this work and must not be attributed to Codex.

The patch compares against a snapshot taken immediately before Codex's edits, including `public/engine.js`. `codex-review/manifest.json` lists the affected files and their before/after SHA-256 hashes. The pre-edit snapshot is at `D:/mycom/output/love-biteee-fix-backup/`. These review files are additional handoff artifacts, not deployed site assets.

## Changes to inspect

| Files | Change / reason |
| --- | --- |
| `fresh/app.js` | Restore saved picks and plan preference via draft events; associate validation errors with controls; focus the visible activity choice on errors; align eligibility nudges; prevent a blocked profile from seeing plan choices, contact collection or the payment action. |
| `fresh/wizard-plus.js` | Persist and restore health/allergy choices, picks and plan preference; hide live targets for excluded profiles; replace the invisible activity select's accessible duplicate with keyboard-operable radio choices. |
| `fresh/engine.js`, `public/engine.js` | Enforce the already-published exclusion for eating-disorder history. **Shared backend impact:** `functions/_lib/engine.js` imports `public/engine.js`; no Functions source was edited. Calorie formulas and other review thresholds were not changed. |
| `fresh/home.js` | Fix `Thyroid` to the recognised `Thyroid condition`; include Plus in condition links; show reveal content immediately when reduced motion is requested or IntersectionObserver is unavailable. |
| `fresh/navigation.js` (new) | Shared mobile menu: aria-controls, open/close labels, focus entry, Escape/focus return, focus loop, close on navigation and breakpoint change. Overrides the existing burger onclick handler after page scripts load. |
| `fresh/premium.css` | Stop persistent header-button pulse; allow scrolling in a short mobile menu; flatten nested activity-choice styling. |
| `fresh/premium-inner.css` | Reduce questionnaire introduction spacing; field error styling and heading scroll margin. |
| `fresh/index.html` | Replace ambiguous two-minute delivery wording with targets-before-payment wording. |
| `fresh/programs.html` | Describe eight goals/needs and six detailed guides rather than implying only six choices. |
| `fresh/programs/muscle-gain.html` | Rename the mixed food/behaviour list to “Foods and habits to limit.” |
| `fresh/privacy.html` | Describe the expanded saved draft fields, including health/allergy choices and selections. |
| All 18 HTML files under `fresh/` | Replace conflicting eligibility footer wording, include the shared navigation script and update modified asset query versions where present. Includes the 404 and reviewer pages. |

## Verification performed

- JavaScript syntax checks on the modified scripts.
- Browser and shared server-engine assertions: ordinary profile remains automatic, diabetes/allergy require review, excluded history and minors are blocked, example calorie calculation remains 1,430 kcal.
- HTML checks for navigation inclusion, corrected footer wording and single program food/FAQ sections.
- Local browser: validation focus; fictional diabetes/milk-allergy choices remain checked after reload; exclusion screen hides ordering controls; Thyroid link includes the recognised value and Plus; mobile menu focus entry and Escape/focus return.
- No contact details, consent submission or payment was submitted. No deployment was attempted.

Run from the repository root:

```powershell
node codex-review/validate.cjs
node --check fresh/app.js
node --check fresh/wizard-plus.js
node --check fresh/navigation.js
node --check fresh/home.js
```

## Review attention / remaining work

1. Verify draft persistence does not override explicit incoming goal/condition links unexpectedly. Drafts now contain health selections; check the retention and reset UX and approved privacy wording.
2. Verify pick/plan restoration across backward navigation and reload, including changed diet/allergy selections. Health/allergy restoration was browser-tested; pick/plan restoration was not exhaustively browser-tested.
3. Recheck excluded-profile behaviour after changing answers and navigating back. The latest small nudge/livebar adjustments passed syntax and engine checks; the entire browser flow was not repeated after those final adjustments.
4. Check mobile menu Tab/Shift+Tab, short landscape heights and program-page menus. Escape/focus return was browser-tested; the full keyboard matrix was not.
5. Founder/reviewer names, qualifications and support contacts remain unverified and were not fabricated. Tamil, eggetarian support and an actual delivered-PDF preview remain outstanding.
6. Other unpublished backend changes exist. Review deployment contents separately; do not deploy the entire dirty repository assuming everything is part of this patch.

No inline TODO markers were inserted into production markup. This document, the exact patch and the manifest mark the review scope without changing website content for reviewer annotations.
