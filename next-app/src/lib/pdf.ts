// Dependency-free branded PDF for a diet plan. A4, built-in Helvetica (English and Latin characters only), vector logo.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = any;   // plan days, meals and targets arrive as JSON from the database
type PlanPdfInput = { name: string; planName: string; days: Loose[]; targets: Loose; tips?: string[] | null; reviewed: boolean; reviewerNotes?: string; orderRef?: string; goal: string };
const PW = 595, PH = 842, M = 40, CW = PW - 2 * M, BOTTOM = 782;
type Rgb = number[];
const C: Record<string, Rgb> = {
  em: [0.545, 0.102, 0.251], em2: [0.294, 0.478, 0.106], gold: [0.784, 0.635, 0.29], iv: [0.992, 0.965, 0.922], cream: [0.969, 0.918, 0.827],
  coral: [0.878, 0.333, 0.227], ink: [0.11, 0.14, 0.12], mute: [0.38, 0.43, 0.4], white: [1, 1, 1], mint: [0.929, 0.945, 0.82], line: [0.85, 0.8, 0.7],
};
const col = (c: Rgb) => c.map(v => v.toFixed(3)).join(' ');
const asc = (s: unknown) => String(s ?? '').replace(/₹/g, 'Rs ').replace(/[^\x20-\x7E]/g, '');
const esc = (s: unknown) => asc(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const tw = (s: unknown, size: number, bold?: boolean) => asc(s).length * size * (bold ? 0.58 : 0.53);   // rough width, enough for right alignment
const n0 = (n: unknown) => Math.round(Number(n) || 0).toLocaleString('en-US');

class Page {
  o: string[] = [];
  rect(x: number, y: number, w: number, h: number, fill: Rgb) { this.o.push(`${col(fill)} rg ${x.toFixed(2)} ${(PH - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  rrect(x: number, y: number, w: number, h: number, r: number, fill?: Rgb | null, stroke?: Rgb | null, lw?: number) {
    const X = x, Y = PH - y - h, k = 0.5523 * r;
    const p = `${X + r} ${Y} m ${X + w - r} ${Y} l ${X + w - r + k} ${Y} ${X + w} ${Y + r - k} ${X + w} ${Y + r} c ${X + w} ${Y + h - r} l ${X + w} ${Y + h - r + k} ${X + w - r + k} ${Y + h} ${X + w - r} ${Y + h} c ${X + r} ${Y + h} l ${X + r - k} ${Y + h} ${X} ${Y + h - r + k} ${X} ${Y + h - r} c ${X} ${Y + r} l ${X} ${Y + r - k} ${X + r - k} ${Y} ${X + r} ${Y} c h`;
    if (fill) this.o.push(`${col(fill)} rg ${p} f`);
    if (stroke) this.o.push(`${col(stroke)} RG ${lw || 1} w ${p} S`);
  }
  circle(cx: number, cy: number, r: number, fill?: Rgb | null, stroke?: Rgb | null, lw?: number) {
    const X = cx, Y = PH - cy, k = 0.5523 * r;
    const p = `${X + r} ${Y} m ${X + r} ${Y + k} ${X + k} ${Y + r} ${X} ${Y + r} c ${X - k} ${Y + r} ${X - r} ${Y + k} ${X - r} ${Y} c ${X - r} ${Y - k} ${X - k} ${Y - r} ${X} ${Y - r} c ${X + k} ${Y - r} ${X + r} ${Y - k} ${X + r} ${Y} c h`;
    if (fill) this.o.push(`${col(fill)} rg ${p} f`);
    if (stroke) this.o.push(`${col(stroke)} RG ${lw || 1} w ${p} S`);
  }
  heart(x: number, y: number, s: number, fill: Rgb) {                                      // the logo heart, 64-unit box scaled by s, top-left at x,y
    const P = (px: number, py: number) => `${(x + px * s).toFixed(2)} ${(PH - (y + py * s)).toFixed(2)}`;
    this.o.push(`${col(fill)} rg ${P(32, 56)} m ${P(14, 42)} ${P(8, 31)} ${P(8, 22)} c ${P(8, 14)} ${P(14, 8)} ${P(21, 8)} c ${P(26, 8)} ${P(30, 11)} ${P(32, 15)} c ${P(34, 11)} ${P(38, 8)} ${P(43, 8)} c ${P(50, 8)} ${P(56, 14)} ${P(56, 22)} c ${P(56, 31)} ${P(50, 42)} ${P(32, 56)} c h f`);
  }
  line(x1: number, y1: number, x2: number, y2: number, c: Rgb, lw?: number) { this.o.push(`${col(c)} RG ${lw || 0.7} w ${x1} ${PH - y1} m ${x2} ${PH - y2} l S`); }
  text(x: number, y: number, s: unknown, size: number, bold?: boolean, c?: Rgb, right?: boolean) {
    const t = asc(s); if (!t) return;
    const X = right ? x - tw(t, size, bold) : x;
    this.o.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${col(c as Rgb)} rg 1 0 0 1 ${X.toFixed(2)} ${(PH - y).toFixed(2)} Tm (${esc(t)}) Tj ET`);
  }
  clip(x: number, y: number, w: number, h: number) { this.o.push(`q ${x} ${PH - y - h} ${w} ${h} re W n`); }
  unclip() { this.o.push('Q'); }
}

function wrap(str: unknown, size: number, width: number): string[] {
  const max = Math.floor(width / (size * 0.52)), out = []; let cur = '';
  for (const w of asc(str).split(/\s+/).filter(Boolean)) { if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) out.push(cur); return out;
}

const SLOT_TIME: Record<string, string> = { breakfast: '7:30 AM', lunch: '1:00 PM', 'evening snack': '4:30 PM', snack: '4:30 PM', dinner: '7:30 PM' };
const CATS: [string, RegExp][] = [['Dairy', /milk|curd|buttermilk|paneer|yogh?urt|ghee|cheese|lassi/i], ['Fruits', /apple|banana|guava|papaya|orange|pomegranate|melon|mango|fruit|grape|pear|berry|lemon/i],
  ['Proteins', /dal|chana|rajma|egg|chicken|fish|soy|sprout|moong|lentil|tofu|mutton|prawn|peanut|nut|seed|almond|walnut|bean/i],
  ['Grains & millets', /rice|chapati|roti|dosa|idli|oats|ragi|millet|poha|upma|bread|atta|wheat|jowar|bajra|quinoa|semolina|rava|pongal|paratha/i],
  ['Vegetables', /spinach|carrot|brinjal|gourd|cabbage|cauli|broccoli|tomato|onion|capsicum|okra|beet|pumpkin|cucumber|veg|kurma|sambar|palak|methi|drumstick|peas|radish|potato|greens|salad|raita/i]];
const catOf = (n: string) => (CATS.find(c => c[1].test(n)) || ['Others'])[0];
const qtyTxt = (g: number) => g >= 1000 ? (g / 1000).toFixed(1).replace('.0', '') + ' kg' : Math.ceil(g / 10) * 10 + ' g';

export function planPdf({ name, planName, days, targets: t, tips, reviewed, reviewerNotes, orderRef, goal }: PlanPdfInput): Uint8Array {
  const pages: Page[] = []; let p!: Page, y = 0;
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const who = asc(name).slice(0, 30) || 'You';
  const bg = () => { p = new Page(); pages.push(p); p.rect(0, 0, PW, PH, C.iv); };
  const brand = (x: number, yy: number, big: boolean) => { p.heart(x, yy, big ? 0.62 : 0.3, C.em); p.text(x + (big ? 46 : 22), yy + (big ? 32 : 17), 'Love ', big ? 28 : 14, true, C.em2); p.text(x + (big ? 46 : 22) + tw('Love', big ? 28 : 14, true) + 5, yy + (big ? 32 : 17), 'biteee', big ? 28 : 14, true, C.em); };
  const inner = (title: string) => { bg(); brand(M, 26, false); p.text(PW - M, 42, `${who}  |  ${planName} plan`, 9.5, false, C.mute, true); p.line(M, 56, PW - M, 56, C.line, 0.8); if (title) p.text(M, 96, title, 24, true, C.em); y = title ? 120 : 76; };
  const ensure = (h: number) => { if (y + h > BOTTOM) { inner(''); } };

  // ---- cover
  bg();
  p.circle(PW - 40, 60, 130, [0.929, 0.945, 0.82]); p.circle(PW - 110, 150, 46, [0.949, 0.929, 0.82]);
  p.circle(70, PH + 60, 250, C.em); p.circle(PW - 20, PH - 20, 90, C.em2);
  brand(M, 40, true);
  p.text(M, 250, 'Your', 44, false, C.ink); p.text(M, 312, 'Personalised', 50, true, C.ink); p.text(M, 384, 'Diet Plan', 66, true, C.em);
  p.line(M, 404, M + 280, 396, C.em2, 2.5);
  p.circle(M + 18, 462, 18, C.cream); p.text(M + 50, 457, 'Prepared for:', 10.5, true, C.em2); p.text(M + 50, 480, who, 20, true, C.em);
  let cy = 500;
  if (goal) { p.line(M, 506, M + 280, 506, C.line, 0.7); p.circle(M + 18, 546, 18, C.cream); p.text(M + 50, 541, 'Goal:', 10.5, true, C.em2); p.text(M + 50, 564, asc(goal).slice(0, 36), 17, true, C.em); cy = 590; }
  p.rrect(M, cy + 14, 168, 36, 18, C.em2); { const pt = `${days.length}-day plan`; p.text(M + 84 - tw(pt, 14, true) / 2, cy + 37, pt, 14, true, C.white); } 
  p.text(M + 184, cy + 36, `${planName} plan  |  ${date}`, 9.5, false, C.mute);
  p.text(M + 4, PH - 40, 'Eat well, feel good.', 14, true, C.iv);

  // ---- plan at a glance
  inner('Your plan at a glance');
  p.text(M, y, 'DAILY NUTRITION TARGET (APPROX.)', 9, true, C.em2); y += 12;
  const boxes = [['Calories', n0(t.kcal), 'kcal'], ['Protein', n0(t.protein), 'g'], ['Carbs', n0(t.carbs), 'g'], ['Fat', n0(t.fat), 'g']];
  const bw = (CW - 3 * 10) / 4;
  boxes.forEach((b, i) => { const x = M + i * (bw + 10); p.rrect(x, y, bw, 66, 10, C.white, C.line, 0.8); p.text(x + 14, y + 22, b[0].toUpperCase(), 7.5, true, C.mute); p.text(x + 14, y + 49, b[1], 22, true, C.em); p.text(x + 18 + tw(b[1], 22, true) * 0.93, y + 49, b[2], 8.5, false, C.mute); });
  y += 86;
  const kc = [t.protein * 4, t.carbs * 4, t.fat * 9], ks = kc[0] + kc[1] + kc[2] || 1, segC = [C.em, C.em2, C.gold], segN = ['Protein', 'Carbs', 'Fat'];
  let bx = M; kc.forEach((k, i) => { const w = CW * k / ks; p.rect(bx, y, w, 14, segC[i]); bx += w; });
  y += 30; kc.forEach((k, i) => { const x = M + i * 150; p.circle(x + 5, y - 3, 4, segC[i]); p.text(x + 14, y, `${segN[i]} ${Math.round(100 * k / ks)}%`, 9.5, false, C.ink); });
  y += 36;
  if (reviewed) {
    const note = reviewerNotes ? wrap('Note from your dietitian: ' + reviewerNotes, 9.5, CW - 28) : [];
    const h = 32 + note.length * 12; p.rrect(M, y, CW, h, 10, C.mint);
    p.text(M + 14, y + 20, 'Reviewed by a dietitian before sending', 10.5, true, C.em2); note.forEach((l, i) => p.text(M + 14, y + 35 + i * 12, l, 9.5, false, C.ink)); y += h + 18;
  }
  p.text(M, y, 'MEAL TIMINGS', 9, true, C.em2); y += 10;
  const slots = (days[0]?.meals || []).map((m: Loose) => [m.label, SLOT_TIME[String(m.label).toLowerCase()] || '']);
  const sw = (CW - (slots.length - 1) * 8) / Math.max(1, slots.length);
  slots.forEach((s: string[], i: number) => { const x = M + i * (sw + 8); p.rrect(x, y, sw, 44, 10, C.cream); p.text(x + 10, y + 18, asc(s[0]).slice(0, 16), 9.5, true, C.em); p.text(x + 10, y + 35, s[1], 9, false, C.mute); });
  y += 70;
  p.text(M, y, 'PORTION SIZE GUIDE', 9, true, C.em2); y += 10;
  p.rrect(M, y, CW, 84, 10, C.white, C.line, 0.8);
  [['1 cup of cooked food', 'about 150 to 200 ml'], ['1 katori', 'about 100 to 120 g'], ['1 tablespoon', '15 ml'], ['1 teaspoon', '5 ml']].forEach((r, i) => { p.circle(M + 18, y + 18 + i * 18, 2.5, C.gold); p.text(M + 28, y + 21 + i * 18, r[0], 10, true, C.ink); p.text(M + 190, y + 21 + i * 18, r[1], 10, false, C.mute); });
  y += 100;

  // ---- one page per day: meal cards, two across
  days.forEach((d, di) => {
    inner(''); p.rrect(M, y - 4, 96, 34, 17, C.em2); p.text(M + 48 - tw(`Day ${di + 1}`, 15, true) / 2, y + 18, `Day ${di + 1}`, 15, true, C.white);
    p.text(PW - M, y + 12, `Total about ${n0(d.totals.kcal)} kcal`, 11, true, C.em, true);
    p.text(PW - M, y + 27, `Protein ${Math.round(d.totals.p)} g  |  food cost about Rs ${n0(d.totals.cost)}`, 8.5, false, C.mute, true);
    y += 50;
    const cw = (CW - 14) / 2; let row: Loose[] = [];
    const flush = () => { if (!row.length) return; const h = Math.max(...row.map(r => 88 + r.items.length * 15)); if (y + h > BOTTOM) inner(''); row.forEach((m, ci) => {
      const x = M + ci * (cw + 14), items = m.items || [], title = asc(m.name).trim() || items.map((i: Loose) => i.name.replace(/ \(.*\)/, '')).join(', ');
      p.rrect(x, y, cw, h, 14, C.white, C.line, 0.8); p.rrect(x + 12, y + 12, 74, 18, 9, C.mint);
      p.text(x + 18, y + 25, SLOT_TIME[String(m.label).toLowerCase()] || '', 8.5, true, C.em2);
      p.text(x + 14, y + 48, asc(m.label), 13, true, C.em);
      const tl = wrap(title, 9, cw - 28)[0] || ''; p.text(x + 14, y + 61, tl, 9, false, C.mute);
      items.forEach((it: Loose, k: number) => { const yy = y + 80 + k * 15, q = (it.pieces ? `${it.pieces} ${it.pieceName}, ` : '') + `${n0(it.grams)} g`; p.circle(x + 18, yy - 3, 1.7, C.gold); p.text(x + 25, yy, asc(it.name.replace(/ \(.*\)/, '')).slice(0, 26), 9, false, C.ink); p.text(x + cw - 14, yy, q, 8.5, false, C.mute, true); });
      const mk = items.reduce((s: number, i: Loose) => s + (i.kcal || 0), 0); p.text(x + cw - 14, y + 25, `~ ${n0(mk)} kcal`, 9.5, true, C.em, true);
    }); y += h + 14; row = []; };
    d.meals.forEach((m: Loose) => { row.push(m); if (row.length === 2) flush(); }); flush();
  });

  // ---- grocery list
  inner('Grocery list');
  const acc: Record<string, number> = {}; days.forEach(d => d.meals.forEach((m: Loose) => (m.items || []).forEach((i: Loose) => { const n = asc(i.name.replace(/ \(.*\)/, '')); acc[n] = (acc[n] || 0) + (i.grams || 0); })));
  const groups: Record<string, string[]> = {}; Object.keys(acc).forEach(n => (groups[catOf(n)] = groups[catOf(n)] || []).push(n));
  p.text(M, y, `Key items for ${days.length} day${days.length > 1 ? 's' : ''}`, 10, false, C.mute); y += 16;
  const colW = (CW - 2 * 14) / 3, colY = [y, y, y];
  Object.keys(groups).forEach(g => { let c = colY.indexOf(Math.min(...colY)), x = M + c * (colW + 14), yy = colY[c];
    p.rrect(x, yy, colW, 22, 11, C.em2); p.text(x + 12, yy + 15, g, 10, true, C.white); yy += 38;
    groups[g].sort().slice(0, 18).forEach((n: string) => { if (yy < BOTTOM) { p.circle(x + 6, yy - 3, 1.8, C.gold); p.text(x + 14, yy, n.slice(0, 22), 9.5, false, C.ink); p.text(x + colW, yy, qtyTxt(acc[n]), 9, false, C.mute, true); yy += 15; } });
    colY[c] = yy + 12; });
  y = Math.max(...colY);

  // ---- tips, how to use, safety
  inner('Tips for better results');
  const all = (tips && tips.length ? tips : []).concat(['Weigh cooked food on a kitchen scale for the first week, then judge portions by eye.', 'Swap a food you dislike for one from the same group and keep the portion close.', 'Drink water through the day and keep sleep regular. Both change how hungry you feel.']);
  all.forEach(tp => { const l = wrap(tp, 10.5, CW - 50); ensure(l.length * 14 + 12); p.circle(M + 8, y - 3, 7, C.mint); p.text(M + 5, y + 0.5, '+', 10, true, C.em2); l.forEach((ln, i) => p.text(M + 24, y + i * 14, ln, 10.5, false, C.ink)); y += l.length * 14 + 12; });
  y += 10;
  const disc = wrap('This plan is general nutrition guidance for education and wellness, not medical advice. It does not replace your doctor or dietitian. If you have a medical condition such as diabetes, thyroid or PCOS, are pregnant or breastfeeding, or take medicines, please follow your doctor first. Food values come from the ICMR-NIN Indian Food Composition Tables 2017 where available, and are estimates for prepared dishes. Cooked foods are shown as cooked weight; meat and fish are raw weight. Results vary.', 9, CW - 150);
  const dh = Math.max(56, disc.length * 12 + 24); ensure(dh + 10); p.rrect(M, y, CW, dh, 12, C.cream, C.em2, 0.8);
  p.text(M + 16, y + dh / 2 + 4, 'Safety note', 13, true, C.em); disc.forEach((l, i) => p.text(M + 130, y + 20 + i * 12, l, 9, false, C.ink));

  pages.forEach((pg, i) => {
    if (i === 0) return;
    pg.line(M, 806, PW - M, 806, C.gold, 0.8);
    pg.text(M, 821, 'Love biteee  |  Personalised Indian nutrition', 8, true, C.em);
    pg.text(PW / 2 + 70, 821, orderRef ? `Plan ref ${orderRef}` : '', 8, false, C.mute, true);
    pg.text(PW - M, 821, `Page ${i + 1} of ${pages.length}`, 8, false, C.mute, true);
  });
  return assemble(pages);
}

function assemble(pages: Page[]) {
  const objs: string[] = []; const add = (s: string) => { objs.push(s); return objs.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = [];
  for (const pg of pages) {
    const c = pg.o.join('\n');
    const cid = add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cid} 0 R >>`));
  }
  objs[1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  const info = add('<< /Title (Love biteee diet plan) /Producer (Love biteee) >>');
  let out = '%PDF-1.4\n'; const off: number[] = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(out);
}
