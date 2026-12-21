// Cloudflare Pages Function: POST /api/plan
// The AI only writes dish names and tips. Calories, protein, allergens and costs are computed in code.
// Only anonymous data arrives here: food names, goal, diet type, language. No name, phone or email.
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';
import { sameOrigin, clientIp } from '@/lib/util';
import { allow } from '@/lib/sb';
const MODEL_DEFAULT = 'openai/gpt-oss-120b';
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);                       // a browser on our own site must send its Origin
  if (!(await allow(env, 'plan:' + clientIp(request), 12, 600))) return json({ error: 'slow_down' }, 429);   // this route spends the AI key, so it is rate limited
  if (!env.GROQ_API_KEY) return json({ error: 'ai_unavailable' }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const days = body && body.days;
  const okShape = Array.isArray(days) && days.length >= 1 && days.length <= 14 &&
    days.every(d => Array.isArray(d) && d.length >= 3 && d.length <= 6 &&
      d.every(m => Array.isArray(m) && m.length >= 1 && m.length <= 6 && m.every(x => typeof x === 'string' && x.length <= 60)));
  if (!okShape) return json({ error: 'bad_shape' }, 400);
  const lang = body.lang === 'ta' ? 'Tamil' : 'English';
  const goal = String(body.goal || '').slice(0, 30), diet = ['veg', 'nonveg', 'vegan'].includes(body.diet) ? body.diet : 'veg';

  const system = `You write short menu names for an Indian diet plan. Reply with JSON only: {"days":[[ "meal name", ... ]],"tips":["tip", ...]}.
Rules: "days" must have exactly one array per input day and exactly one name per input meal, in the same order. Each name is max 8 words, appetising, home-style Indian, in ${lang}. Use ONLY the listed ingredients, never add new ones. No health claims, no calorie numbers. Give exactly 3 "tips", each one practical sentence in ${lang}, max 25 words, no medical advice.`;
  const user = JSON.stringify({ goal, diet, days });

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  let r;
  try {
    r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', signal: ctl.signal,
      headers: { authorization: 'Bearer ' + env.GROQ_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.GROQ_MODEL || MODEL_DEFAULT, temperature: 0.4, max_tokens: 2500, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    });
  } catch { return json({ error: 'upstream_timeout' }, 504); } finally { clearTimeout(timer); }
  if (!r.ok) return json({ error: 'upstream_' + r.status }, 502);

  let out;
  try { out = JSON.parse((await r.json()).choices[0].message.content); } catch { return json({ error: 'bad_model_output' }, 502); }
  // Validate shape and strip anything odd before it reaches the page.
  const clean = (s: unknown) => String(s).replace(/[<>]/g, '').trim().slice(0, 100);
  const good = Array.isArray(out.days) && out.days.length === days.length &&
    out.days.every((d: unknown, i: number) => Array.isArray(d) && d.length === days[i].length && (d as unknown[]).every((n: unknown) => typeof n === 'string' && n.trim()));
  if (!good) return json({ error: 'bad_model_output' }, 502);
  const tips = Array.isArray(out.tips) ? out.tips.filter((t: unknown) => typeof t === 'string').slice(0, 3).map(clean) : [];
  return json({ days: out.days.map((d: string[]) => d.map(clean)), tips });
}
export const POST = route(post);
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
