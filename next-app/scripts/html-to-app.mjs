// One-off build tool: converts an original static page (public/*.html in the old site) into a typed React page.
// Usage: node scripts/html-to-tsx.mjs <old.html> <out.tsx> <group:inner|plain> <routePath>
import fs from 'node:fs';
import { parse } from 'parse5';

const [, , src, out, group, route0] = process.argv; const route = route0.replace(/^[A-Za-z]:.*Git/, '');
const doc = parse(fs.readFileSync(src, 'utf8'));
const find = (n, name) => { for (const c of n.childNodes || []) { if (c.nodeName === name) return c; const r = find(c, name); if (r) return r; } return null; };
const head = find(doc, 'head'), body = find(doc, 'body');

const cleanPath = route.replace(/^\//, '') || 'index';
const base = new URL('https://x/' + cleanPath);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RENAME = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', minlength: 'minLength', readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus', crossorigin: 'crossOrigin', fetchpriority: 'fetchPriority', srcset: 'srcSet', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint', novalidate: 'noValidate', contenteditable: 'contentEditable', spellcheck: 'spellCheck', datetime: 'dateTime', playsinline: 'playsInline', 'accept-charset': 'acceptCharset', 'http-equiv': 'httpEquiv', charset: 'charSet', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', allowfullscreen: 'allowFullScreen', referrerpolicy: 'referrerPolicy', usemap: 'useMap', cellpadding: 'cellPadding', cellspacing: 'cellSpacing', decoding: 'decoding', loading: 'loading' };
const BOOL = new Set(['hidden', 'disabled', 'required', 'multiple', 'autofocus', 'readonly', 'defer', 'async', 'novalidate', 'open', 'playsinline', 'allowfullscreen']);
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const jsStr = s => JSON.stringify(s);
const styleObj = s => (s.includes('--') ? '({' : '{') + s.split(';').map(x => x.trim()).filter(Boolean).map(x => { const i = x.indexOf(':'); const k = x.slice(0, i).trim(), v = x.slice(i + 1).trim(); return (k.startsWith('--') ? jsStr(k) : camel(k)) + ': ' + jsStr(v); }).join(', ') + (s.includes('--') ? '} as CSSProperties)' : '}');

function attrs(n, tag) {
  const o = [];
  for (const a of n.attrs) {
    let k = a.name, v = a.value;
    if (k === 'style') { o.push(`style={${styleObj(v)}}`); continue; }
    if (tag === 'input' && k === 'value') { o.push(`defaultValue=${jsStr(v)}`); continue; }
    if (k === 'checked') { o.push('defaultChecked'); continue; }
    if (k === 'selected') { o.push('defaultSelected'); continue; }
    const isAria = k.startsWith('aria-') || k.startsWith('data-');
    const name = isAria ? k : (RENAME[k] || (n.namespaceURI?.endsWith('svg') ? camel(k) : k));
    if (BOOL.has(k) && (v === '' || v === k)) { o.push(name); continue; }
    if (['minLength', 'maxLength', 'rows', 'cols', 'colSpan', 'rowSpan', 'tabIndex', 'size', 'min', 'max', 'step'].includes(name) && /^-?\d+$/.test(v) && !(tag === 'input' && ['min', 'max', 'step'].includes(name))) { o.push(`${name}={${v}}`); continue; }
    o.push(`${name}=${jsStr(v)}`);
  }
  return o.length ? ' ' + o.join(' ') : '';
}
const esc = t => t.replace(/[{}<>]/g, c => ({ '{': '{"{"}', '}': '{"}"}', '<': '{"<"}', '>': '{">"}' }[c]));
const scripts = [];
function jsx(n, ind = '') {
  if (n.nodeName === '#text') { const t = n.value; if (!t.trim() && t.includes('\n')) return ''; return esc(t); }
  if (n.nodeName === '#comment') return '';
  const tag = n.tagName;
  if (tag === 'script') {
    const src = n.attrs.find(a => a.name === 'src'), type = n.attrs.find(a => a.name === 'type');
    if (src) { const u = /^https?:/.test(src.value) ? src.value : new URL(src.value, base).pathname + new URL(src.value, base).search; scripts.push({ src: u, defer: n.attrs.some(a => a.name === 'defer') }); return ''; }
    const code = (n.childNodes[0]?.value) || '';
    if (type?.value === 'application/ld+json') return `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ${jsStr(code)} }} />`;
    scripts.push({ inline: code }); return '';
  }
  if (tag === 'style') return `<style href="${route || 'index'}" precedence="default" dangerouslySetInnerHTML={{ __html: ${jsStr(n.childNodes[0]?.value || '')} }} />`;
  if (tag === 'textarea') { return `<textarea${attrs(n, tag)} defaultValue={${jsStr(n.childNodes[0]?.value || '')}} />`; }
  const kids = (n.content ? n.content.childNodes : n.childNodes) || [];
  const a = attrs(n, tag) + (tag === 'link' && attr(n, 'rel') === 'stylesheet' ? ' precedence="default"' : '');
  if (VOID.has(tag)) return `<${tag}${a} />`;
  const inner = kids.map(c => jsx(c, ind)).join('');
  return `<${tag}${a}>${inner}</${tag}>`;
}
// Page head: icons, fonts, stylesheets, charset, viewport and theme colour are shared (layout); the rest is per page.
const attr = (n, k) => (n.attrs.find(a => a.name === k) || {}).value;
const isShared = c => (c.tagName === 'meta' && attr(c, 'name') === 'theme-color') || (c.tagName === 'link' && ['icon', 'apple-touch-icon', 'stylesheet', 'preload'].includes(attr(c, 'rel')));
const key = c => c.tagName + '|' + c.attrs.map(a => a.name + '=' + ((a.name === 'href' && !/^(https?:|#)/.test(a.value)) ? new URL(a.value, base).pathname + new URL(a.value, base).search : a.value)).sort().join('&');
const COMMON = group === 'inner' ? JSON.parse(fs.readFileSync(new URL('./common-head.json', import.meta.url), 'utf8')) : [];
const headBits = [], sharedSeen = [], commonOut = [];
let title = '';
for (const c of head.childNodes) {
  if (c.nodeName === '#text' || c.nodeName === '#comment') continue;
  if (c.tagName === 'title') { title = c.childNodes[0]?.value || ''; continue; }
  if (c.tagName === 'meta' && (attr(c, 'charset') !== undefined || attr(c, 'name') === 'viewport')) continue;
  if (isShared(c)) { commonOut.push(key(c)); if (COMMON.includes(key(c))) { sharedSeen.push(1); continue; } }
  headBits.push(jsx(c));
}
// Expected shared set is checked by the caller (see scripts/check-head.mjs); anything unexpected stays page-specific.
if (process.env.DUMP_COMMON) fs.writeFileSync(process.env.DUMP_COMMON, JSON.stringify(commonOut, null, 1));
const cls = (body.attrs.find(a => a.name === 'class') || {}).value || '';
const section = n => {
  if (n.tagName === 'header' || n.tagName === 'footer') {
    const links = (m, o = []) => { for (const k of m.childNodes || []) { if (k.tagName === 'a') o.push(k); links(k, o); } return o; };
    const all = links(n);
    const brand = all.find(a => (attr(a, 'class') || '').includes('brand'));
    const bh = attr(brand, 'href');
    const prefix = bh === '/' ? '/' : bh.startsWith('../') ? '../' : '';
    const p = prefix ? ` prefix=${jsStr(prefix)}` : '';
    if (n.tagName === 'header') {
      const cur = all.find(a => attr(a, 'aria-current') === 'page');
      const active = cur ? (attr(cur, 'href').replace(/^(\.\.\/|\/)/, '').replace(/\.html$/, '') || 'index') : '';
      return `<Header${p}${active ? ` active=${jsStr(active)}` : ''} />`;
    }
    const labels = { 'Why us': 'why-us', 'How it works': 'how-it-works', Plans: 'plans', Blog: 'blog', 'My account': 'account', Contact: 'contact' };
    const company = all.map(a => labels[(a.childNodes[0] || {}).value]).filter(Boolean);
    return `<Footer${p}${company.join() === 'why-us,how-it-works,plans,blog,account,contact' ? '' : ` company={${JSON.stringify(company)}}`} />`;
  }
  if (n.tagName === 'svg' && n.attrs.some(a => a.name === 'aria-hidden')) return '<Sprite />';
  if (n.tagName === 'a' && attr(n, 'class') === 'sr') return '<SkipLink />';
  return jsx(n);
};
const bodyJsx = body.childNodes.map(section).filter(Boolean).join('\n');
// Scripts: the old pages loaded these in order with defer; they now run as client code after the page is interactive.
// A relative "content.js" on a program page resolved to /programs/content.js, which never existed, so it is dropped (same behaviour).
const names = scripts.filter(s => s.src && !/^https?:/.test(s.src)).map(s => s.src.replace(/^\//, '').replace(/\?.*$/, '').replace(/\.js$/, '')).filter(n => !n.includes('/'));
const usesStyle = /style=\{\(\{/.test(bodyJsx + headBits.join(''));
fs.writeFileSync(out, `// Ported from the old static page ${src.split(/[\\/]/).slice(-2).join('/')} (${route}). Markup, text and classes are unchanged.
${usesStyle ? "import type { CSSProperties } from 'react';\n" : ''}import { Sprite, SkipLink } from '@/components/Chrome';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ClientScripts } from '@/components/ClientScripts';

export default function Page() {
  return (
    <>
      <title>{${jsStr(title)}}</title>
      ${headBits.join('\n      ')}
${bodyJsx}
      <ClientScripts names={${JSON.stringify(names)}} />
    </>
  );
}
`);
console.log(JSON.stringify({ route, bodyClass: cls, scripts: names, headBits: headBits.length }));
