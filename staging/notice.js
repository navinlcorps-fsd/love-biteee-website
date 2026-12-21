// We only store what the site needs (language, your draft answers) in this browser. No tracking cookies, so this is a notice, not a consent wall.
(function () {
  try { if (localStorage.getItem('lb-notice')) return; } catch (e) { return; }
  var b = document.createElement('div'); b.className = 'cnote'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Storage notice');
  b.innerHTML = '<p>We save your language and draft answers in this browser so you do not lose them. No ads, no tracking. <a href="/privacy.html">Details</a></p><button type="button">Got it</button>';
  var st = document.createElement('style'); st.textContent = ".cnote{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:#fff;color:#26201C;border-radius:18px;padding:14px 18px;box-shadow:0 18px 40px -12px rgba(60,20,10,.45);font:400 14.5px/1.4 'Zalando Sans',system-ui,sans-serif}.cnote p{margin:0;flex:1 1 280px}.cnote a{color:#8B1A40}.cnote button{border:0;background:#8B1A40;color:#fff;border-radius:999px;padding:10px 24px;font:600 15px 'Zalando Sans',sans-serif;cursor:pointer}"; document.head.append(st);
  b.querySelector('button').onclick = function () { try { localStorage.setItem('lb-notice', '1'); } catch (e) {} b.remove(); };
  document.body.append(b);
})();

// mobile menu: a burger button opens the same links the desktop bar shows
(function () {
  const h = document.querySelector('header.pill'); if (!h || h.querySelector('.burger')) return;
  const nav = h.querySelector('nav'), lang = h.querySelector('.lang'), cta = h.querySelector('a.btn');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'burger'; b.setAttribute('aria-label', 'Menu'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<i></i>';
  (lang || h.lastElementChild).before(b);
  if (nav && cta) { const c = document.createElement('a'); c.className = 'menucta'; c.href = cta.getAttribute('href'); c.textContent = cta.textContent.trim(); nav.append(c); }
  const set = o => { h.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  b.addEventListener('click', () => set(!h.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', e => { if (!h.contains(e.target)) set(false); });
  nav && nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
})();

// phones: one "Create my plan" button fixed at the bottom, within thumb reach.
// Program pages use their own pre-filled link. Plans and the questionnaire already have their own buttons.
(function () {
  const h = document.querySelector('header.pill'), cta = h && h.querySelector('a.btn'); if (!cta) return;
  if (document.getElementById('wiz') || /\/plans(\.html)?$/.test(location.pathname) || document.querySelector('.thumbbar')) return;
  const own = document.querySelector('.phero a.btn-g');
  const bar = document.createElement('div'); bar.className = 'thumbbar'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Create my plan');
  const a = document.createElement('a'); a.href = (own || cta).getAttribute('href'); a.textContent = 'Create my plan, see your numbers free';
  bar.append(a); document.body.append(bar); document.body.classList.add('hasthumb');
})();
