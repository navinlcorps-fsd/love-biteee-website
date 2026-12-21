// Accessible mobile navigation shared by home and inner pages.
(function () {
  'use strict';
  const header = document.getElementById('ph');
  const button = document.getElementById('pburger');
  const nav = document.getElementById('pnav');
  if (!header || !button || !nav) return;
  const mobile = matchMedia('(max-width:900px)');
  button.setAttribute('aria-controls', nav.id);
  function setOpen(open, restoreFocus) {
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    if (open) nav.querySelector('a')?.focus();
    else if (restoreFocus) button.focus();
  }
  button.onclick = () => setOpen(!header.classList.contains('open'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', e => { if (!header.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => {
    if (!mobile.matches || !header.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); }
    if (e.key !== 'Tab') return;
    const links = Array.from(nav.querySelectorAll('a')).filter(a => a.getClientRects().length);
    const controls = [...links, button], first = controls[0], last = button;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  mobile.addEventListener('change', () => setOpen(false));
})();
