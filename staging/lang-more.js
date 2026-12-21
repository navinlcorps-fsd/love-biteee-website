/* More Indian languages. English and Tamil are our own text. The rest use Google's website translator, loaded ONLY after the visitor
   picks a language (or accepts the suggestion), and never on pages where people type health or account details. */
(function () {
  if (/(create-plan|app|signup|review|data-request)\.html$/.test(location.pathname)) return;
  var box = document.querySelector('.lang'); if (!box) return;
  var L = [['hi','हिन्दी'],['bn','বাংলা'],['te','తెలుగు'],['mr','मराठी'],['gu','ગુજરાતી'],['kn','ಕನ್ನಡ'],['ml','മലയാളം'],['pa','ਪੰਜਾਬੀ'],['or','ଓଡ଼ିଆ'],['as','অসমীয়া'],['ur','اردو'],['ne','नेपाली'],['sa','संस्कृतम्'],['sd','سنڌي'],['gom','कोंकणी'],['mai','मैथिली'],['doi','डोगरी'],['mni-Mtei','ꯃꯅꯤꯄꯨꯔꯤ']];
  var K = 'lb-lang2', names = {}; L.forEach(function (x) { names[x[0]] = x[1]; });
  var sel = document.createElement('select'); sel.className = 'lmore'; sel.setAttribute('aria-label', 'More languages');
  sel.innerHTML = '<option value="">&#127760; More</option><option value="__loc">&#128205; Use my location</option>' + L.map(function (x) { return '<option value="' + x[0] + '" lang="' + x[0] + '">' + x[1] + '</option>'; }).join('');
  box.after(sel);
  var holder = document.createElement('div'); holder.id = 'google_translate_element'; holder.style.display = 'none'; document.body.appendChild(holder);
  function wipe() {
    var h = location.hostname.split('.'), ds = [''];
    for (var i = 0; i < h.length - 1; i++) { ds.push(';domain=' + h.slice(i).join('.')); ds.push(';domain=.' + h.slice(i).join('.')); }
    ds.forEach(function (d) { document.cookie = 'googtrans=;path=/;max-age=0;expires=Thu, 01 Jan 1970 00:00:00 GMT' + d; });
  }
  var loaded = false;
  function load(code) {
    wipe();
    document.cookie = 'googtrans=/en/' + code + ';path=/;max-age=31536000;SameSite=Lax';
    if (loaded) { location.reload(); return; }
    loaded = true;
    window.lbTrInit = function () { new google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element'); };
    var s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=lbTrInit'; s.async = true; document.head.appendChild(s);
    document.documentElement.classList.add('lb-mt');
  }
  function stop() { wipe(); try { localStorage.removeItem(K); } catch (e) {} }
  /* "Use my location": the browser asks permission; the position is matched to the nearest state ON THIS DEVICE and is never sent anywhere. */
  var ST = [[11.1,78.7,'ta'],[11.9,79.8,'ta'],[10.5,76.3,'ml'],[14.5,75.7,'kn'],[15.9,79.7,'te'],[17.9,79.1,'te'],[19.7,75.7,'mr'],[22.3,71.8,'gu'],[26.6,73.8,'hi'],[23.5,78.0,'hi'],[26.8,80.9,'hi'],[25.7,85.6,'hi'],[23.0,87.9,'bn'],[20.5,84.4,'or'],[26.2,92.9,'as'],[31.0,75.3,'pa'],[29.1,76.1,'hi'],[28.6,77.2,'hi'],[30.1,79.2,'hi'],[31.9,77.2,'hi'],[23.6,85.5,'hi'],[21.3,81.8,'hi'],[33.8,75.0,'ur'],[15.3,74.1,'gom']];
  function byLocation() {
    var o = sel.options[0]; sel.value = '';
    if (!navigator.geolocation) { alert('Your browser cannot share location. Please pick a language.'); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      var la = p.coords.latitude, lo = p.coords.longitude, best, d = 1e9;
      ST.forEach(function (t) { var x = (t[0] - la) * (t[0] - la) + ((t[1] - lo) * Math.cos(la * Math.PI / 180)) * ((t[1] - lo) * Math.cos(la * Math.PI / 180)); if (x < d) { d = x; best = t[2]; } });
      if (d > 120 || !best) { alert('You seem to be outside India. Please pick a language.'); return; }
      if (best === 'ta') { var b = document.getElementById('l-ta'); if (b) b.click(); return; }
      try { localStorage.setItem(K, best); localStorage.removeItem('lb-lang'); } catch (e) {}
      sel.value = best; load(best);
    }, function () { alert('Location was not shared. Please pick a language from the list.'); }, { timeout: 10000, maximumAge: 600000 });
  }
  sel.addEventListener('change', function () {
    var v = sel.value;
    if (v === '__loc') { byLocation(); return; }
    if (!v) { stop(); location.reload(); return; }
    try { localStorage.setItem(K, v); localStorage.removeItem('lb-lang'); } catch (e) {}
    box.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    load(v);
  });
  [['l-en'], ['l-ta']].forEach(function (a) { var b = document.getElementById(a[0]); if (b) b.addEventListener('click', function () { if (localStorage.getItem(K)) { stop(); location.reload(); } }); });
  var cur; try { cur = localStorage.getItem(K); } catch (e) {}
  if (cur && names[cur]) { sel.value = cur; load(cur); return; }
  /* suggestion: browser language first, then region. Applied automatically, with a Show English button. */
  var REG = { MH:'mr',GJ:'gu',KA:'kn',KL:'ml',PB:'pa',OR:'or',OD:'or',AS:'as',WB:'bn',TG:'te',AP:'te',UP:'hi',MP:'hi',RJ:'hi',BR:'hi',DL:'hi',HR:'hi',UK:'hi',UT:'hi',JH:'hi',CG:'hi',HP:'hi' };
  try { if (localStorage.getItem('lb-sug') || localStorage.getItem('lb-lang')) return; } catch (e) { return; }
  var nav = (navigator.languages || [navigator.language || '']).map(function (x) { return String(x).toLowerCase().split('-')[0]; });
  var pick = nav.filter(function (x) { return names[x]; })[0];
  function offer(code) {
    try { if (localStorage.getItem('lb-sug')) return; localStorage.setItem('lb-sug', '1'); localStorage.setItem(K, code); } catch (e) { return; }
    sel.value = code;
    var d = document.createElement('div'); d.className = 'lsug notranslate'; d.setAttribute('translate', 'no'); d.setAttribute('role', 'status');
    d.innerHTML = '<span>Showing in <b>' + names[code] + '</b> (machine translation by Google)</span><button type="button" data-n>Show English</button>';
    document.body.appendChild(d);
    d.querySelector('[data-n]').addEventListener('click', function () { stop(); location.reload(); });
    load(code);
  }
  if (pick) { offer(pick); return; }
  if (window.fetch) fetch('/api/geo').then(function (r) { return r.ok ? r.json() : null; }).then(function (g) { var c = g && g.country === 'IN' && REG[g.region]; if (c) offer(c); }).catch(function () {});
})();
