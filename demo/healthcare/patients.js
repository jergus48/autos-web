// Healthcare demo, agent (the "Patient messages" tab on /demo/healthcare): a small dental practice's inbox of texts, emails and website chats.
// The agent works out what each patient wants (move or cancel a booking, prices and NHS questions, a new booking, a dental emergency), answers from the
// practice's own diary, price list and policies, fills a cancelled slot from the waiting list, and hands anything clinical to the dentist.
// It never gives medical advice. Runs in the visitor's browser on example messages: nothing is sent anywhere and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('p-list'); if (!host) return
  var PR = window.SWX_WHO || 'Brightwater Dental'
  var BOOKINGS = [
    { ref: 'BW4702', name: 'Tom Hayes', phone: '07700 900456', t: 'Check-up', who: 'Dr Shaw', day: 'Thursday', time: '10:00' },
    { ref: 'BW4715', name: 'Sarah Lin', phone: '07700 900789', t: 'Hygienist clean', who: 'Kate (hygienist)', day: 'Tuesday', time: '14:30' },
    { ref: 'BW4720', name: 'Mo Rahman', phone: '07700 900222', t: 'Filling', who: 'Dr Shaw', day: 'Wednesday', time: '11:15' }
  ]
  var WAITLIST = [{ name: 'Ellie Carter', wants: 'Hygienist clean', phone: '07700 900333' }, { name: 'Ravi Shah', wants: 'Check-up', phone: '07700 900444' }]
  var FREE = { 'Check-up': ['Monday 11:30', 'Wednesday 15:00', 'Friday 09:30'], 'Hygienist clean': ['Monday 10:00', 'Thursday 16:00'] }
  var PRICES = [['Check-up', '£55'], ['Hygienist clean', '£65'], ['New patient exam', '£75'], ['Emergency appointment', '£75'], ['Filling (white)', 'from £120'], ['Whitening', 'from £295']]
  var T = {
    from: 'From', via: 'Via', run: 'Run the agent', rerun: 'Run again', own: 'Your own message', ownSubj: 'Paste a patient message', idle: 'Idle', busy: 'Working', done: 'Done',
    sys: { inbox: 'Patient messages', diary: 'Practice diary', records: 'Patient records', prices: 'Price list and policies', wait: 'Waiting list', dentist: 'Dentist' },
    sRead: 'Read the message from {name} ({via})', sFound: 'Found the booking: {t}, {day} {time} with {who} ({ref})', sNoBooking: 'No booking found for this number: will ask for the name and date',
    sIntent: 'Understood: {what}', sFree: 'Checked the diary: {s1} and {s2} are free for a {t}', sMoved: 'Held both times for 30 minutes, the patient picks one', sCancel: 'Cancelled {ref} and freed {day} {time}', sFee: 'Within 24 hours: your late-cancellation policy applies ({fee})', sNoFee: 'More than 24 hours ahead: no charge',
    sWait: 'Offered the free slot to {name} on the waiting list ({wants})', sPrice: 'Answered from your price list', sNhs: 'Answered from your NHS policy: {policy}', sNew: 'New patient: offered a new patient exam and sent the booking link',
    sRed: 'Red flag in the message ({flag}): safety advice first, the dentist alerted now', sUrgent: 'Dental emergency: offered today’s emergency slot ({slot})', sDentist: 'Passed the clinical question to the dentist with a summary', sNoAdvice: 'No medical advice given: the dentist decides',
    sReply: 'Wrote the reply', sLog: 'Logged the conversation on the patient record', sAsk: 'Asked the patient what they need',
    what: { move: 'wants to move an appointment', cancel: 'wants to cancel', price: 'asks about prices and NHS', newp: 'wants to join as a new patient', urgent: 'dental pain or emergency', clinical: 'a clinical question', unclear: 'not clear' },
    outPatient: 'Reply to the patient', outWait: 'Text to the waiting list', outDentist: 'Note for the dentist', to: 'To', approve: 'Approve and send', toast: 'In the real system this would be sent now.',
    head: ['Time', 'Patient', 'Request', 'Done by the agent', 'Needs a person'], empty: 'Run the agent on a message to fill the log.', yes: 'Yes', no: 'No', kpi: ['Messages handled', 'Handled fully', 'Passed to the dentist', 'Slots refilled'],
    pasteNeed: 'Paste the text of a message first.',
    msgs: [
      { id: 'p1', fromName: 'Tom Hayes', phone: '07700 900456', via: 'Text', time: '07:41', body: 'Hi, can I move my check-up on Thursday to next week? Something came up at work. Thanks, Tom' },
      { id: 'p2', fromName: 'Sarah Lin', phone: '07700 900789', via: 'Text', time: '08:05', body: 'Sorry, I need to cancel my hygienist appointment tomorrow, I have a fever.' },
      { id: 'p3', fromName: 'Daniel Price', phone: '07700 900555', via: 'Website chat', time: '08:30', body: 'Hello, how much is a check-up and do you take NHS patients? We just moved to the area, there are 4 of us.' },
      { id: 'p4', fromName: 'Grace O’Neill', phone: '07700 900666', via: 'Text', time: '06:52', body: 'I have terrible toothache since last night, bottom left, and my face is starting to swell. Can anyone see me today?' },
      { id: 'p5', fromName: 'Mo Rahman', phone: '07700 900222', via: 'Email', time: '09:12', body: 'Is it normal for a tooth to still be sensitive to cold two weeks after a filling? Should I be worried?' }
    ]
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function first(n) { return String(n).split(/\s+/)[0] }

  var results = {}, log = [], refilled = 0, current = 0, busy = false, ownText = ''
  function analyse(msg) {
    var t = msg.body.replace(/\s+/g, ' '), r = { msg: msg }
    r.booking = BOOKINGS.filter(function (b) { return b.phone === msg.phone || new RegExp(b.name.split(' ')[1], 'i').test(msg.fromName) })[0] || null
    var red = t.match(/swell|swollen|can.?t (breathe|swallow)|difficulty (breathing|swallowing)|bleeding (that )?won.?t stop|fever|knocked out|eye.*swollen/i)
    if (/toothache|tooth ?ache|pain|broken tooth|chipped|abscess|swell|knocked out/i.test(t) && !/cancel/i.test(t)) { r.kind = 'urgent'; r.red = red && !/fever/i.test(red[0]) ? (/swell/i.test(red[0]) ? 'facial swelling' : red[0]) : null }
    else if (/cancel|can.?t make it|won.?t make it|unable to come/i.test(t)) r.kind = 'cancel'
    else if (/\bmove (my|the|it|our|this)\b|reschedule|re-?book|change (my|the) (appointment|time|date)|another (day|time)|to next week/i.test(t)) r.kind = 'move'
    else if (/normal|should i be worried|is it ok|sensitive|hurts after|side effect|medicine|antibiotic|painkiller/i.test(t)) r.kind = 'clinical'
    else if (/new patient|join|register|moved to the area/i.test(t) && !/how much|price|cost|nhs/i.test(t)) r.kind = 'newp'
    else if (/how much|price|cost|fee|nhs|private|payment plan/i.test(t)) { r.kind = 'price'; r.newp = /new patient|join|register|moved to the area|just moved/i.test(t); r.family = (t.match(/(\d|two|three|four|five) of us|family of (\d|two|three|four|five)/i) || [])[0] || null }
    else r.kind = 'unclear'
    if (r.kind === 'cancel' && r.booking) { r.within24 = /tomorrow|today|in the morning/i.test(t); r.waiter = WAITLIST.filter(function (w) { return w.wants === r.booking.t })[0] || null; r.sick = /fever|unwell|ill|covid|flu|sick/i.test(t) }
    if (r.kind === 'move' && r.booking) r.slots = FREE[r.booking.t] || FREE['Check-up']
    return r
  }
  function stepsFor(r) {
    var b = r.booking, s = [['inbox', fill(T.sRead, { name: r.msg.fromName, via: r.msg.via }), 'ok']]
    s.push(['inbox', fill(T.sIntent, { what: T.what[r.kind] }), r.kind === 'urgent' || r.kind === 'clinical' ? 'err' : 'ok'])
    if (r.kind === 'move' || r.kind === 'cancel') s.push(['records', b ? fill(T.sFound, b) : T.sNoBooking, b ? 'ok' : 'err'])
    if (r.kind === 'move' && b) { s.push(['diary', fill(T.sFree, { s1: r.slots[0], s2: r.slots[1], t: b.t.toLowerCase() }), 'ok']); s.push(['diary', T.sMoved, 'ok']) }
    if (r.kind === 'cancel' && b) {
      s.push(['diary', fill(T.sCancel, b), 'ok'])
      s.push(['prices', r.within24 && !r.sick ? fill(T.sFee, { fee: '£25' }) : r.within24 && r.sick ? 'Within 24 hours, but the patient is unwell: fee waived as your policy allows' : T.sNoFee, 'ok'])
      if (r.waiter) s.push(['wait', fill(T.sWait, r.waiter), 'ok'])
    }
    if (r.kind === 'price') { s.push(['prices', T.sPrice, 'ok']); s.push(['prices', fill(T.sNhs, { policy: 'private only, NHS list full' }), 'ok']); if (r.newp) s.push(['diary', T.sNew, 'ok']) }
    if (r.kind === 'newp') s.push(['diary', T.sNew, 'ok'])
    if (r.kind === 'urgent') { if (r.red) s.push(['dentist', fill(T.sRed, { flag: r.red }), 'err']); s.push(['diary', fill(T.sUrgent, { slot: 'today 12:30' }), 'ok']); s.push(['dentist', T.sNoAdvice, 'ok']) }
    if (r.kind === 'clinical') { s.push(['dentist', T.sDentist, 'err']); s.push(['dentist', T.sNoAdvice, 'ok']) }
    s.push(['inbox', r.kind === 'unclear' ? T.sAsk : T.sReply, 'ok']); s.push(['records', T.sLog, 'ok'])
    return s
  }
  function replyFor(r) {
    var n = first(r.msg.fromName), b = r.booking, sign = '\n\n' + PR
    if (r.kind === 'move') return b ? 'Hi ' + n + ', no problem. Your ' + b.t.toLowerCase() + ' on ' + b.day + ' at ' + b.time + ' can move to:\n1) ' + r.slots[0] + '\n2) ' + r.slots[1] + '\nReply 1 or 2 and we will confirm. We are holding both for 30 minutes.' + sign
      : 'Hi ' + n + ', happy to help. We could not find a booking for this number: could you send the name and the date of the appointment?' + sign
    if (r.kind === 'cancel') return b ? 'Hi ' + n + ', thanks for letting us know' + (r.sick ? ', and get well soon' : '') + '. Your ' + b.t.toLowerCase() + ' on ' + b.day + ' at ' + b.time + ' is cancelled' + (r.within24 && !r.sick ? '. As it is within 24 hours our late-cancellation fee of £25 applies' : ', no charge') + '. When would you like to rebook? Reply with a day that suits you.' + sign
      : 'Hi ' + n + ', could you send the name and date of the appointment so we can cancel it?' + sign
    if (r.kind === 'price') return 'Hi ' + n + ', welcome to the area! Our prices:\n' + PRICES.slice(0, 4).map(function (p) { return '- ' + p[0] + ': ' + p[1] }).join('\n') + '\n\nWe are a private practice: our NHS list is full at the moment. Many families use our monthly plan from £15 per person, which covers 2 check-ups and 2 hygienist cleans a year.' + (r.newp ? '\n\nYou can book a new patient exam for each of you here: brightwater.example/book' + (r.family ? ' (we can book you all back to back)' : '') : '') + sign
    if (r.kind === 'newp') return 'Hi ' + n + ', we would be glad to see you. The first visit is a new patient exam (45 min, £75). You can choose a time here: brightwater.example/book' + sign
    if (r.kind === 'urgent') return 'Hi ' + n + ', sorry you are in pain.' + (r.red ? ' Because of the swelling: if it spreads to your eye or neck, or you have difficulty breathing or swallowing, call 999 or go to A&E now.' : '') + '\n\nWe have an emergency appointment today at 12:30 with Dr Shaw. Reply YES and it is yours. If you need help before then, call NHS 111.' + sign
    if (r.kind === 'clinical') return 'Hi ' + n + ', thanks for your message. I have passed your question to Dr Shaw, who will reply today. If the pain gets worse or you notice swelling, call us on 0117 000 0000 or NHS 111 out of hours.' + sign
    return 'Hi, thanks for your message. How can we help: a new appointment, changing one, or something else?' + sign
  }
  function waitText(r) { return 'Hi ' + first(r.waiter.name) + ', a ' + r.waiter.wants.toLowerCase() + ' has come free at ' + PR + ' on ' + r.booking.day + ' at ' + r.booking.time + '. Reply YES in the next 2 hours to take it.' }
  function dentistText(r) {
    if (r.kind === 'urgent') return 'Emergency: ' + r.msg.fromName + ' (' + r.msg.phone + '), "' + r.msg.body.slice(0, 120) + '". ' + (r.red ? 'Mentions ' + r.red + ': red-flag advice sent. ' : '') + 'Offered today 12:30. Please call if you want to see them sooner.'
    return 'Question from ' + r.msg.fromName + ' (' + r.msg.phone + ', ' + (r.booking ? r.booking.t + ' ' + r.booking.day : 'no booking') + '): "' + r.msg.body + '". The agent did not answer it. Please reply or call today.'
  }

  // ---- screen ----
  var list = $('#p-list'), reader = $('#p-reader'), runBtn = $('#p-run'), stepsEl = $('#p-steps'), agentPill = $('#p-agent-pill'), resultBody = $('#p-result-body'), resultPill = $('#p-result-pill'), toast = $('#toast'), sysEls = {}
  document.querySelectorAll('[data-psys]').forEach(function (nd) { nd.textContent = T.sys[nd.getAttribute('data-psys')]; sysEls[nd.getAttribute('data-psys')] = nd })
  function showToast(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove('show') }, 3000) }
  function setPill(p, st) { p.className = 'pill' + (st === 'busy' ? ' working' : st === 'done' ? ' done' : ''); p.lastChild.textContent = T[st] }
  function lightSys(k) { Object.keys(sysEls).forEach(function (x) { sysEls[x].classList.remove('on') }); if (k && sysEls[k]) sysEls[k].classList.add('on', 'used') }
  function resetSys() { Object.keys(sysEls).forEach(function (x) { sysEls[x].classList.remove('on', 'used') }) }
  function addStep(text, st) { var li = el('li', 'step ' + st); li.appendChild(el('span', 'ic')); li.appendChild(el('span', 'tx', text)); stepsEl.appendChild(li); return li }
  function btn(label, cls, fn) { var b = el('button', 'btn ' + cls, label); b.type = 'button'; b.addEventListener('click', fn); return b }
  function card(title, to, body, actions) {
    var c = el('div', 'reply'), h = el('div', 'reply-head'); h.appendChild(el('span', null, title))
    if (to) { var tt = el('span'); tt.appendChild(el('b', null, T.to + ': ')); tt.appendChild(document.createTextNode(to)); h.appendChild(tt) }
    c.appendChild(h); var ta = el('textarea'); ta.readOnly = true; ta.value = body; c.appendChild(ta)
    if (actions) { var a = el('div', 'reply-actions'); actions.forEach(function (x) { a.appendChild(x) }); c.appendChild(a) }
    return c
  }
  function renderList() {
    list.textContent = ''
    T.msgs.concat([{ id: 'own', fromName: T.own, via: T.ownSubj, time: '✎' }]).forEach(function (m, i) {
      var li = el('li'), b = el('button', 'mail-item' + (results[m.id] ? ' processed' : ''))
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === current))
      var from = el('span', 'mail-from', m.fromName); from.appendChild(el('span', 'done-dot')); b.appendChild(from)
      b.appendChild(el('span', 'mail-time', m.time)); b.appendChild(el('span', 'mail-subj', m.via))
      b.addEventListener('click', function () { if (!busy) { current = i; renderList(); renderReader() } })
      li.appendChild(b); list.appendChild(li)
    })
  }
  function renderReader() {
    reader.textContent = ''
    if (current < T.msgs.length) {
      var m = T.msgs[current], meta = el('div', 'reader-meta')
      meta.appendChild(el('b', null, T.from + ': ')); meta.appendChild(document.createTextNode(m.fromName + ' (' + m.phone + ')')); meta.appendChild(el('br'))
      meta.appendChild(el('b', null, T.via + ': ')); meta.appendChild(document.createTextNode(m.via))
      reader.appendChild(meta); reader.appendChild(el('p', 'reader-body', m.body)); runBtn.textContent = results[m.id] ? T.rerun : T.run
    } else {
      var box = el('div', 'own'), ta = el('textarea')
      ta.maxLength = 2000; ta.placeholder = reader.getAttribute('data-placeholder'); ta.value = ownText; ta.addEventListener('input', function () { ownText = ta.value })
      box.appendChild(ta); box.appendChild(el('p', 'hint', reader.getAttribute('data-privacy'))); reader.appendChild(box); runBtn.textContent = T.run
    }
  }
  function renderLog() {
    var h = $('#p-log-head'); if (!h.children.length) T.head.forEach(function (x) { h.appendChild(el('th', null, x)) })
    var body = $('#p-log-body'); body.textContent = ''
    if (!log.length) { var tr0 = el('tr', 'empty-row'), td0 = el('td', null, T.empty); td0.colSpan = 5; tr0.appendChild(td0); body.appendChild(tr0) }
    log.forEach(function (x) {
      var tr = el('tr'); tr.appendChild(el('td', 'no', x.time)); tr.appendChild(el('td', null, x.name)); tr.appendChild(el('td', null, x.req)); tr.appendChild(el('td', null, x.did))
      var td = el('td'); td.appendChild(el('span', 'status ' + (x.person ? 'waiting' : 'ready'), x.person ? T.yes + ', ' + x.person : T.no)); tr.appendChild(td); body.appendChild(tr)
    })
    var k = $('#p-kpi'); if (k) { k.textContent = ''; [log.length, log.filter(function (x) { return !x.person }).length, log.filter(function (x) { return x.person }).length, refilled].forEach(function (v, i) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, String(v))); d.appendChild(el('span', null, T.kpi[i])); k.appendChild(d) }) }
    var pb = $('#p-prices'); if (pb && !pb.children.length) PRICES.forEach(function (p) { var tr = el('tr'); tr.appendChild(el('td', null, p[0])); tr.appendChild(el('td', 'num', p[1])); pb.appendChild(tr) })
  }
  function showResult(r) {
    resultBody.textContent = ''
    if (r.kind === 'urgent' && r.red) { var al = el('div', 'missing'); al.appendChild(el('b', null, 'Red flag: safety advice sent first')); al.appendChild(el('p', null, 'The message mentions ' + r.red + '. The reply tells the patient when to call 999 or go to A&E, and the dentist is alerted now. The agent does not diagnose.')); resultBody.appendChild(al) }
    resultBody.appendChild(card(T.outPatient, r.msg.fromName + ' (' + r.msg.via + ')', replyFor(r), [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })]))
    if (r.kind === 'cancel' && r.waiter) resultBody.appendChild(card(T.outWait, r.waiter.name + ' (' + r.waiter.phone + ')', waitText(r), null))
    if (r.kind === 'urgent' || r.kind === 'clinical') resultBody.appendChild(card(T.outDentist, 'Dr Shaw', dentistText(r), null))
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 8) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Patient', phone: 'unknown number', via: 'Text', time: 'now', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    var r = analyse(msg), again = !!results[msg.id]; results[msg.id] = r
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) { chain = chain.then(function () { lightSys(st[0]); var li = addStep(st[1], 'work'); return wait(400 + Math.random() * 240).then(function () { li.className = 'step ' + st[2] }) }) })
    chain.then(function () {
      lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false
      log = log.filter(function (x) { return x.id !== msg.id })
      var did = { move: 'Offered 2 new times', cancel: 'Cancelled' + (r.waiter ? ', offered slot to waiting list' : ''), price: 'Sent prices and booking link', newp: 'Sent booking link', urgent: 'Offered emergency slot' + (r.red ? ', safety advice' : ''), clinical: 'Passed to the dentist', unclear: 'Asked what they need' }[r.kind]
      log.push({ id: msg.id, time: msg.time, name: msg.fromName, req: T.what[r.kind], did: did, person: r.kind === 'urgent' ? 'dentist alerted' : r.kind === 'clinical' ? 'dentist to reply' : '' })
      if (r.kind === 'cancel' && r.waiter && !again) refilled++
      renderLog(); renderList(); renderReader()
    })
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderLog()
})()
