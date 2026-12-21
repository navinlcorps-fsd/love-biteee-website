// Plans page: "I have a health condition" toggle. Only Plus stays available; a small particle burst marks it.
(function () {
  const tog = document.getElementById('medtog'); if (!tog) return;
  const row = document.getElementById('planrow'), warn = document.getElementById('medwarn');
  const plans = [...row.querySelectorAll('.plan')];
  const plus = plans.find(p => /Plus/.test(p.querySelector('h3').textContent));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#C8A24A', '#F2A33A', '#2F9E6E', '#E0553A', '#A8E0CC'];
  function burst(from) {
    if (reduce) return;
    const r = from.getBoundingClientRect(), host = document.body;
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('i'); d.className = 'bdot'; d.style.position = 'fixed';
      d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px'; d.style.background = colors[i % colors.length];
      host.append(d);
      const a = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 90;
      d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * dist + 'px,' + Math.sin(a) * dist + 'px) scale(.2)', opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => d.remove();
    }
  }
  function apply(on) {
    warn.hidden = !on;
    plans.forEach(p => {
      const isPlus = p === plus;
      p.classList.toggle('off', on && !isPlus); p.classList.toggle('rec', on && isPlus);
      const b = p.querySelector('.btn');
      if (!isPlus) { b.setAttribute('aria-disabled', on ? 'true' : 'false'); b.tabIndex = on ? -1 : 0; }
    });
    if (on) burst(plus.querySelector('.pr'));
  }
  tog.addEventListener('change', () => apply(tog.checked));
  row.addEventListener('click', e => { const b = e.target.closest('.btn'); if (b && b.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
})();
