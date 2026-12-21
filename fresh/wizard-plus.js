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
    if ($('#health input[value="Eating disorder history"]:checked')) { bar.hidden = true; return; }
    const p = { age: num('#age'), sex: radio('sex'), height: num('#height'), weight: num('#weight'), goal: radio('goal') || 'maintain', activity: $('#activity').value || 'light' };
    if (!(p.age >= 18 && p.age <= 90 && p.sex && p.height >= 120 && p.height <= 220 && p.weight >= 30 && p.weight <= 250)) { bar.hidden = true; return; }
    try {
      const t = LB.targets(p);
      $('#lv-bmi').textContent = t.bmi.toFixed(1); $('#lv-kcal').textContent = Math.round(t.kcal).toLocaleString('en-IN'); $('#lv-pro').textContent = Math.round(t.protein);
      bar.hidden = false;
    } catch (e) { bar.hidden = true; }
  };

  // ---- stepper labels
  const labels = ['Goal', 'You', 'Health', 'Foods', 'Plan'];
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
  const ids = ['name', 'phone', 'email', 'age', 'height', 'weight', 'activity'];
  const save = () => {
    try {
      const d = {}; ids.forEach(i => d[i] = document.getElementById(i).value);
      ['sex', 'goal', 'budget', 'diet'].forEach(n => d[n] = radio(n));
      ['allergies', 'health'].forEach(id => d[id] = $$('#' + id + ' input:checked').map(el => el.value));
      form.dispatchEvent(new CustomEvent('lb:read-draft', { detail: d }));
      localStorage.setItem(KEY, JSON.stringify(d));
      clear.hidden = false;
    } catch (e) { /* storage blocked */ }
  };
  const clear = document.createElement('button');
  clear.type = 'button'; clear.className = 'clearbtn'; clear.textContent = 'Clear my saved answers'; clear.hidden = true;
  $('.nav2', form).after(clear);
  clear.addEventListener('click', () => { try { localStorage.removeItem(KEY); sessionStorage.setItem('lb-cleared', '1'); } catch (e) { /* ignore */ } location.href = location.pathname; });
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d) {
      const q = new URLSearchParams(location.search); // explicit links beat the saved draft
      if (q.get('goal')) delete d.goal;
      if (q.get('plan')) delete d.plan;
      ids.forEach(i => { if (d[i]) { const el = document.getElementById(i); el.value = d[i]; if (rules[i]) el.classList.toggle('ok', rules[i](d[i])); } });
      ['sex', 'goal', 'budget', 'diet'].forEach(n => { if (d[n]) { const r = $('input[name=' + n + '][value="' + d[n] + '"]'); if (r) r.checked = true; } });
      ['allergies', 'health'].forEach(id => {
        $$('#' + id + ' input').forEach(el => { if (Array.isArray(d[id])) el.checked = d[id].includes(el.value) || (id === 'health' && q.get('health') === el.value); });
      });
      form.dispatchEvent(new CustomEvent('lb:restore-draft', { detail: d }));
      clear.hidden = false;
    }
  } catch (e) { /* ignore bad draft */ }
  form.addEventListener('input', () => { live(); save(); });
  form.addEventListener('change', () => { live(); save(); });
  live();

  // ---- Enter moves forward instead of submitting
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); $('#next').click(); } });
})();

// activity as visual choices (keeps the original select as the source of truth)
(function(){var sel=document.getElementById('activity');if(!sel||sel.dataset.vis)return;sel.dataset.vis=1;
var desc={sedentary:'Desk job, little walking',light:'Light activity, daily walks',moderate:'Exercise 3 to 5 days a week',very:'Hard exercise most days'};
var box=document.createElement('div');box.className='chips actv';box.setAttribute('role','radiogroup');box.setAttribute('aria-label','How active are you?');
[].forEach.call(sel.options,function(o){if(!o.value)return;var b=document.createElement('button');b.type='button';b.className='chip';b.dataset.v=o.value;b.setAttribute('role','radio');b.innerHTML='<span><b>'+o.textContent+'</b><small>'+(desc[o.value]||'')+'</small></span>';
b.onclick=function(){sel.value=o.value;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));sync()};box.append(b)});
sel.hidden=true;sel.tabIndex=-1;sel.before(box);
box.addEventListener('keydown',function(e){var keys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'];if(keys.indexOf(e.key)<0)return;e.preventDefault();var buttons=Array.from(box.children),i=buttons.indexOf(document.activeElement);if(i<0)i=0;var next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length;buttons[next].click();buttons[next].focus()});
function sync(){[].forEach.call(box.children,function(b,i){var on=b.dataset.v===sel.value;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.tabIndex=on||(!sel.value&&i===0)?0:-1})}
sync();document.addEventListener('click',function(){setTimeout(sync,0)});
})();

// food picker: collapse groups on phones so the step is short
(function(){var p=document.getElementById('picker');if(!p||!window.MutationObserver)return;
function wrap(){if(!window.matchMedia('(max-width:700px)').matches)return;var gs=p.querySelectorAll(':scope > .grp');gs.forEach(function(g,i){if(g.dataset.acc)return;g.dataset.acc=1;g.classList.add('agrp');if(i===0)g.classList.add('open');var l=g.querySelector('.lbl');if(!l)return;l.setAttribute('role','button');l.tabIndex=0;var em=document.createElement('em');l.append(em);
var cnt=function(){var n=g.querySelectorAll('input:checked').length;em.textContent=n?n+' picked':''};g.addEventListener('change',cnt);cnt();
var tg=function(){g.classList.toggle('open')};l.addEventListener('click',tg);l.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tg()}})})}
new MutationObserver(wrap).observe(p,{childList:true});wrap();})();

// confirmation after a reset (page was reloaded clean, so results and eligibility are gone too)
(function(){try{if(sessionStorage.getItem('lb-cleared')){sessionStorage.removeItem('lb-cleared');var n=document.createElement('div');n.className='prenote';n.setAttribute('role','status');n.style.display='block';n.textContent='Your saved answers were cleared. You can start again.';var h=document.querySelector('#build .head');if(h)h.after(n)}}catch(e){}})();
