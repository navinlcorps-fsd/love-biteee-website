'use client';
// Website content for admins: settings (prices, delivery words, banner, extra FAQs), page text, photos and the blog.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminOnly, Head, useLoad } from './Simple';

type Api = { ok: boolean; status: number; j: { error?: string } };
const post = (body: object) => window.LBAuth.api<{ error?: string; id?: string; slug?: string }>('/api/cms', body) as Promise<Api & { j: { error?: string; id?: string; slug?: string } }>;
const NOT_READY = <p className="meta">The content tables are not created yet. Run the 0006 SQL file in Supabase (SQL Editor), then reload.</p>;
const PAGES: [string, string][] = [['index.html', 'Home'], ['plans.html', 'Plans'], ['how-it-works.html', 'How it works'], ['why-us.html', 'Why us'], ['programs.html', 'Conditions'], ['programs/weight-loss.html', 'Weight loss'], ['programs/muscle-gain.html', 'Muscle gain'], ['programs/eat-better.html', 'Eat better'], ['programs/pcos.html', 'PCOS'], ['programs/thyroid.html', 'Thyroid'], ['programs/diabetes.html', 'Diabetes'], ['contact.html', 'Contact'], ['privacy.html', 'Privacy policy'], ['terms.html', 'Terms'], ['refund.html', 'Refunds and changes']];
const norm = (s: string | null | undefined) => String(s || '').replace(/\s+/g, ' ').trim();

function Tabs() {
  const path = usePathname();
  const T: [string, string][] = [['/review/website', 'Settings'], ['/review/website/text', 'Page text'], ['/review/website/photos', 'Photos'], ['/review/website/blog', 'Blog']];
  return <nav className="tabs sub" aria-label="Website">{T.map(([h, n]) => <Link key={h} href={h} className={path === h ? 'on' : ''} aria-current={path === h ? 'page' : undefined}><button type="button" tabIndex={-1}>{n}</button></Link>)}</nav>;
}
const Frame = ({ children }: { children: React.ReactNode }) => <AdminOnly><Head title="Website" /><Tabs />{children}</AdminOnly>;

// ---------- settings ----------
type Faq = { q: string; a: string };
type Settings = { price?: number; change_price?: number; delivery_std?: string; delivery_review?: string; banner?: { on?: boolean; text?: string; link?: string }; faq_extra?: Faq[] };
export function SettingsView() {
  const { d, st, code } = useLoad<{ settings: Settings }>('/api/cms?what=settings');
  return <Frame>{st === 'load' ? <p role="status">Loading…</p> : st === 'err' ? (code === 503 ? NOT_READY : <p>Could not load the settings.</p>) : <SettingsForm s={d!.settings} />}</Frame>;
}
function SettingsForm({ s }: { s: Settings }) {
  const [price, setPrice] = useState(String(s.price ?? '')), [chg, setChg] = useState(String(s.change_price ?? ''));
  const [d1, setD1] = useState(s.delivery_std || ''), [d2, setD2] = useState(s.delivery_review || '');
  const [on, setOn] = useState(!!(s.banner && s.banner.on)), [bt, setBt] = useState((s.banner && s.banner.text) || ''), [bl, setBl] = useState((s.banner && s.banner.link) || '');
  const [faq, setFaq] = useState<Faq[]>((s.faq_extra || []).slice()), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function save() {
    if (busy) return; setBusy(true); setMsg('Saving…');
    const x = await post({ action: 'settings_save', price: +price, change_price: +chg, delivery_std: d1, delivery_review: d2, banner: { on, text: bt, link: bl }, faq_extra: faq });
    setBusy(false);
    setMsg(x.ok ? 'Saved. Visitors see it within a minute.' : x.j.error === 'bad_price' ? 'Enter whole-rupee prices between 1 and 100000.' : 'Could not save.');
  }
  const setF = (i: number, k: keyof Faq, v: string) => setFaq(f => f.map((x, j) => j === i ? { ...x, [k]: v } : x));
  return (
    <>
      <div className="it card"><h3>Prices</h3><p className="meta">The price you set here is shown everywhere on the site and is the amount charged at checkout. Plans already paid keep the price they paid. Search-engine descriptions inside the pages may show the old price until the page code is updated.</p>
        <label htmlFor="w1">Plan price (₹)</label><input id="w1" type="number" min={1} max={100000} step={1} value={price} onChange={e => setPrice(e.target.value)} />
        <label htmlFor="w2">Change price after 7 days (₹)</label><input id="w2" type="number" min={1} max={100000} step={1} value={chg} onChange={e => setChg(e.target.value)} /></div>
      <div className="it card"><h3>Delivery times</h3><p className="meta">These words replace the delivery times shown on the site. Write them the same way, for example “6 to 12 hours”.</p>
        <label htmlFor="w3">Plans without a medical condition</label><input id="w3" maxLength={40} value={d1} onChange={e => setD1(e.target.value)} />
        <label htmlFor="w4">Plans with a medical condition or allergy</label><input id="w4" maxLength={40} value={d2} onChange={e => setD2(e.target.value)} /></div>
      <div className="it card"><h3>Announcement banner</h3>
        <label className="check"><input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} /> Show the banner at the top of every page</label>
        <label htmlFor="w5">Banner text</label><input id="w5" maxLength={200} placeholder="e.g. Festival offer: free dietitian call this week" value={bt} onChange={e => setBt(e.target.value)} />
        <label htmlFor="w6">Link (optional)</label><input id="w6" placeholder="e.g. /plans.html" value={bl} onChange={e => setBl(e.target.value)} /></div>
      <div className="it card"><h3>Extra questions and answers</h3><p className="meta">Added to the end of the questions on the home and plans pages. To change the existing ones, use Page text.</p>
        {faq.map((f, i) => (
          <div className="it" key={i}>
            <input aria-label="Question" placeholder="Question" maxLength={200} value={f.q} onChange={e => setF(i, 'q', e.target.value)} />
            <textarea aria-label="Answer" rows={3} value={f.a} onChange={e => setF(i, 'a', e.target.value)} />
            <button type="button" onClick={() => setFaq(x => x.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => setFaq(x => [...x, { q: '', a: '' }])}>Add a question</button></div>
      <div className="acts"><button type="button" disabled={busy} onClick={() => { void save(); }}>Save settings</button></div>
      <p className="meta" role="status">{msg}</p>
    </>
  );
}

// ---------- shared: pick a page and load its HTML ----------
function usePage(path: string) {
  const [doc, setDoc] = useState<Document | null>(null);
  useEffect(() => { let off = false; setDoc(null); fetch('/' + path).then(r => r.text()).then(t => { if (!off) setDoc(new DOMParser().parseFromString(t, 'text/html')); }).catch(() => {}); return () => { off = true; }; }, [path]);
  return doc;
}
function Picker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <><label htmlFor="pg">Page</label><select id="pg" value={value} onChange={e => onChange(e.target.value)}>{PAGES.map(([p, n]) => <option key={p} value={p}>{n}</option>)}</select></>;
}

// ---------- page text ----------
type Override = { id: string; kind: string; replacement: string };
function TextRow({ original, tag, current, onSaved }: { original: string; tag: string; current: string; onSaved: (v: string) => void }) {
  const [v, setV] = useState(current), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  async function send(val: string) {
    if (busy) return; setBusy(true); setMsg('Saving…');
    const x = await post({ action: 'content_save', kind: 'text', original, replacement: val === original ? '' : norm(val) });
    setBusy(false);
    if (!x.ok) return setMsg('Could not save.');
    const changed = !!val && val !== original; setMsg(changed ? 'Saved.' : 'Back to original.'); if (!changed) setV(original); onSaved(changed ? norm(val) : '');
  }
  return (
    <div className="it card slim">
      <div className="meta">{tag === 'summary' ? 'Question' : tag}</div>
      <textarea aria-label="Wording" rows={Math.min(6, Math.max(1, Math.ceil(v.length / 70)))} value={v} onChange={e => setV(e.target.value)} />
      <div className="acts"><button type="button" disabled={busy} onClick={() => { void send(v); }}>Save</button><button className="no" type="button" disabled={busy} onClick={() => { void send(''); }}>Back to original</button> <span className="meta">{msg}</span></div>
    </div>
  );
}
export function PageTextView() {
  const [path, setPath] = useState('index.html'), { d, st, code } = useLoad<{ items?: Override[] }>('/api/cms?what=content'), doc = usePage(path);
  const [over, setOver] = useState<Record<string, string>>({});
  useEffect(() => { const o: Record<string, string> = {}; ((d && d.items) || []).forEach(i => { if (i.kind === 'text') o[i.id] = i.replacement; }); setOver(o); }, [d]);
  const rows: { o: string; tag: string }[] = [];
  if (doc) { const root = doc.querySelector('main') || doc.body, seen: Record<string, number> = {}; root.querySelectorAll('h1,h2,h3,h4,p,li,summary,blockquote,figcaption').forEach(el => { if (el.children.length || el.closest('script,style,noscript,svg')) return; const o = norm(el.textContent); if (o.length < 3 || seen[o]) return; seen[o] = 1; rows.push({ o, tag: el.tagName.toLowerCase() }); }); }
  return (
    <Frame>
      <p className="meta">Pick a page, change any wording, then Save beside it. “Back to original” removes your change. Only plain wording can be edited here; links, prices and delivery times are controlled by Settings.</p>
      {st === 'err' ? (code === 503 ? NOT_READY : <p>Could not load.</p>) : <>
        <Picker value={path} onChange={setPath} />
        {!doc ? <p role="status">Loading…</p> : !rows.length ? <p className="meta">No editable text found on this page.</p> : rows.map(r => <TextRow key={path + r.o} original={r.o} tag={r.tag} current={over[r.o] != null ? over[r.o] : r.o} onSaved={v => setOver(p => { const n = { ...p }; if (v) n[r.o] = v; else delete n[r.o]; return n; })} />)}
      </>}
    </Frame>
  );
}

// ---------- photos ----------
type Upload = { ok: boolean; j: { url: string; error?: string } };
async function upload(file: File): Promise<Upload> {
  const t = await window.LBAuth.token();
  const r = await fetch('/api/cms-upload', { method: 'POST', headers: { authorization: 'Bearer ' + t, 'content-type': file.type || 'application/octet-stream' }, body: file });
  return { ok: r.ok, j: await r.json() };
}
const UPERR: Record<string, string> = { too_big: 'The photo is over 2 MB. Make it smaller.', bad_type: 'Only JPG, PNG or WebP photos.', slow_down: 'Too many uploads. Try later.' };
const upErr = (u: Upload) => (u.j.error && UPERR[u.j.error]) || 'Upload failed.';
function PhotoRow({ src, alt, current, onChanged }: { src: string; alt: string; current: string; onChanged: (v: string) => void }) {
  const [msg, setMsg] = useState('');
  const shown = /^https?:/.test(current) ? current : '/' + current.replace(/^\//, '');
  async function pick(f: File | undefined) {
    if (!f) return; setMsg('Uploading…');
    const u = await upload(f); if (!u.ok) return setMsg(upErr(u));
    const x = await post({ action: 'content_save', kind: 'image', original: src, replacement: u.j.url });
    if (x.ok) { onChanged(u.j.url); setMsg('Replaced.'); } else setMsg('Could not save.');
  }
  async function reset() { await post({ action: 'content_save', kind: 'image', original: src, replacement: '' }); onChanged(''); setMsg('Back to original.'); }
  return (
    <div className="it card slim">
      <img className="thumb" src={shown} alt={alt} />
      <div className="meta">{src}{alt ? ' · ' + alt : ''}</div>
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a new photo" onChange={e => { void pick(e.target.files?.[0]); }} />
      <div className="acts"><button className="no" type="button" onClick={() => { void reset(); }}>Back to original</button> <span className="meta">{msg}</span></div>
    </div>
  );
}
export function PhotosView() {
  const [path, setPath] = useState('index.html'), { d, st, code } = useLoad<{ items?: Override[] }>('/api/cms?what=content'), doc = usePage(path);
  const [over, setOver] = useState<Record<string, string>>({});
  useEffect(() => { const o: Record<string, string> = {}; ((d && d.items) || []).forEach(i => { if (i.kind === 'image') o[i.id] = i.replacement; }); setOver(o); }, [d]);
  const imgs: { src: string; alt: string }[] = [];
  if (doc) { const seen: Record<string, number> = {}; doc.querySelectorAll('img[src]').forEach(im => { const s = im.getAttribute('src'); if (!s || /^data:/.test(s) || seen[s] || /^brand\/|logo|icon/i.test(s)) return; seen[s] = 1; imgs.push({ src: s, alt: im.getAttribute('alt') || '' }); }); }
  return (
    <Frame>
      <p className="meta">Pick a page and replace any photo. JPG, PNG or WebP, up to 2 MB. Photos with people need that person’s written permission.</p>
      {st === 'err' ? (code === 503 ? NOT_READY : <p>Could not load.</p>) : <>
        <Picker value={path} onChange={setPath} />
        {!doc ? <p role="status">Loading…</p> : !imgs.length ? <p className="meta">No photos on this page.</p> : imgs.map(i => <PhotoRow key={path + i.src} src={i.src} alt={i.alt} current={over[i.src] || i.src} onChanged={v => setOver(p => { const n = { ...p }; if (v) n[i.src] = v; else delete n[i.src]; return n; })} />)}
      </>}
    </Frame>
  );
}

// ---------- blog ----------
type Post = { id?: string; title?: string; slug?: string; excerpt?: string; body?: string; cover_url?: string; status?: string };
const SAVEERR: Record<string, string> = { title_required: 'Add a title.', slug_taken: 'That web address is already used.', bad_slug: 'Use letters and numbers in the web address.' };
function PostForm({ post0, onSaved, onClose }: { post0: Post; onSaved: () => void; onClose: () => void }) {
  const [p, setP] = useState<Post>(post0), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false);
  const set = (k: keyof Post, v: string) => setP(x => ({ ...x, [k]: v }));
  async function save() {
    if (busy) return; setBusy(true); setMsg('Saving…');
    const x = await post({ action: 'post_save', id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt, body: p.body, cover_url: p.cover_url, status: p.status || 'draft' });
    setBusy(false);
    if (!x.ok) return setMsg((x.j.error && SAVEERR[x.j.error]) || 'Could not save.');
    setP(o => ({ ...o, id: x.j.id, slug: x.j.slug })); setMsg(p.status === 'published' ? 'Saved and published at /blog/' + x.j.slug : 'Draft saved.'); onSaved();
  }
  async function del() { if (!p.id || !confirm('Delete this article for good?')) return; await post({ action: 'post_delete', id: p.id }); onSaved(); onClose(); }
  async function cover(f: File | undefined) { if (!f) return; setMsg('Uploading…'); const u = await upload(f); if (u.ok) { set('cover_url', u.j.url); setMsg('Photo uploaded. To put it inside the article write: ![describe the photo](' + u.j.url + ')'); } else setMsg(upErr(u)); }
  return (
    <div className="it card">
      <h3>{p.id ? 'Edit article' : 'New article'}</h3>
      <label htmlFor="b1">Title</label><input id="b1" maxLength={140} value={p.title || ''} onChange={e => set('title', e.target.value)} />
      <label htmlFor="b2">Web address (optional)</label><input id="b2" maxLength={80} placeholder="web-address-of-article" value={p.slug || ''} onChange={e => set('slug', e.target.value)} />
      <label htmlFor="b3">Short summary (shown in the list and in Google)</label><textarea id="b3" rows={2} value={p.excerpt || ''} onChange={e => set('excerpt', e.target.value)} />
      <label htmlFor="b4">Article text</label><textarea id="b4" rows={14} value={p.body || ''} onChange={e => set('body', e.target.value)} />
      <p className="meta">Leave a blank line between paragraphs. Start a line with ## for a heading, or - for a list item. **bold** and [link text](https://address) work.</p>
      <label htmlFor="b5">Cover photo</label><input id="b5" placeholder="https://… (or upload below)" value={p.cover_url || ''} onChange={e => set('cover_url', e.target.value)} />
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload a cover photo" onChange={e => { void cover(e.target.files?.[0]); }} />
      <label htmlFor="b6">Status</label><select id="b6" value={p.status || 'draft'} onChange={e => set('status', e.target.value)}><option value="draft">Draft (not public)</option><option value="published">Published</option></select>
      <div className="acts"><button type="button" disabled={busy} onClick={() => { void save(); }}>Save</button>{p.id ? <button className="no" type="button" onClick={() => { void del(); }}>Delete</button> : null}<button className="linkbtn" type="button" onClick={onClose}>Close</button></div>
      <p className="meta" role="status">{msg}</p>
    </div>
  );
}
export function BlogView() {
  const { d, st, code, load } = useLoad<{ items?: Post[] }>('/api/cms?what=posts');
  const [edit, setEdit] = useState<Post | null>(null);
  const reload = useCallback(() => { void load(); }, [load]);
  const items = (d && d.items) || [];
  return (
    <Frame>
      <div className="acts"><button type="button" onClick={() => setEdit({})}>Write a new article</button></div>
      {edit ? <PostForm key={edit.id || 'new'} post0={edit} onSaved={reload} onClose={() => setEdit(null)} /> : null}
      {st === 'err' ? (code === 503 ? NOT_READY : <p>Could not load.</p>) : st === 'load' ? <p role="status">Loading…</p> : !items.length ? <p className="meta">No articles yet.</p> : items.map(p => (
        <div className="it card slim" key={p.id}>
          <b>{p.title}</b> <span className={'tag ' + (p.status === 'published' ? 'std' : 'med')}>{p.status === 'published' ? 'Published' : 'Draft'}</span>
          <div className="acts"><button type="button" onClick={() => setEdit(p)}>Edit</button>{p.status === 'published' ? <a href={'/blog/' + p.slug} target="_blank" rel="noopener">View</a> : null}</div>
        </div>
      ))}
    </Frame>
  );
}
