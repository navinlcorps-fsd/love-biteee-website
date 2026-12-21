(function () {
  var $ = function (s) { return document.querySelector(s); }, data = null, tab = 'plans';
  function h(tag, attrs) { var e = document.createElement(tag); for (var k in (attrs || {})) { if (k === 'class') e.className = attrs[k]; else if (k.slice(0, 2) === 'on') e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); } for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; if (Array.isArray(c)) c.forEach(function (x) { e.append(x); }); else e.append(c.nodeType ? c : document.createTextNode(c)); } return e; }
  function sub(o) { return o.paid_at || o.created_at; }
  function dueInfo(o, since) {
    var med = o.tier === 'review', hrs = med ? 48 : 12, left = (+new Date(since) + hrs * 3600000 - Date.now()) / 3600000;
    return { late: left < 0, text: left < 0 ? 'Overdue by ' + Math.ceil(-left) + ' h' : Math.ceil(left) + ' h left (target ' + (med ? '24 to 48' : '6 to 12') + ' h)' };
  }
  $('#lg').addEventListener('submit', function (e) { e.preventDefault(); LBAuth.signIn($('#em').value, $('#pw').value).then(function (r) { if (r.error) { $('#st').textContent = r.error; return; } load(); }); });
  $('#out').onclick = function () { LBAuth.signOut(); location.reload(); };
  $('#tp').onclick = function () { tab = 'plans'; draw(); }; $('#tc').onclick = function () { tab = 'changes'; draw(); }; $('#tt').onclick = function () { tab = 'team'; draw(); }; $('#td').onclick = function () { tab = 'privacy'; draw(); }; $('#tr').onclick = function () { tab = 'reviews'; draw(); }; $('#tw').onclick = function () { tab = 'website'; draw(); }; $('#te').onclick = function () { tab = 'errors'; draw(); };
  function load() {
    LBAuth.api('/api/review').then(function (r) {
      if (r.status === 401) {
        if (!LBAuth.email()) { $('#st').textContent = 'Sign in with your doctor or admin account.'; return; }
        LBAuth.api('/api/staff-status').then(function (s) {   // staff who have not passed two-step login yet
          if (s.status === 200 && s.j.enforced && !s.j.aal2) { $('#lg').hidden = true; $('#out').hidden = false; $('#st').textContent = ''; LBMfa.run($('#list'), function () { $('#list').replaceChildren(); load(); }); }
          else $('#st').textContent = 'This account is not a doctor or admin account.';
        });
        return;
      }
      data = r.j; $('#lg').hidden = true; $('#tabs').hidden = false; $('#out').hidden = false; $('#who').textContent = LBAuth.email() + ' (' + data.role + ')'; $('#tt').hidden = $('#td').hidden = $('#tw').hidden = $('#te').hidden = data.role !== 'admin'; draw();
    });
  }
  function editor(order) {
    var plan = JSON.parse(JSON.stringify(order.plan_json)), wrap = h('div', {});
    plan.days.forEach(function (d, di) {
      var det = h('details', {}, h('summary', {}, 'Day ' + (di + 1) + ' – ' + d.totals.kcal + ' kcal, ' + d.totals.p + ' g protein'));
      d.meals.forEach(function (m) {
        var mn = h('input', { class: 'mn', value: m.name || '', 'aria-label': m.label + ' name' }); mn.oninput = function () { m.name = mn.value; };
        var meal = h('div', { class: 'meal' }, h('div', {}, m.label), mn);
        m.items.forEach(function (it) {
          var g = h('input', { type: 'number', min: '5', max: '1000', step: '5', value: String(it.grams), 'aria-label': it.name + ' grams' }); g.oninput = function () { it.grams = +g.value; };
          var row = h('div', { class: 'row' }, h('span', {}, it.name), g, h('span', { style: 'flex:0' }, 'g'), h('button', { type: 'button', 'aria-label': 'Remove ' + it.name, onclick: function () { m.items = m.items.filter(function (x) { return x !== it; }); row.remove(); } }, '×'));
          meal.append(row);
        });
        det.append(meal);
      });
      wrap.append(det);
    });
    return { el: wrap, get: function () { return plan; } };
  }
  function card(o, isChange, crId, msg, createdAt) {
    var med = o.tier === 'review', due = dueInfo(o, createdAt), ed = editor(o), notes = h('textarea', { rows: '2', placeholder: 'Notes to the customer (optional)', 'aria-label': 'Notes' }), st = h('p', { class: 'meta', role: 'status' });
    var id = isChange ? crId : o.id;
    var send = function (action) { st.textContent = 'Working…'; LBAuth.api('/api/review', { id: id, target: isChange ? 'change' : 'order', action: action, notes: notes.value, plan_json: ed.get() }).then(function (r) { if (r.ok) { if (action === 'save') { st.textContent = 'Saved.'; } else load(); } else st.textContent = 'Failed: ' + (r.j.error || r.status); }); };
    var prof = o.profile || {}, pf = 'Age ' + prof.age + ', ' + prof.sex + ', ' + prof.height + ' cm, ' + prof.weight + ' kg. Goal: ' + prof.goal + '. Diet: ' + prof.diet + '. Allergies: ' + ((prof.allergies || []).join(', ') || 'none') + '. Health: ' + ((prof.health || []).join(', ') || 'none') + '.';
    return h('div', { class: 'it' },
      h('h3', {}, (o.customers && o.customers.name) || 'Customer'),
      h('div', { class: 'meta' }, h('span', { class: 'tag ' + (med ? 'med' : 'std') }, med ? 'Medical condition: doctor + admin' : 'Standard: admin'), h('span', { class: 'tag ' + (due.late ? 'late' : 'std') }, due.text), isChange ? h('span', { class: 'tag med' }, 'Change request') : null),
      isChange ? h('p', {}, 'Customer says: “' + msg + '”') : null,
      !isChange && (o.reasons || []).length ? h('p', { class: 'meta' }, 'Why review: ' + o.reasons.join('; ')) : null,
      h('div', { class: 'pf' }, pf), ed.el, notes,
      h('div', { class: 'acts' }, h('button', { class: 'sv', onclick: function () { send('save'); } }, 'Save edits'), h('button', { onclick: function () { send('approve'); } }, isChange ? 'Send updated plan' : 'Approve and send'), h('button', { class: 'no', onclick: function () { if (confirm('Reject this?')) send('reject'); } }, 'Reject')), st);
  }
  function privacy() {
    $('#tp').classList.remove('on'); $('#tc').classList.remove('on'); var box = $('#list'); box.replaceChildren(); $('#st').textContent = 'Answer each within 30 days.';
    LBAuth.api('/api/data-requests').then(function (r) {
      var items = (r.j && r.j.items) || []; if (!items.length) { $('#st').textContent = 'No data requests.'; return; }
      var KIND = { access: 'Send me a copy', delete: 'Delete my data', correct: 'Correct my data' };
      items.forEach(function (q) {
        var days = Math.floor((Date.now() - +new Date(q.created_at)) / 86400000), st = h('span', { class: 'tag ' + (q.status === 'done' ? 'std' : (days > 20 ? 'late' : 'med')) }, q.status === 'done' ? 'Done' : days + ' days old');
        var done = q.status === 'done' ? null : h('button', { type: 'button', onclick: function () { LBAuth.api('/api/data-requests', { id: q.id }).then(function () { privacy(); }); } }, 'Mark as done');
        box.append(h('div', { class: 'it' }, h('h3', {}, KIND[q.kind] || q.kind), h('div', { class: 'meta' }, st, ' ', q.email), q.details ? h('p', {}, q.details) : null, done ? h('div', { class: 'acts' }, done) : null));
      });
    });
  }
  function team() {
    $('#tp').classList.remove('on'); $('#tc').classList.remove('on'); var box = $('#list'); box.replaceChildren(); $('#st').textContent = '';
    var em = h('input', { type: 'email', placeholder: 'Their email', 'aria-label': 'Email to invite', autocomplete: 'off' }), rl = h('select', { 'aria-label': 'Role' }, h('option', { value: 'doctor' }, 'Doctor (medical-condition plans)'), h('option', { value: 'dietitian' }, 'Dietitian (standard plans)'), h('option', { value: 'admin' }, 'Admin (everything)'));
    rl.style.cssText = 'font:inherit;padding:10px;border:1.5px solid #CDBF9F;border-radius:10px;width:100%;margin:6px 0';
    var msg = h('p', { class: 'meta', role: 'status' }), list = h('div', {});
    var go = h('button', { type: 'button', onclick: function () {
      msg.textContent = 'Sending…';
      LBAuth.api('/api/team', { email: em.value, role: rl.value }).then(function (r) {
        if (r.ok) { msg.textContent = r.j.existing ? 'That person already has an account. Their role is updated.' : 'Invite sent. They get an email with a link to set their own password.'; em.value = ''; show(); }
        else msg.textContent = r.j.error === 'bad_email' ? 'Enter a valid email.' : 'Could not send the invite.';
      });
    } }, 'Send invite');
    function show() { LBAuth.api('/api/team').then(function (r) { list.replaceChildren(); ((r.j && r.j.team) || []).forEach(function (m) { list.append(h('p', { class: 'meta' }, (m.email || m.id) + ' · ' + m.role + (m.joined ? '' : ' · invite not accepted yet'))); }); }); }
    box.append(h('div', { class: 'it' }, h('h3', {}, 'Invite a team member'), h('p', { class: 'meta' }, 'They get an email, open the link and choose their own password.'), em, rl, h('div', { class: 'acts' }, go), msg, h('h3', {}, 'Team'), list)); show();
  }
  function draw() {
    ['reviews', 'website', 'errors'].forEach(function (k) { $('#t' + k[0]).classList.toggle('on', tab === k); });
    $('#tt').classList.toggle('on', tab === 'team'); $('#td').classList.toggle('on', tab === 'privacy'); if (tab === 'team') { return team(); } if (tab === 'privacy') { return privacy(); }
    if (tab === 'reviews' || tab === 'website' || tab === 'errors') { $('#tp').classList.remove('on'); $('#tc').classList.remove('on'); var cb = $('#list'); cb.replaceChildren(); $('#st').textContent = ''; return LBCMS[tab](cb, $('#st')); }
    $('#tp').classList.toggle('on', tab === 'plans'); $('#tc').classList.toggle('on', tab === 'changes');
    $('#tp').textContent = 'New plans (' + data.items.length + ')'; $('#tc').textContent = 'Change requests (' + data.changes.length + ')';
    var box = $('#list'); box.replaceChildren();
    if (tab === 'plans') { $('#st').textContent = data.items.length ? 'Oldest first.' : 'Nothing waiting.'; data.items.forEach(function (o) { box.append(card(o, false, null, '', sub(o))); }); }
    else { $('#st').textContent = data.changes.length ? 'Oldest first.' : 'No open requests.'; data.changes.forEach(function (c) { box.append(card(c.orders, true, c.id, c.message, c.created_at)); }); }
  }
  if (LBAuth.email()) load();
})();
