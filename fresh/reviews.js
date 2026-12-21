// SAMPLE DATA ONLY. Replace with real customers who gave written permission.
// before/after: kg. photo: real before/after photos go in media/. Keep sample:true until replaced.
window.REVIEWS = [
  { sample:true, name:'Sample A', city:'Chennai', age:32, tag:'Weight loss', photo:'media/t1.webp', before:'media/b1-before.webp', after:'media/b1-after.webp', start:74, now:66, months:3, line:'stopped skipping meals', tail:'and still lost weight!', quote:'The plan used foods my family already cooks.' },
  { sample:true, name:'Sample B', city:'Coimbatore', age:27, tag:'Muscle gain', photo:'media/t2.webp', before:'media/b2-before.webp', after:'media/b2-after.webp', start:61, now:67, months:4, line:'hit protein', tail:'on a budget!', quote:'High protein at ₹200 a day, without 250 g of chicken.' },
  { sample:true, name:'Sample C', city:'Madurai', age:44, tag:'Thyroid', photo:'media/t3.webp', before:'media/b3-before.webp', after:'media/b3-after.webp', start:78, now:70, months:6, line:'felt safe', tail:'with a dietitian review!', quote:'A dietitian checked my plan before it was sent.' }
  ,{ sample:true, name:'Sample D', city:'Trichy', age:36, tag:'Weight loss', photo:'media/t1.webp', start:70, now:64, months:3, line:'ate rice and still lost', quote:'I kept my rice and idli. The portions did the work.' },
  { sample:true, name:'Sample E', city:'Salem', age:30, tag:'Weight loss', photo:'media/t2.webp', start:82, now:75, months:4, line:'cooked once, ate all week', quote:'Swapping one food in the plan took a single tap.' },
  { sample:true, name:'Sample F', city:'Tirunelveli', age:41, tag:'Diabetes', photo:'media/t3.webp', start:76, now:71, months:5, line:'had a dietitian check it', quote:'Plus plan with a review gave my family confidence.' },
  { sample:true, name:'Sample G', city:'Salem', age:52, tag:'Weight loss', photo:'media/t3.webp', before:'media/b4-before.webp', after:'media/b4-after.webp', start:79, now:71, months:5, line:'walked and ate home food', tail:'and felt lighter!', quote:'Same kitchen, same dal. Just the right portions.' },
  { sample:true, name:'Sample H', city:'Trichy', age:53, tag:'Weight loss', photo:'media/t2.webp', before:'media/b5-before.webp', after:'media/b5-after.webp', start:88, now:79, months:6, line:'cut the extras', tail:'and kept the meals!', quote:'My doctor noticed the change before I did.' },
  { sample:true, name:'Sample I', city:'Madurai', age:26, tag:'Muscle gain', photo:'media/t1.webp', before:'media/b6-before.webp', after:'media/b6-after.webp', start:46, now:52, months:4, line:'finally ate enough protein', tail:'on a student budget!', quote:'Eggs, dal and soya did it. Nothing fancy.' }
  ,{ sample:true, name:'Sample J', city:'Chennai', age:45, tag:'Weight loss', photo:'media/t2.webp', before:'media/b7-before.webp', after:'media/b7-after.webp', start:96, now:84, months:6, line:'stopped late dinners', tail:'and kept the foods he loves!', quote:'Desk job, no gym. Just a plan I could follow.' }
];
(() => {
  const R = window.REVIEWS.filter(r => r.before && r.after), ALL = window.REVIEWS, $ = s => document.querySelector(s);
  const row = $('#rrow'), car = $('#rcar'); if (!row || !car) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  // marquee of small reviews
  const mk = r => { const c = el('div', 'mini'); c.append(el('span', 'stars', '★★★★★'), el('p', '', '“' + r.quote + '”')); const f = el('div', 'mf'); const a = el('span', 'ini', r.name.slice(-1)); const w = el('div'); w.append(el('b', '', r.name), el('small', '', r.city)); f.append(a, w, el('em', '', (r.now > r.start ? '+' : '−') + Math.abs(r.start - r.now) + ' kg')); c.append(f); return c; };
  [...ALL, ...ALL].forEach(r => row.append(mk(r)));
  // before/after cards
  R.forEach(r => {
    const c = el('article', 'ba'); 
    const bd = el('div', 'bd'); const bi = el('img'); bi.src = r.before || r.photo; bi.alt = ''; bi.width = 540; bi.height = 805; bd.append(bi, el('div', 'bdo')); c.append(bd); const top = el('div', 'bt'); top.append(el('span', 'tg', r.tag), el('span', 'cy', r.city + ' · ' + r.age + (r.sample ? ' · Sample' : ''))); c.append(top);
    const ph = el('div', 'bp'); const ib = el('img', 'ib'); ib.src = r.before || r.photo; ib.alt = ''; ib.width = 540; ib.height = 805; ib.loading = 'lazy'; const ia = el('img', 'ia'); ia.src = r.after || r.photo; ia.width = 540; ia.height = 805; ia.alt = ''; ia.loading = 'lazy'; const orb = el('div', 'orb'); orb.append(el('i', 'dotm')); const lb = el('span', 'lb', 'Before'); ph.append(ib, ia, orb); c.append(ph); const tg2 = el('div', 'seg'); const bB = el('button', 'on', 'Before'), bA = el('button', '', 'After'); bB.type = bA.type = 'button'; tg2.append(bB, bA); c.append(tg2);
    
    const bot = el('div', 'bb'); const t = el('div', 'tx'); const nb = el('b', '', r.name + ' '); nb.append(el('em', 'ring', r.line), document.createTextNode(' ' + (r.tail || ''))); t.append(nb); const st = el('div', 'st'); const diff = Math.abs(r.start - r.now); const big = el('strong', '', '0'); st.append(big, el('small', '', r.now > r.start ? 'KG UP' : 'KG DOWN'), el('small', 'mo', r.months + ' MONTHS'));
    bot.append(t, st); c.append(bot); c.append(el('p', 'bq', r.quote));
    let after = false, paused = false; const set = a => { after = a; orb.style.animation = 'none'; void orb.offsetWidth; orb.style.animation = ''; c.classList.toggle('af', a); if (a) { if (window.LBcountUp) window.LBcountUp(big, diff, 1100); else big.textContent = diff; } else big.textContent = '0'; bB.classList.toggle('on', !a); bA.classList.toggle('on', a); bB.setAttribute('aria-pressed', !a); bA.setAttribute('aria-pressed', a); bi.src = a ? r.after : r.before; };
    setTimeout(() => setInterval(() => { if (!paused && !c.matches(':hover') && !document.hidden) set(!after); }, 3200), R.indexOf(r) * 1000);
    bB.addEventListener('click', e => { e.stopPropagation(); paused = true; set(false); }); bA.addEventListener('click', e => { e.stopPropagation(); paused = true; set(true); });
    car.append(c);
  });
  const upd = () => { $('#rprev').disabled = car.scrollLeft < 4; $('#rnext').disabled = car.scrollLeft + car.clientWidth >= car.scrollWidth - 4; }; car.addEventListener('scroll', upd, { passive: true }); upd();
  const step = () => car.querySelector('.ba').offsetWidth + 16;
  $('#rprev').addEventListener('click', () => car.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#rnext').addEventListener('click', () => car.scrollBy({ left: step(), behavior: 'smooth' }));
})();
