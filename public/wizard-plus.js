// Questionnaire upgrades layered on app.js: live numbers, saved progress, instant field checks.
(function () {
  'use strict';
  const form = document.getElementById('wiz'); if (!form || !window.LB) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const KEY = 'lb-draft';
  const num = id => +($(id).value || 0);
  const radio = n => { const e = $('input[name=' + n + ']:checked'); return e ? e.value : ''; };

  // ---- live numbers bar
  const bar = document.createElement('div');
  bar.className = 'livebar'; bar.setAttribute('aria-live', 'polite'); bar.hidden = true;
  bar.innerHTML = '<span class="lt">Your numbers so far</span><span><b id="lv-bmi">-</b><small>BMI</small></span><span><b id="lv-kcal">-</b><small>kcal a day</small></span><span><b id="lv-pro">-</b><small>g protein</small></span>';
  $('.stepno', form).after(bar);
  const live = () => {
    const p = { age: num('#age'), sex: radio('sex'), height: num('#height'), weight: num('#weight'), goal: radio('goal') || 'maintain', activity: radio('activity') || 'light' };
    if (!(p.age >= 18 && p.age <= 90 && p.sex && p.height >= 120 && p.height <= 220 && p.weight >= 30 && p.weight <= 250)) { bar.hidden = true; return; }
    try {
      const t = LB.targets(p);
      $('#lv-bmi').textContent = t.bmi.toFixed(1); $('#lv-kcal').textContent = Math.round(t.kcal).toLocaleString('en-IN'); $('#lv-pro').textContent = Math.round(t.protein);
      bar.hidden = false;
    } catch (e) { bar.hidden = true; }
  };

  // ---- stepper labels
  const labels = ['About you', 'Goal', 'Health', 'Foods', 'Plan'];
  $$('.prog i', form).forEach((i, n) => i.setAttribute('data-l', labels[n] || ''));

  // ---- instant checks (green tick when a field is valid)
  const rules = {
    name: v => v.trim().length >= 2, phone: v => /^[6-9]\d{9}$/.test(v), email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    age: v => +v >= 18 && +v <= 90, height: v => +v >= 120 && +v <= 220, weight: v => +v >= 30 && +v <= 250,
  };
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id); if (!el) return;
    el.addEventListener('input', () => { if (id === 'phone') el.value = el.value.replace(/\D/g, '').slice(0, 10); el.classList.toggle('ok', rules[id](el.value)); });
    el.addEventListener('blur', () => { const e = $('.err[data-for=' + id + ']'); if (el.value && !rules[id](el.value) && e) { el.classList.add('bad'); } });
  });

  // ---- saved progress (stays in this browser only)
  const ids = ['name', 'phone', 'email', 'age', 'height', 'weight'];
  const save = () => {
    try {
      const d = {}; ids.forEach(i => d[i] = document.getElementById(i).value);
      ['sex', 'goal', 'activity', 'budget', 'diet', 'region'].forEach(n => d[n] = radio(n));
      localStorage.setItem(KEY, JSON.stringify(d));
      clear.hidden = false;
    } catch (e) { /* storage blocked */ }
  };
  const clear = document.createElement('button');
  clear.type = 'button'; clear.className = 'clearbtn'; clear.textContent = 'Clear my saved answers'; clear.hidden = true;
  $('.nav2', form).after(clear);
  clear.addEventListener('click', () => { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } form.reset(); $$('input.ok').forEach(i => i.classList.remove('ok')); clear.hidden = true; live(); });
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) {
      ids.forEach(i => { if (d[i]) { const el = document.getElementById(i); el.value = d[i]; if (rules[i]) el.classList.toggle('ok', rules[i](d[i])); } });
      ['sex', 'goal', 'activity', 'budget', 'diet', 'region'].forEach(n => { if (d[n]) { const r = $('input[name=' + n + '][value="' + d[n] + '"]'); if (r) r.checked = true; } });
      clear.hidden = false;
    }
  } catch (e) { /* ignore bad draft */ }
  form.addEventListener('input', () => { live(); save(); });
  form.addEventListener('change', () => { live(); save(); });
  live();

  // ---- Enter moves forward instead of submitting
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); $('#next').click(); } });
})();
