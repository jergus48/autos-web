// Healthcare demo, automation (the "Online booking" tab on /demo/healthcare): what a patient sees on a small dental practice's or optician's website.
// They choose a treatment, see the real free times from the clinicians' diaries (opening hours, treatment length, a buffer, emergency slots kept free),
// enter their details and book. The automation then puts it in the practice diary, sends the confirmation, schedules the reminders and, after the visit,
// the recall. Runs in the visitor's browser on an example diary: nothing is stored or sent, and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('bk-widget'); if (!host) return
  var TODAY = new Date()
  var PRACTICES = {
    dental: {
      name: window.SWX_WHO || 'Brightwater Dental', short: 'dentist', staff: [{ id: 'dr', name: 'Dr Amelia Shaw', role: 'Dentist' }, { id: 'hy', name: 'Kate Moss', role: 'Hygienist' }],
      treat: [
        { id: 'check', name: 'Check-up', mins: 30, price: 55, who: 'dr', note: 'Examination and any X-rays needed' },
        { id: 'hyg', name: 'Hygienist clean', mins: 30, price: 65, who: 'hy', note: 'Scale and polish, advice on gums' },
        { id: 'new', name: 'New patient exam', mins: 45, price: 75, who: 'dr', note: 'First visit, full examination and treatment plan' },
        { id: 'white', name: 'Whitening consultation', mins: 20, price: 0, who: 'dr', note: 'Free, to see if whitening suits you' },
        { id: 'emerg', name: 'Emergency appointment', mins: 20, price: 75, who: 'dr', note: 'Pain, swelling or a broken tooth, same or next day' }
      ],
      recall: 'check-up in 6 months', form: 'medical history form'
    },
    optician: {
      name: 'Clearview Opticians', short: 'optician', staff: [{ id: 'op', name: 'James Patel', role: 'Optometrist' }, { id: 'dis', name: 'Lucy Grant', role: 'Dispensing optician' }],
      treat: [
        { id: 'eye', name: 'Eye test', mins: 30, price: 25, who: 'op', note: 'Full sight test and eye health check' },
        { id: 'cl', name: 'Contact lens check', mins: 20, price: 35, who: 'op', note: 'Fit, comfort and eye health with lenses' },
        { id: 'fit', name: 'Glasses fitting', mins: 20, price: 0, who: 'dis', note: 'Free, adjust and collect new glasses' },
        { id: 'kid', name: 'Child eye test (under 16)', mins: 30, price: 0, who: 'op', note: 'Free on the NHS for under-16s' },
        { id: 'emerg', name: 'Urgent eye problem', mins: 20, price: 0, who: 'op', note: 'Red or painful eye, flashes or floaters, same day' }
      ],
      recall: 'eye test in 2 years', form: 'health questionnaire'
    }
  }
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  var HOURS = { start: 9 * 60, end: 17 * 60, lunch: [13 * 60, 14 * 60] }
  // example bookings already in the diary: day, start (min), length, clinician
  var TAKEN = [[0, 540, 60, 'dr'], [0, 630, 30, 'hy'], [0, 900, 90, 'dr'], [1, 540, 120, 'dr'], [1, 600, 60, 'hy'], [1, 840, 30, 'dr'], [2, 570, 60, 'dr'], [2, 720, 60, 'hy'], [2, 900, 60, 'dr'],
    [3, 540, 30, 'dr'], [3, 600, 90, 'hy'], [3, 840, 120, 'dr'], [4, 540, 60, 'dr'], [4, 660, 60, 'hy'], [4, 900, 60, 'dr'],
    [0, 570, 60, 'op'], [1, 600, 30, 'op'], [1, 840, 60, 'dis'], [2, 540, 90, 'op'], [3, 690, 30, 'op'], [4, 600, 60, 'op'], [4, 840, 30, 'dis']]
  var BUFFER = 10, KEEP_EMERG = [12 * 60 + 30, 16 * 60 + 30]          // minutes between patients; times kept free each day for emergencies

  var T = {
    choose: '1. What do you need?', pickTime: '2. Choose a time', details: '3. Your details', book: 'Book appointment', back: 'Back', free: 'Free', price: '£{p}', priceFree: 'Free', mins: '{m} min',
    with: 'with {who}', noSlots: 'No free time on this day. Try another day.', name: 'Full name', phone: 'Mobile number', email: 'Email', newPat: 'I am a new patient', remind: 'Text me a reminder',
    need: 'Please fill in your name and a mobile number or email.', idle: 'Waiting for a booking', busy: 'Working', done: 'Done', bookedTitle: 'Booked', summary: '{t} with {who}, {day} at {time}',
    sCheck: 'Checked the slot is still free in {who}’s diary', sDiary: 'Added to the practice diary: {t}, {day} {time} ({m} min + {b} min buffer)', sPatient: 'Created the patient record for {name}', sFound: 'Found the patient record for {name}',
    sConfirm: 'Sent the confirmation by {ch}', sForm: 'Sent the {form} to fill in before the visit', sR48: 'Scheduled a reminder 2 days before', sR2: 'Scheduled a reminder 2 hours before, with a link to cancel or move',
    sRecall: 'After the visit: recall for a {recall} added', sEmerg: 'Emergency booking: alerted {who} by text', sNoReminder: 'No reminders: the patient opted out',
    outConfirm: 'Confirmation to the patient', outR48: 'Reminder, 2 days before', outR2: 'Reminder, 2 hours before', outStaff: 'Text to the clinician',
    confirm: 'Hi {first}, your {t} at {pr} is booked for {day} at {time} with {who}.{feeLine}{formLine}\nNeed to change it? Reply MOVE or CANCEL, or use the link: {dom}/b/{ref}',
    priceLine: ' The fee is £{p}.', formLine: '\nPlease fill in your {form} before you come: {dom}/f/{ref}',
    r48: 'Reminder: {t} at {pr} on {day} at {time}. Reply C to confirm, or MOVE to change it.', r2: 'See you at {time} today at {pr}. Running late or can’t make it? Reply here.',
    staff: 'Emergency booked: {first}, {day} {time}. Reason given: {reason}',
    dhead: 'Practice diary this week', legend: ['Booked', 'Free', 'Kept for emergencies', 'Just booked'], rhead: ['When', 'Message', 'To', 'Status'], rEmpty: 'Book an appointment to see the reminders the automation schedules.',
    sched: 'Scheduled', sentNow: 'Sent', toast: 'In the real system the patient would get this now.', reasonPh: 'What is the problem? (optional)', switchTo: 'Practice type', dental: 'Dental practice', optician: 'Opticians'
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function hm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') }
  function dayDate(d) { var x = new Date(TODAY.getTime()), dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow + 7 + d); return x }
  function dayName(d) { return dayDate(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) }

  var kind = 'dental', state = { treat: null, day: 0, slot: null }, mine = [], busy = false, seq = 0
  function P() { return PRACTICES[kind] }
  function staffOf(id) { return P().staff.filter(function (s) { return s.id === id })[0] }
  function busyBlocks(d, who) {
    var b = TAKEN.filter(function (t) { return t[0] === d && t[3] === who }).map(function (t) { return [t[1], t[1] + t[2]] })
    mine.forEach(function (m) { if (m.day === d && m.who === who && m.kind === kind) b.push([m.start, m.start + m.mins]) })
    b.push(HOURS.lunch); return b
  }
  function freeSlots(d, t) {
    var out = [], blocks = busyBlocks(d, t.who)
    for (var s = HOURS.start; s + t.mins <= HOURS.end; s += 15) {
      var e = s + t.mins
      var clash = blocks.some(function (b) { return s < b[1] + BUFFER && e + BUFFER > b[0] })
      var emergKept = t.id !== 'emerg' && KEEP_EMERG.some(function (k) { return s < k + 20 && e > k })
      if (t.id === 'emerg' && !KEEP_EMERG.some(function (k) { return k === s })) continue
      if (!clash && !emergKept) out.push(s)
    }
    return out
  }

  // ---- the patient's booking widget ----
  function render() {
    host.textContent = ''
    var sw = el('div', 'bk-switch'); sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', T.switchTo)
    ;['dental', 'optician'].forEach(function (k) { var b = el('button', 'chip' + (kind === k ? ' on' : ''), T[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(kind === k)); b.addEventListener('click', function () { if (busy) return; kind = k; state = { treat: null, day: 0, slot: null }; render(); renderDiary() }); sw.appendChild(b) })
    host.appendChild(sw)
    var head = el('div', 'bk-head'); head.appendChild(el('b', null, P().name)); head.appendChild(el('span', null, 'Book online')); host.appendChild(head)
    if (!state.treat) {
      host.appendChild(el('p', 'bk-step', T.choose))
      var list = el('div', 'bk-treats')
      P().treat.forEach(function (t) {
        var b = el('button', 'bk-treat'); b.type = 'button'
        var top = el('span', 'bk-t1'); top.appendChild(el('b', null, t.name)); top.appendChild(el('span', null, t.price ? fill(T.price, { p: t.price }) : T.priceFree)); b.appendChild(top)
        b.appendChild(el('span', 'bk-t2', t.note + ' · ' + fill(T.mins, { m: t.mins })))
        b.addEventListener('click', function () { state.treat = t; state.slot = null; render() })
        list.appendChild(b)
      })
      host.appendChild(list); return
    }
    var t = state.treat
    var crumb = el('div', 'bk-crumb'); var bb = el('button', 'bk-back', '← ' + T.back); bb.type = 'button'; bb.addEventListener('click', function () { state.treat = null; render() }); crumb.appendChild(bb)
    crumb.appendChild(el('span', null, t.name + ' · ' + fill(T.with, { who: staffOf(t.who).name }))); host.appendChild(crumb)
    host.appendChild(el('p', 'bk-step', T.pickTime))
    var days = el('div', 'bk-days')
    DAYS.forEach(function (d, i) {
      var n = freeSlots(i, t).length, b = el('button', 'bk-day' + (state.day === i ? ' on' : ''))
      b.type = 'button'; b.appendChild(el('b', null, d)); b.appendChild(el('span', null, dayDate(i).getDate() + '')); b.appendChild(el('em', null, n + ' free'))
      b.addEventListener('click', function () { state.day = i; state.slot = null; render() }); days.appendChild(b)
    })
    host.appendChild(days)
    var slots = el('div', 'bk-slots'), fs = freeSlots(state.day, t)
    if (!fs.length) slots.appendChild(el('p', 'hint', T.noSlots))
    fs.forEach(function (s) { var b = el('button', 'cal-cell ' + (state.slot === s ? 'mine' : 'prop'), hm(s)); b.type = 'button'; b.style.animation = 'none'; b.addEventListener('click', function () { state.slot = s; render() }); slots.appendChild(b) })
    host.appendChild(slots)
    if (state.slot == null) return
    host.appendChild(el('p', 'bk-step', T.details))
    var f = el('form', 'bk-form'); f.autocomplete = 'off'
    var inp = function (ph, type, val) { var i = el('input'); i.type = type; i.placeholder = ph; i.value = val || ''; i.setAttribute('aria-label', ph); f.appendChild(i); return i }
    var nm = inp(T.name, 'text', 'Olivia Bennett'), ph = inp(T.phone, 'tel', '07700 900123'), em = inp(T.email, 'email', 'olivia@example.com')
    var reason = t.id === 'emerg' ? inp(T.reasonPh, 'text', kind === 'dental' ? 'Broken tooth, painful when chewing' : 'Red sore eye since yesterday') : null
    var row = el('div', 'bk-checks')
    var cb = function (label, on) { var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = on; l.appendChild(c); l.appendChild(document.createTextNode(' ' + label)); row.appendChild(l); return c }
    var np = cb(T.newPat, t.id === 'new'), rm = cb(T.remind, true); f.appendChild(row)
    var sb = el('button', 'btn btn-primary', T.book); sb.type = 'submit'; f.appendChild(sb)
    f.addEventListener('submit', function (e) { e.preventDefault(); if (!nm.value.trim() || (!ph.value.trim() && !em.value.trim())) { showToast(T.need); return } doBook({ name: nm.value.trim(), phone: ph.value.trim(), email: em.value.trim(), newPat: np.checked, remind: rm.checked, reason: reason ? reason.value.trim() : '' }) })
    host.appendChild(f)
  }

  // ---- the automation ----
  var stepsEl = $('#bk-steps'), pill = $('#bk-pill'), pill2 = $('#bk-result-pill'), result = $('#bk-result'), toast = $('#toast'), sysEls = {}
  var SYS = { site: 'Booking page', diary: 'Practice diary', records: 'Patient records', sms: 'Text and email', forms: 'Forms', recall: 'Recall list' }
  document.querySelectorAll('[data-bsys]').forEach(function (n) { n.textContent = SYS[n.getAttribute('data-bsys')]; sysEls[n.getAttribute('data-bsys')] = n })
  function showToast(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove('show') }, 3000) }
  function setPill(p, st) { p.className = 'pill' + (st === 'busy' ? ' working' : st === 'done' ? ' done' : ''); p.lastChild.textContent = T[st] }
  function lightSys(k) { Object.keys(sysEls).forEach(function (x) { sysEls[x].classList.remove('on') }); if (k && sysEls[k]) sysEls[k].classList.add('on', 'used') }
  function addStep(text, st) { var li = el('li', 'step ' + st); li.appendChild(el('span', 'ic')); li.appendChild(el('span', 'tx', text)); stepsEl.appendChild(li); return li }
  function card(title, to, body) {
    var c = el('div', 'reply'), h = el('div', 'reply-head'); h.appendChild(el('span', null, title))
    if (to) { var tt = el('span'); tt.appendChild(el('b', null, 'To: ')); tt.appendChild(document.createTextNode(to)); h.appendChild(tt) }
    c.appendChild(h); var ta = el('textarea'); ta.readOnly = true; ta.value = body; ta.style.minHeight = '96px'; c.appendChild(ta); return c
  }
  var reminders = []
  function doBook(d) {
    if (busy) return
    var t = state.treat, who = staffOf(t.who), day = state.day, start = state.slot, ref = (kind === 'dental' ? 'BW' : 'CV') + (4810 + (++seq))
    busy = true; stepsEl.textContent = ''; result.textContent = ''; setPill(pill, 'busy'); setPill(pill2, 'idle')
    var first = d.name.split(/\s+/)[0], ch = d.phone && d.email ? 'text and email' : d.phone ? 'text' : 'email', o = { t: t.name.toLowerCase(), pr: P().name, day: dayName(day), time: hm(start), who: who.name, first: first, ref: ref, form: P().form, recall: P().recall, m: t.mins, b: BUFFER, name: d.name, ch: ch, dom: P().name.toLowerCase().replace(/[^a-z]/g, '') + '.example' }
    var steps = [['diary', fill(T.sCheck, { who: who.name }), 'ok'], ['diary', fill(T.sDiary, o), 'ok'], ['records', fill(d.newPat ? T.sPatient : T.sFound, o), 'ok'], ['sms', fill(T.sConfirm, o), 'ok']]
    if (d.newPat) steps.push(['forms', fill(T.sForm, o), 'ok'])
    if (t.id === 'emerg') steps.push(['sms', fill(T.sEmerg, o), 'err'])
    if (d.remind) { steps.push(['sms', T.sR48, 'ok']); steps.push(['sms', T.sR2, 'ok']) } else steps.push(['sms', T.sNoReminder, 'ok'])
    if (t.id === 'check' || t.id === 'eye' || t.id === 'hyg') steps.push(['recall', fill(T.sRecall, o), 'ok'])
    mine.push({ day: day, start: start, mins: t.mins, who: t.who, kind: kind, name: first }); renderDiary(day, start)
    var chain = Promise.resolve()
    steps.forEach(function (s) { chain = chain.then(function () { lightSys(s[0]); var li = addStep(s[1], 'work'); return wait(380 + Math.random() * 220).then(function () { li.className = 'step ' + s[2] }) }) })
    chain.then(function () {
      lightSys(null); setPill(pill, 'done'); setPill(pill2, 'done'); busy = false
      var sm = el('div', 'prog'); var h = el('div', 'prog-h'); h.appendChild(el('b', null, T.bookedTitle + ' · ' + ref)); h.appendChild(el('span', null, t.price ? '£' + t.price : T.priceFree)); sm.appendChild(h)
      sm.appendChild(el('p', 'prog-s', fill(T.summary, { t: t.name, who: who.name, day: dayName(day), time: hm(start) }))); result.appendChild(sm)
      if (t.id === 'emerg') result.appendChild(card(T.outStaff, who.name, fill(T.staff, { first: first, day: DAYS[day], time: hm(start), reason: d.reason || 'not given' })))
      result.appendChild(card(T.outConfirm, d.phone || d.email, fill(T.confirm, o).replace('{feeLine}', t.price ? fill(T.priceLine, { p: t.price }) : '').replace('{formLine}', d.newPat ? fill(T.formLine, o) : '')))
      if (d.remind) { result.appendChild(card(T.outR48, d.phone || d.email, fill(T.r48, o))); result.appendChild(card(T.outR2, d.phone || d.email, fill(T.r2, o))) }
      reminders = reminders.concat([{ when: 'Now', what: 'Confirmation, ' + t.name, to: d.name, st: T.sentNow }])
      if (d.newPat) reminders.push({ when: 'Now', what: 'New patient form', to: d.name, st: T.sentNow })
      if (d.remind) { reminders.push({ when: (day >= 2 ? DAYS[day - 2] : day === 0 ? 'Sat' : 'Sun') + ' ' + hm(start), what: 'Reminder, 2 days before', to: d.name, st: T.sched }); reminders.push({ when: DAYS[day] + ' ' + hm(start - 120), what: 'Reminder, 2 hours before', to: d.name, st: T.sched }) }
      if (t.id === 'check' || t.id === 'eye' || t.id === 'hyg') reminders.push({ when: t.id === 'eye' ? 'In 2 years' : 'In 6 months', what: 'Recall: book your ' + P().recall.replace(/ in .*/, ''), to: d.name, st: T.sched })
      renderReminders(); state = { treat: null, day: day, slot: null }; render()
    })
  }

  // ---- the practice side ----
  function renderDiary(hlDay, hlStart) {
    var c = $('#bk-diary'); if (!c) return; c.textContent = ''
    var staff = P().staff, tb = el('table', 'cal'), head = el('tr'); head.appendChild(el('th', 'time', ''))
    DAYS.forEach(function (d) { staff.forEach(function (s) { head.appendChild(el('th', null, d + ' · ' + s.name.split(' ')[0].replace('Dr', 'Dr Shaw'))) }) })
    var thead = el('thead'); thead.appendChild(head); tb.appendChild(thead)
    var body = el('tbody')
    for (var m = HOURS.start; m < HOURS.end; m += 30) {
      var tr = el('tr'); tr.appendChild(el('th', 'time', hm(m)))
      DAYS.forEach(function (d, di) {
        staff.forEach(function (s) {
          var td = el('td'), lunch = m >= HOURS.lunch[0] && m < HOURS.lunch[1]
          var taken = busyBlocks(di, s.id).some(function (b) { return !(b[0] === HOURS.lunch[0] && b[1] === HOURS.lunch[1]) && m < b[1] && m + 30 > b[0] })
          var just = mine.some(function (x) { return x.kind === kind && x.day === di && x.who === s.id && m < x.start + x.mins && m + 30 > x.start })
          var emerg = s.role.match(/Dentist|Optometrist/) && KEEP_EMERG.some(function (k) { return m <= k && k < m + 30 })
          var cls = just ? 'mine' : lunch ? 'busy' : taken ? 'busy' : emerg ? 'prop' : 'free'
          var b = el('span', 'cal-cell ' + cls, just ? 'New' : lunch ? 'Lunch' : taken ? '' : emerg ? 'Emerg.' : '')
          b.style.cssText = 'display:block;padding:5px 2px;min-height:26px;animation:none;cursor:default'
          if (just && di === hlDay) b.style.boxShadow = '0 0 0 3px var(--accent-soft)'
          td.appendChild(b); tr.appendChild(td)
        })
      })
      body.appendChild(tr)
    }
    tb.appendChild(body); tb.style.minWidth = (staff.length * 5 * 70 + 60) + 'px'; c.appendChild(tb)
  }
  function renderReminders() {
    var h = $('#bk-rem-head'); if (!h.children.length) T.rhead.forEach(function (x) { h.appendChild(el('th', null, x)) })
    var b = $('#bk-rem-body'); b.textContent = ''
    if (!reminders.length) { var tr0 = el('tr', 'empty-row'), td0 = el('td', null, T.rEmpty); td0.colSpan = 4; tr0.appendChild(td0); b.appendChild(tr0); return }
    reminders.forEach(function (r) { var tr = el('tr'); tr.appendChild(el('td', null, r.when)); tr.appendChild(el('td', null, r.what)); tr.appendChild(el('td', null, r.to)); var td = el('td'); td.appendChild(el('span', 'status ' + (r.st === T.sentNow ? 'ready' : 'review'), r.st)); tr.appendChild(td); b.appendChild(tr) })
  }
  setPill(pill, 'idle'); setPill(pill2, 'idle'); render(); renderDiary(); renderReminders()
})()
