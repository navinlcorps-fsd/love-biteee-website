# The plan-writing agent

## Who does what
| Step | Done by | Why |
|---|---|---|
| Calories, protein, foods, amounts, allergy filtering | **Code** (`next-app/src/engine`) | Exact, tested, same every time |
| Meal names and 3 tips | **AI** (`src/lib/ai.ts`) | Wording only. It never changes foods or numbers |
| Safety check before an automatic send | **Code** (`src/lib/agent/guard.ts`) | Holds even if the AI misbehaves |
| Review of a medical-condition plan | **Doctor** (`/review`) | Admin is emailed and can follow it |

## Who gets what
- **Nothing flagged** (no health condition, no allergy, no risk flag): plan is built, named by the AI, checked by `guard.ts`, then emailed and shown in the account within minutes. No human in the loop.
- **Any health condition, any allergy, or a risk flag (age over 60, BMI under 18.5 or over 35, weight loss at a low BMI)**: goes to the doctor queue. Doctor edits and approves. Admin gets an email and can see it and reject it, but cannot send it.
- **Automatic plan fails a safety check** (a food the person is allergic to, a health claim in a name or tip, calories 15% off target or under the floor, not 7 days, tips not 3): held in the admin queue, admin emailed with the reasons.
- Eating-disorder history and under-18s are refused outright (unchanged).

## "Fine-tuning"
There is no model fine-tuning. It is not needed because the AI only writes names, and it would add cost and risk. The agent is tuned in three places instead:
1. **Skills** (`src/lib/agent/skills.ts`): separate instruction blocks (naming, tips, safety, output) joined into the system prompt. Edit one block to change behaviour.
2. **Guardrails** (`src/lib/agent/guard.ts`): code rules checked on every automatic plan.
3. **Evals**: `npm run agent:eval` (in `next-app`) runs 8 made-up profiles through the real AI and the guardrails. Run it after any change to a skill or after switching model (for example to GPT-6 Luna). Tests in `tests/agent.guard.test.ts` cover the guardrails without the AI.

## Settings
- `DIETITIAN_EMAIL` = the admin address (gets held plans and doctor FYI emails).
- `DOCTOR_EMAIL` = the doctor address (gets medical plans). New. Set it in Cloudflare secrets and `.dev.vars`.

## Choosing the AI provider (tested 13 Dec 2026)
Set `AI_PROVIDER=groq` (default) or `nvidia`. Keys: `GROQ_API_KEY` / `NVIDIA_API_KEY`; models: `GROQ_MODEL` / `NVIDIA_MODEL`. Optional `AI_TIMEOUT_MS` (default 15000). Quotes around values in `.dev.vars` are fine for the app.
- **Groq `openai/gpt-oss-120b`**: 5 of 5 pass, about 3 s each, with `reasoning_effort: low`. The free tier allows 8,000 tokens a minute, so several plans in one minute will get a 429. The plan is then sent with the plain rule-based meal names (still fully correct, just less polished). A paid Groq tier or GPT-6 Luna removes this.
- **NVIDIA free hosted models**: too slow for a checkout. `nemotron-3.5-lightning-30b-a3b` took about 12 s for a tiny request and often returns the answer after long reasoning; `nemotron-3-ultra-550b` and `mistral-large-4` timed out. Fine for testing, not for live orders.
Run `npm run agent:eval -- groq` (or `-- nvidia <model>`) after any change.
