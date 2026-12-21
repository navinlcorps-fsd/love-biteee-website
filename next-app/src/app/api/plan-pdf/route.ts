// POST /api/plan-pdf: turns the plan shown on screen into the branded PDF. Everything is re-shaped and length-limited here.
import { json, sameOrigin, clientIp, clean } from '@/lib/util';
import { allow, type Row } from '@/lib/sb';
import { planPdf } from '@/lib/pdf';
import type { Env } from '@/lib/env';
import { route, notAllowed } from '@/lib/route';

const num = (x: unknown, max = 100000) => { const v = Number(x); return Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0; };
async function post(request: Request, env: Env): Promise<Response> {
  if (!sameOrigin(request)) return json({ error: 'forbidden' }, 403);
  if (!(await allow(env, 'pdf:' + clientIp(request), 20, 600))) return json({ error: 'slow_down' }, 429);
  const raw = await request.text(); if (raw.length > 300000) return json({ error: 'too_big' }, 413);
  let b: Row; try { b = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400); }
  if (!Array.isArray(b.days) || !b.days.length || b.days.length > 14) return json({ error: 'bad_days' }, 400);
  const days = b.days.map((d: Row) => ({
    totals: { kcal: num(d?.totals?.kcal), p: num(d?.totals?.p), cost: num(d?.totals?.cost) },
    meals: (Array.isArray(d?.meals) ? d.meals : []).slice(0, 8).map((m: Row) => ({
      label: clean(m?.label, 30), name: clean(m?.name, 90),
      items: (Array.isArray(m?.items) ? m.items : []).slice(0, 12).map((i: Row) => ({ name: clean(i?.name, 60), pieces: num(i?.pieces, 50), pieceName: clean(i?.pieceName, 20), grams: num(i?.grams, 5000), kcal: num(i?.kcal, 5000) })),
    })),
  }));
  const t = b.targets || {};
  const pdf = planPdf({
    name: clean(b.name, 60) || 'You', goal: clean(b.goal, 40), planName: clean(b.planName, 20) || 'Your', days,
    targets: { kcal: num(t.kcal), protein: num(t.protein), carbs: num(t.carbs), fat: num(t.fat) },
    tips: (Array.isArray(b.tips) ? b.tips : []).slice(0, 5).map((x: unknown) => clean(x, 220)), reviewed: false,
  });
  return new Response(pdf as unknown as BodyInit, { headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="love-biteee-plan.pdf"', 'cache-control': 'no-store' } });
}
export const POST = route(post);
export const GET = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
export const OPTIONS = notAllowed;
