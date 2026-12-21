// Browser script, ported from the old public/notice.js. Behaviour unchanged.
import { need } from './lib/dom';
// We only store what the site needs (language, your draft answers) in this browser. No tracking cookies, so this is a notice, not a consent wall.
(function () {
  try { if (localStorage.getItem('lb-notice')) return; } catch (e) { return; }
  var b = document.createElement('div'); b.className = 'cnote'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Storage notice');
  b.innerHTML = '<p>We save your draft answers in this browser so you do not lose them. No ads, no tracking. <a href="/privacy">Details</a></p><button type="button">Got it</button>';
  need<HTMLButtonElement>('button', b).onclick = function () { try { localStorage.setItem('lb-notice', '1'); } catch (e) {} b.remove(); };
  document.body.append(b);
})();

// mobile menu: a burger button opens the same links the desktop bar shows
(function () {
  const hp = document.querySelector('header.pill'); if (!hp || hp.querySelector('.burger')) return; const h = hp;
  const nav = h.querySelector('nav'), lang = h.querySelector('.lang'), cta = h.querySelector('a.btn');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'burger'; b.setAttribute('aria-label', 'Menu'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<i></i>';
  (lang || h.lastElementChild)!.before(b);
  if (nav && cta) { const c = document.createElement('a'); c.className = 'menucta'; c.href = cta.getAttribute('href') as string; c.textContent = (cta.textContent || '').trim(); nav.append(c); }
  const set = (o: boolean) => { h.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); };
  b.addEventListener('click', () => set(!h.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', e => { if (!h.contains(e.target as Node)) set(false); });
  nav && nav.addEventListener('click', e => { if ((e.target as Element).closest('a')) set(false); });
})();

// phones: one "Create my plan" button fixed at the bottom, within thumb reach.
// Program pages use their own pre-filled link. Plans and the questionnaire already have their own buttons.
(function () {
  const h = document.querySelector('header.pill'), cta = h && h.querySelector('a.btn'); if (!cta) return;
  if (document.getElementById('wiz') || /\/plans(\.html)?$/.test(location.pathname) || document.querySelector('.thumbbar')) return;
  const own = document.querySelector('.phero a.btn-g');
  const bar = document.createElement('div'); bar.className = 'thumbbar'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Create my plan');
  const a = document.createElement('a'); a.href = (own || cta).getAttribute('href') as string; a.textContent = 'Create my plan, see your numbers free';
  bar.append(a); document.body.append(bar); document.body.classList.add('hasthumb');
})();
