// Golden tests: every library function must behave exactly like the old JavaScript in ../functions/_lib.
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as N_util from '../src/lib/util';
import * as N_mail from '../src/lib/mail';
import * as N_blog from '../src/lib/blog';
import * as N_pdf from '../src/lib/pdf';
import * as N_pipe from '../src/lib/pipeline';
import * as N_cms from '../src/lib/cms';
import * as N_sb from '../src/lib/sb';
import { LB } from '../src/engine/engine';
// @ts-expect-error old JavaScript has no types
import * as O_util from '../../functions/_lib/util.js';
// @ts-expect-error old JavaScript has no types
import * as O_mail from '../../functions/_lib/mail.js';
// @ts-expect-error old JavaScript has no types
import * as O_blog from '../../functions/_lib/blog.js';
// @ts-expect-error old JavaScript has no types
import * as O_pdf from '../../functions/_lib/pdf.js';
// @ts-expect-error old JavaScript has no types
import * as O_pipe from '../../functions/_lib/pipeline.js';
// @ts-expect-error old JavaScript has no types
import * as O_cms from '../../functions/_lib/cms.js';
// @ts-expect-error old JavaScript has no types
import * as O_sb from '../../functions/_lib/sb.js';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('util', () => {
  const req = (url: string, origin?: string) => new Request(url, { method: 'POST', headers: origin ? { origin } : {} });
  it('sameOrigin', () => {
    for (const [u, o] of [['https://a.com/x', 'https://a.com'], ['https://a.com/x', 'https://b.com'], ['https://a.com/x', undefined], ['https://a.com/x', 'not a url'], ['http://a.com:81/x', 'http://a.com:81']] as const)
      expect(N_util.sameOrigin(req(u, o))).toBe(O_util.sameOrigin(req(u, o)));
  });
  it('safeEqual, clean, esc', () => {
    for (const [a, b] of [['abc', 'abc'], ['abc', 'abd'], ['abc', 'ab'], ['', ''], ['é', 'é']]) expect(N_util.safeEqual(a, b)).toBe(O_util.safeEqual(a, b));
    for (const s of ['  hi <b>there</b> \u0001x ', 'x'.repeat(500), null, undefined, 12]) { expect(N_util.clean(s)).toBe(O_util.clean(s)); expect(N_util.clean(s, 7)).toBe(O_util.clean(s, 7)); }
    for (const s of ['<a href="x">&\'</a>', 'plain', 5]) expect(N_util.esc(s)).toBe(O_util.esc(s));
  });
  it('hmacHex', async () => { expect(await N_util.hmacHex('k', 'body')).toBe(await O_util.hmacHex('k', 'body')); });
  it('json helper', async () => {
    const a = N_util.json({ a: 1 }, 201, { x: 'y' }), b = O_util.json({ a: 1 }, 201, { x: 'y' });
    expect(a.status).toBe(b.status); expect([...a.headers]).toEqual([...b.headers]); expect(await a.text()).toBe(await b.text());
  });
  it('turnstile skipped without a secret, rejects a missing token', async () => {
    expect(await N_util.turnstileOk({}, undefined, 'ip')).toBe(await O_util.turnstileOk({}, undefined, 'ip'));
    expect(await N_util.turnstileOk({ TURNSTILE_SECRET: 's' }, '', 'ip')).toBe(await O_util.turnstileOk({ TURNSTILE_SECRET: 's' }, '', 'ip'));
  });
});

describe('mail templates', () => {
  it('every builder gives the same HTML', () => {
    for (const site of [undefined, 'https://x.example']) {
      expect(N_mail.paidEmail('Asha <b>', true, site)).toBe(O_mail.paidEmail('Asha <b>', true, site));
      expect(N_mail.paidEmail('Asha', false, site)).toBe(O_mail.paidEmail('Asha', false, site));
      expect(N_mail.changePaidEmail('Asha', site)).toBe(O_mail.changePaidEmail('Asha', site));
      expect(N_mail.holdEmail('Asha', 'note & more', site)).toBe(O_mail.holdEmail('Asha', 'note & more', site));
      expect(N_mail.holdEmail('Asha', '', site)).toBe(O_mail.holdEmail('Asha', '', site));
      expect(N_mail.planEmail('Asha', true, site)).toBe(O_mail.planEmail('Asha', true, site));
      expect(N_mail.planEmail('Asha', false, site)).toBe(O_mail.planEmail('Asha', false, site));
    }
  });
  it('sendMail posts the same request to Resend', async () => {
    const seen: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (u: string, o: RequestInit) => { seen.push(JSON.stringify([u, o.method, o.headers, o.body])); return new Response('{}', { status: 200 }); }));
    const env = { RESEND_API_KEY: 'key', MAIL_FROM: 'Me <me@x.com>' }, args = { to: 'a@b.com', subject: 'S', html: '<p>x</p>', pdf: new Uint8Array([1, 2, 3, 250]), filename: 'f.pdf' };
    expect(await N_mail.sendMail(env, args)).toBe(true); expect(await O_mail.sendMail(env, args)).toBe(true);
    expect(seen[0]).toBe(seen[1]);
    expect(await N_mail.sendMail({}, args)).toBe(false);
  });
});

describe('blog text rendering', () => {
  it('renderBody and fmt match (non-image markup unchanged)', () => {
    // Headings, inline formatting, links, lists, escaping and line breaks are unchanged from the old renderer.
    const src = '## Heading\n\nA **bold** and [link](https://a.com/x?y=1) with <script>alert(1)</script>\n\n- one\n- two\n\n### Sub\n\nline one\nline two\r\n\r\n';
    expect(N_blog.renderBody(src)).toBe(O_blog.renderBody(src));
    expect(N_blog.renderBody(null)).toBe(O_blog.renderBody(null));
    expect(N_blog.fmt('2026-12-12T10:00:00Z')).toBe(O_blog.fmt('2026-12-12T10:00:00Z'));
    expect(N_blog.fmt(null)).toBe(O_blog.fmt(null));
  });
  it('images: only our Supabase storage renders (strict img-src CSP)', () => {
    // An image from our own Supabase storage renders with a class (no inline style, for a strict style-src CSP).
    expect(N_blog.renderBody('![pic](https://abc.supabase.co/storage/v1/object/public/site-media/x.jpg)'))
      .toBe('<p><img class="blogimg" src="https://abc.supabase.co/storage/v1/object/public/site-media/x.jpg" alt="pic" loading="lazy"></p>');
    // Any other host (or http) is not rendered as an <img>, so it cannot be blocked by the CSP or leak visitor IPs.
    expect(N_blog.renderBody('![bad](https://img.example/a.jpg)')).not.toContain('<img');
    expect(N_blog.renderBody('![bad](http://img.example/a.jpg)')).not.toContain('<img');
  });
});

const profile = { age: 34, sex: 'female', height: 160, weight: 72, goal: 'loss', activity: 'light', diet: 'veg', budget: 250, allergies: ['Milk'], health: ['Thyroid condition'], picks: [1, 3] };
describe('pdf and pipeline helpers', () => {
  const built = LB.build(profile as never, 7);
  const input = { name: 'Asha Rao', planName: 'Love biteee plan', days: built.days, targets: built.targets, tips: ['Drink water', 'Sleep well'], reviewed: true, reviewerNotes: 'Looks good', orderRef: 'AB12CD34', goal: 'Healthy weight loss' };
  it('plan PDF is byte-for-byte the same', () => {
    const a = N_pdf.planPdf(input), b = O_pdf.planPdf(input);
    expect(a.length).toBe(b.length); expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });
  it('plan PDF without notes or tips is the same too', () => {
    const i2 = { ...input, tips: null, reviewerNotes: '', reviewed: false };
    expect(Buffer.from(N_pdf.planPdf(i2)).equals(Buffer.from(O_pdf.planPdf(i2)))).toBe(true);
  });
  it('validateProfile matches on good and bad input', () => {
    const good = { name: ' Asha ', phone: '98765 43210', email: 'A@B.com', age: '34', sex: 'female', height: '160', weight: '72', goal: 'loss', activity: 'light', diet: 'veg', budget: '250', region: 'kerala', allergies: ['Milk', 'x'], health: ['Diabetes'], life: { work: 'shift', sleep: 'nope' }, picks: ['1', '2', 'zz', 999] };
    const bads = [null, 5, {}, { ...good, name: 'A' }, { ...good, phone: '123' }, { ...good, email: 'bad' }, { ...good, age: 17 }, { ...good, sex: 'x' }, { ...good, height: 100 }, { ...good, weight: 20 }, { ...good, goal: 'z' }, { ...good, budget: 77 }];
    // goalKg is a Dec 2026 addition the old engine lacks; strip it so the rest still matches exactly.
    for (const b of [good, ...bads]) { const got = N_pipe.validateProfile(b as never); if (got.p) delete (got.p as Record<string, unknown>).goalKg; expect(got).toEqual(O_pipe.validateProfile(b)); }
  });
  it('recomputePlan matches after a reviewer edit', () => {
    const edited = JSON.parse(JSON.stringify(built)); edited.days[0].meals[0].items[0].grams = 137; edited.days[1].meals[1].items.pop(); edited.days[2].meals[0].name = '<b>x</b>'.repeat(40);
    // the old code only knows the original 81 foods (the new Indian foods were added in Dec 2026), and Kala chana was corrected (B002, not B004), so compare on the rest
    edited.days.forEach((d: { meals: { items: { id: number }[] }[] }) => d.meals.forEach(m => { m.items = m.items.filter(i => i.id <= 81 && i.id !== 22); }));
    expect(JSON.stringify(N_pipe.recomputePlan(edited))).toBe(JSON.stringify(O_pipe.recomputePlan(edited)));
  });
});

describe('settings (content editor)', () => {
  it('defaults and price checks match when nothing is stored', async () => {
    expect(await N_cms.getSettings({})).toEqual(await O_cms.getSettings({}));
    expect(await N_cms.getPrices({})).toEqual(await O_cms.getPrices({}));
    for (const v of [1, 99, 100000, 0, 100001, 1.5, '5', null]) expect(N_cms.okPrice(v)).toBe(O_cms.okPrice(v));
  });
  it('stored settings are merged the same way, and bad prices fall back', async () => {
    const rows = [{ id: 'price', value: 1499 }, { id: 'change_price', value: -5 }, { id: 'banner', value: { on: true, text: 'Hi', link: '' } }, { id: 'unknown', value: 1 }];
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(rows), { status: 200 })));
    const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k' };
    expect(await N_cms.getSettings(env)).toEqual(await O_cms.getSettings(env));
    expect(await N_cms.getPrices(env)).toEqual(await O_cms.getPrices(env));
  });
});

describe('Supabase helpers', () => {
  const env = { SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: 'svc' };
  const jwt = (aal: string) => 'h.' + Buffer.from(JSON.stringify({ aal })).toString('base64url') + '.s';
  function stub(role: string | null, authOk = true) {
    const calls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (u: string, o: RequestInit) => {
      calls.push(String(u) + ' ' + (o?.method || 'GET') + ' ' + JSON.stringify(o?.headers) + ' ' + (o?.body || ''));
      if (String(u).includes('/auth/v1/user')) return authOk ? new Response(JSON.stringify({ id: 'u1', email: 'S@x.com', email_confirmed_at: '2026-01-01' }), { status: 200 }) : new Response('{}', { status: 401 });
      if (String(u).includes('/rest/v1/profiles')) return new Response(JSON.stringify(role ? [{ role }] : []), { status: 200 });
      if (String(u).includes('/rpc/hit_rate_limit')) return new Response('false', { status: 200 });
      return new Response('[]', { status: 200 });
    }));
    return calls;
  }
  it('userFromJwt: staff, two-step rule, bad token, no role', async () => {
    for (const [role, aal, ok, opts, e] of [['admin', 'aal2', true, {}, env], ['admin', 'aal1', true, {}, env], ['admin', 'aal1', true, { allowAal1: true }, env], ['admin', 'aal1', true, {}, { ...env, REQUIRE_2FA: 'off' }], [null, 'aal2', true, {}, env], ['doctor', 'aal2', false, {}, env]] as const) {
      stub(role, ok); const a = await N_sb.userFromJwt(e, jwt(aal), opts); stub(role, ok); const b = await O_sb.userFromJwt(e, jwt(aal), opts);
      expect(a).toEqual(b);
    }
    expect(await N_sb.userFromJwt(env, '')).toBe(await O_sb.userFromJwt(env, ''));
    expect(await N_sb.userFromJwt({}, 'x')).toBe(await O_sb.userFromJwt({}, 'x'));
  });
  it('authUser and allow and audit', async () => {
    const r = () => new Request('https://s/x', { headers: { authorization: 'Bearer abc' } });
    stub('admin'); const a = await N_sb.authUser(env, r()); stub('admin'); const b = await O_sb.authUser(env, r()); expect(a).toEqual(b); expect(a).toEqual({ id: 'u1', email: 's@x.com', confirmed: true });
    expect(await N_sb.authUser(env, new Request('https://s/x'))).toBe(await O_sb.authUser(env, new Request('https://s/x')));
    stub('admin'); expect(await N_sb.allow(env, 'k', 3, 60)).toBe(false); stub('admin'); expect(await O_sb.allow(env, 'k', 3, 60)).toBe(false);
    expect(await N_sb.allow({}, 'k', 3, 60)).toBe(true);
    const c1 = stub('admin'); await N_sb.audit(env, 'me', 'act', 't', { a: 1 }); const c2 = stub('admin'); await O_sb.audit(env, 'me', 'act', 't', { a: 1 }); expect(c1).toEqual(c2); expect(c1.length).toBe(1);
  });
  it('sb client sends the same REST requests', async () => {
    const run = async (mod: { sb: (e: typeof env) => Record<string, (...a: unknown[]) => Promise<unknown>> | null }) => {
      const calls = stub('admin'); const db = mod.sb(env)!;
      await db.insert('t', { a: 1 }).catch(() => 0); await db.upsert('t', { id: 1 }).catch(() => 0); await db.select('t', 'a=eq.1'); await db.update('t', 'id=eq.1', { b: 2 }).catch(() => 0); await db.remove('t', 'id=eq.1'); await db.rpc('f', { x: 1 });
      return calls;
    };
    expect(await run(N_sb as never)).toEqual(await run(O_sb as never));
    expect(N_sb.sb({})).toBeNull();
  });
});
