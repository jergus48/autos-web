// Property demo, agent 1 (the "Enquiries to viewings" tab on /demo/property): a tenant enquiry from email or a property portal is matched to a listing,
// checked against the letting rules (availability, affordability, occupants, pets, move-in date), answered, and turned into a viewing slot in the calendar
// and a row in the applicants sheet. Runs in the visitor's browser on example enquiries and example listings: nothing is sent anywhere and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('mail-list'); if (!host || !document.getElementById('listings-body')) return
  var COMPANY = window.SWX_WHO || 'Harbour Lettings'
  var TODAY = new Date()

  // Example listings. avail: days from today until the property is free.
  var LISTINGS = [
    { id: 'HL-204', name: '2-bed flat, Clifton', kw: /clifton|hl-?204|2.?bed(room)? flat/i, rent: 1450, beds: 2, max: 3, pets: false, avail: 12, status: 'available' },
    { id: 'HL-311', name: '3-bed house, Bishopston', kw: /bishopston|hl-?311|3.?bed(room)? house/i, rent: 1950, beds: 3, max: 5, pets: true, avail: 26, status: 'available' },
    { id: 'HL-118', name: '1-bed flat, Harbourside', kw: /harbourside|hl-?118|1.?bed(room)? flat/i, rent: 1150, beds: 1, max: 2, pets: false, avail: 5, status: 'let' }
  ]
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], SLOTS = ['10:00', '12:30', '15:00', '17:30']
  var BUSY = { '0-1': 1, '1-0': 1, '1-3': 1, '2-2': 1, '3-0': 1, '3-1': 1, '4-2': 1, '5-0': 1, '5-1': 1 }

  var T = {
    from: 'From', subject: 'Subject', run: 'Run the agent', rerun: 'Run again', own: 'Your own enquiry', ownSubj: 'Paste a tenant enquiry', idle: 'Idle', busy: 'Working', done: 'Done',
    sys: { mail: 'Mailbox', listings: 'Listings', rules: 'Letting rules', calendar: 'Viewing calendar', sheet: 'Applicants.xlsx' },
    sRead: 'Read the enquiry from {name}', sMatch: 'Matched the listing: {id}, {name}', sNoMatch: 'Could not tell which property this is about', sLet: '{id} is let agreed: looked for similar homes', sAlt: 'Found a similar home: {id}, {name}',
    sFacts: 'Found: {list}', sMissing: 'Missing: {list}', sAfford: 'Affordability: {income} a year against {need} needed ({m} × rent)', sAffordOk: 'passes', sAffordNo: 'short, a guarantor would be needed',
    sOcc: '{n} {pp} for a {beds}-bed home, licence limit {max}', sSwitch: 'Does not fit {id} ({why}): offered {alt} instead', sNoFit: 'No home fits ({why}): passed to you', sPets: 'Pets: the landlord does not accept pets here', sPetsOk: 'Pets: the landlord considers pets here', sDate: 'Move-in {date}: the home is free from {free}',
    sCal: 'Checked the viewing calendar: {s1} and {s2} are free', sCalNone: 'No free viewing slot this week', sReply: 'Wrote the reply', sSheet: 'Added the applicant to Applicants.xlsx', sAsk: 'Wrote questions to the applicant',
    facts: { people: '{n} {pp}', income: 'income {v}', move: 'move-in {d}', pets: 'a pet', guarantor: 'a guarantor', student: 'student', job: 'in work' },
    miss: { people: 'how many people', income: 'income', move: 'move-in date' },
    rTitle: 'Applicant check', rProperty: 'Property', rRent: 'Rent', rMove: 'Move-in', rPeople: 'People', rAfford: 'Affordability', rPets: 'Pets', rNext: 'Next step', reply: 'Reply to the applicant', to: 'To', subj: 'Subject',
    approve: 'Approve and send', toast: 'In the real system this would be sent now.', bookedToast: 'Viewing booked: {slot}. In the real system the applicant gets a confirmation and the calendar is updated.',
    ok: 'OK', short: 'Short by {v} a year', guar: 'OK with a guarantor', unknown: 'Not stated', petNo: 'Not accepted here', petYes: 'Considered by the landlord', none: 'None',
    status: { viewing: 'Viewing offered', booked: 'Viewing booked', questions: 'Waiting for answers', alt: 'Offered another home', refer: 'Check with you' },
    next: { viewing: 'Applicant picks a slot', booked: 'Viewing {slot}', questions: 'Waiting for the applicant', alt: 'Waiting for the applicant', refer: 'You decide' },
    head: ['#', 'Applicant', 'Property', 'Move-in', 'Affordability', 'Status', 'Next step'], empty: 'No applicants yet. Run the agent on an enquiry.',
    lhead: ['Ref', 'Property', 'Rent', 'Free from', 'Pets', 'Status'], lAvail: 'Available', lLet: 'Let agreed', yes: 'Considered', no: 'No',
    calBusy: 'Booked', calFree: 'Free', calProp: 'Proposed', calMine: '{who}', pasteNeed: 'Paste the text of an enquiry first.', pcm: 'pcm',
    hi: 'Hi {n},', sign: '\n\nKind regards,\n{co}',
    bodyViewing: 'Thanks for your interest in the {name} ({id}, {rent} pcm). It is free from {free}{dateNote}.\n\n{afford}{pets}You are welcome to view it. These times are free:\n{slots}\n\nJust reply with the one that suits you. If neither works, tell me a day and time and I will find one.',
    bodyAlt: 'Thanks for your interest in the {old}. I am sorry, it is now let agreed.\n\nA similar home is available: the {name} ({id}, {rent} pcm), free from {free}{petsAlt}. If you would like to see it, these times are free:\n{slots}\n\nJust reply with the one that suits you.',
    bodyAsk: 'Thanks for your interest in the {name} ({id}, {rent} pcm). So I can book a viewing, could you tell me:\n{qs}\n\nAs soon as I have these I will send you viewing times.',
    bodyNoMatch: 'Thanks for getting in touch. Which of our homes are you interested in? You can reply with the address or the reference (for example HL-204). Our current homes are:\n{list}',
    bodyPetsNo: 'The landlord of this flat does not accept pets, I am sorry. The {alt} ({altId}, {altRent} pcm) does consider pets, if that could suit you.\n\n',
    afShort: 'One thing to know: for this rent we look for a household income of about {need} a year. If yours is lower, a UK guarantor earning about {gneed} a year usually works.\n\n',
    dateEarly: ', a little after the date you asked for', occOver: 'This home is licensed for up to {max} people, so for {n} people the {alt} ({altId}) may suit better.\n\n',
    q: { people: '- how many people would live there', income: '- your total household income before tax (roughly is fine)', move: '- when you would like to move in' },
    msgs: [
      { id: 'e1', fromName: 'Sophie Turner', email: 'sophie.t@example.com', subj: 'Viewing request: 2-bed flat, Clifton', time: '08:14',
        body: 'Hello, I saw the 2-bed flat in Clifton on Rightmove. It would be me and my partner, we both work full time and earn about £62,000 a year together. We are looking to move in around the middle of next month. No pets. Could we arrange a viewing, ideally an evening? Thanks, Sophie' },
      { id: 'e2', fromName: 'Liam O’Connor', email: 'liam.oc@example.com', subj: 'Is the Harbourside flat still available?', time: '09:02',
        body: 'Hi, is the 1 bed flat at Harbourside still available? I would like to move in as soon as possible. I am a software developer, salary £48,000. Cheers, Liam' },
      { id: 'e3', fromName: 'Amira Khan', email: 'amira.khan@example.com', subj: 'Clifton flat enquiry', time: '10:27',
        body: 'Hi there, we are interested in the Clifton 2 bedroom flat. We are a family of 4 with a small dog. Our income is around £38,000. Can we see it this week?' },
      { id: 'e4', fromName: 'Tom Price', email: 'tomprice@example.com', subj: 'Bishopston house', time: '11:45',
        body: 'Hi, I am interested in the house in Bishopston. Can I come and see it?' }
    ]
  }
  var gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
  function fmt(n) { return gbp.format(Math.round(n)) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function addDays(n) { var d = new Date(TODAY.getTime()); d.setDate(d.getDate() + n); return d }
  function dateStr(d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) }
  function firstName(n) { return String(n).split(/[\s,]+/)[0] }

  var rules = { multiple: 30, guarantors: true }

  // ---- reading the enquiry ----
  function money(s) { var m = String(s).replace(/,/g, '').match(/£\s?(\d+(?:\.\d+)?)\s*(k)?/i); if (!m) return null; var v = parseFloat(m[1]) * (m[2] ? 1000 : 1); return v }
  function readEnquiry(text) {
    var t = text.replace(/\s+/g, ' '), out = { listing: null, people: null, income: null, move: null, pets: false, student: false, guarantor: false, job: false }
    LISTINGS.forEach(function (l) { if (!out.listing && l.kw.test(t)) out.listing = l })
    var w = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }
    var p = t.match(/family of (\d|one|two|three|four|five|six)|(\d|two|three|four|five|six) (?:of us|people|adults|tenants|sharers)/i)
    if (p) { var v = p[1] || p[2]; out.people = w[v.toLowerCase()] || parseInt(v, 10) }
    else if (/me and my (partner|wife|husband|girlfriend|boyfriend)|my partner and (i|me)|we are a couple|a couple/i.test(t)) out.people = 2
    else if (/\b(just me|on my own|myself only|single person)\b/i.test(t) || (/\bI am\b|\bI'm\b/i.test(t) && !/\bwe\b|\bour\b/i.test(t))) out.people = 1
    var kids = t.match(/(\d|one|two|three) (?:children|kids)/i); if (kids && out.people) out.people += (w[kids[1].toLowerCase()] || parseInt(kids[1], 10))
    var inc = t.match(/(?:earn|income|salary|make)[^.£]{0,40}(£\s?[\d,.]+\s*k?)(\s*(?:a|per|\/)\s*(month|year|annum|yr|pm|pa))?/i) || t.match(/(£\s?[\d,.]+\s*k?)\s*(?:a|per|\/)?\s*(year|annum|pa)\b/i)
    if (inc) { var val = money(inc[1]); if (val) { if (/month|pm/i.test(inc[0]) || val < 9000) val = val * 12; out.income = val } }
    if (/asap|as soon as possible|immediately|right away/i.test(t)) out.move = 0
    else if (/middle of next month|mid next month|mid-next month/i.test(t)) out.move = 30 + 15 - TODAY.getDate()
    else if (/next month|start of next month|beginning of next month/i.test(t)) out.move = Math.max(7, 32 - TODAY.getDate())
    else if (/in (\d) weeks?/i.test(t)) out.move = 7 * parseInt(t.match(/in (\d) weeks?/i)[1], 10)
    else if (/this week|next week/i.test(t)) out.move = 7
    out.pets = /\b(dog|cat|pet|puppy|kitten|rabbit)s?\b/i.test(t) && !/no pets?|without pets?/i.test(t)
    out.student = /\bstudent/i.test(t)
    out.guarantor = /guarantor/i.test(t)
    out.job = /work full.?time|employed|salary|developer|engineer|nurse|teacher|manager|work as/i.test(t)
    out.evening = /evening|after work|after 5|after five/i.test(t)
    return out
  }

  // ---- calendar ----
  var booked = {}, proposed = {}
  function slotName(k) { var p = k.split('-'); return DAYS[+p[0]] + ' ' + SLOTS[+p[1]] }
  function propose(id, evening) {
    var order = []
    for (var d = 0; d < DAYS.length; d++) for (var s = 0; s < SLOTS.length; s++) order.push(d + '-' + s)
    if (evening) order.sort(function (a, b) { return (b.split('-')[1] === '3') - (a.split('-')[1] === '3') })
    var taken = {}; Object.keys(proposed).forEach(function (pid) { if (pid !== id) proposed[pid].forEach(function (k) { taken[k] = 1 }) })
    var free = order.filter(function (k) { return !BUSY[k] && !booked[k] && !taken[k] })
    proposed[id] = free.slice(0, 2); return proposed[id]
  }

  // ---- analysis ----
  var results = {}, rows = [], current = 0, busy = false, ownText = ''
  function alternative(l, needPets, people) {
    return LISTINGS.filter(function (x) { return x !== l && x.status === 'available' && (!needPets || x.pets) && (!people || people <= x.max) }).sort(function (a, b) { return Math.abs(a.rent - (l ? l.rent : 0)) - Math.abs(b.rent - (l ? l.rent : 0)) })[0] || null
  }
  function analyse(msg) {
    var r = { msg: msg, read: readEnquiry(msg.body) }, a = r.read, l = a.listing
    r.missing = []
    if (!l) { r.kind = 'nomatch'; return r }
    r.listing = l
    if (l.status === 'let') { r.kind = 'alt'; r.alt = alternative(l, a.pets, a.people); r.slots = r.alt ? propose(msg.id, a.evening) : []; return r }
    if (a.people == null) r.missing.push('people')
    if (a.income == null && !a.guarantor) r.missing.push('income')
    if (a.move == null) r.missing.push('move')
    r.need = l.rent * rules.multiple
    if (a.income != null) r.afford = a.income >= r.need ? 'ok' : (rules.guarantors ? 'guar' : 'short')
    if (a.pets && !l.pets) r.petAlt = alternative(l, true, a.people)
    if (a.people != null && a.people > l.max) r.occAlt = alternative(l, a.pets, a.people)
    if (r.missing.length >= 2) { r.kind = 'ask'; return r }
    r.misfit = []
    if (a.pets && !l.pets) r.misfit.push('no pets')
    if (a.people != null && a.people > l.max) r.misfit.push('licensed for ' + l.max)
    if (r.misfit.length) {
      var alt = alternative(l, a.pets, a.people)
      if (!alt) { r.kind = 'refer'; return r }
      r.kind = 'switch'; r.alt = alt; r.need = alt.rent * rules.multiple
      if (a.income != null) r.afford = a.income >= r.need ? 'ok' : (rules.guarantors ? 'guar' : 'short')
      r.slots = propose(msg.id, a.evening); return r
    }
    r.kind = 'viewing'; r.slots = propose(msg.id, a.evening)
    return r
  }
  function replyFor(r) {
    var a = r.read, l = r.listing, hi = fill(T.hi, { n: firstName(r.msg.fromName) }), body
    var slots = (r.slots || []).map(function (k) { return '- ' + slotName(k) }).join('\n')
    if (r.kind === 'nomatch') body = fill(T.bodyNoMatch, { list: LISTINGS.filter(function (x) { return x.status === 'available' }).map(function (x) { return '- ' + x.id + ': ' + x.name + ', ' + fmt(x.rent) + ' pcm' }).join('\n') })
    else if (r.kind === 'alt') body = r.alt ? fill(T.bodyAlt, { old: l.name, name: r.alt.name, id: r.alt.id, rent: fmt(r.alt.rent), free: dateStr(addDays(r.alt.avail)), petsAlt: a.pets && r.alt.pets ? ', and the landlord considers pets' : '', slots: slots }) : fill(T.bodyNoMatch, { list: '' })
    else if (r.kind === 'switch' || r.kind === 'refer') {
      var why = [], al = r.alt
      if (a.pets && !l.pets) why.push('the landlord does not accept pets')
      if (a.people != null && a.people > l.max) why.push('it is licensed for up to ' + l.max + ' people')
      if (!al) body = 'Thanks for your interest in the ' + l.name + ' (' + l.id + '). Unfortunately ' + why.join(' and ') + ', so it will not suit you. I will check with the team whether anything coming up soon would fit, and come back to you.'
      else body = 'Thanks for your interest in the ' + l.name + ' (' + l.id + '). Unfortunately ' + why.join(' and ') + ', so it will not suit you, I am sorry.\n\n' +
        'The ' + al.name + ' (' + al.id + ', ' + fmt(al.rent) + ' pcm) is a better fit: ' + al.beds + ' bedrooms, licensed for up to ' + al.max + ' people' + (a.pets ? ', and the landlord considers pets' : '') + '. It is free from ' + dateStr(addDays(al.avail)) + '.\n\n' +
        (r.afford && r.afford !== 'ok' ? fill(T.afShort, { need: fmt(r.need), gneed: fmt(al.rent * 36) }) : '') +
        'If you would like to see it, these times are free:\n' + slots + '\n\nJust reply with the one that suits you.'
    }
    else if (r.kind === 'ask') body = fill(T.bodyAsk, { name: l.name, id: l.id, rent: fmt(l.rent), qs: r.missing.map(function (k) { return T.q[k] }).join('\n') })
    else {
      var afford = r.afford && r.afford !== 'ok' ? fill(T.afShort, { need: fmt(r.need), gneed: fmt(l.rent * 36) }) : ''
      var pets = r.petAlt ? fill(T.bodyPetsNo, { alt: r.petAlt.name, altId: r.petAlt.id, altRent: fmt(r.petAlt.rent) }) : ''
      var occ = r.occAlt ? fill(T.occOver, { max: l.max, n: a.people, alt: r.occAlt.name, altId: r.occAlt.id }) : ''
      var dateNote = a.move != null && a.move < l.avail ? T.dateEarly : ''
      body = fill(T.bodyViewing, { name: l.name, id: l.id, rent: fmt(l.rent), free: dateStr(addDays(l.avail)), dateNote: dateNote, afford: afford, pets: pets + occ, slots: slots || '- (no free time this week, I will suggest some next week)' })
      if (r.missing.length) body += '\n\nAlso, could you tell me ' + r.missing.map(function (k) { return T.miss[k] }).join(' and ') + '?'
    }
    return hi + '\n\n' + body + fill(T.sign, { co: COMPANY })
  }
  function statusOf(r) {
    if (r.kind === 'nomatch' || r.kind === 'ask') return 'questions'
    if (r.kind === 'alt') return r.alt ? 'alt' : 'refer'
    if (r.kind === 'refer') return 'refer'
    if (r.kind === 'switch') return 'alt'
    return 'viewing'
  }
  function stepsFor(r) {
    var a = r.read, s = [['mail', fill(T.sRead, { name: r.msg.fromName }), 'ok']]
    if (!r.listing) { s.push(['listings', T.sNoMatch, 'err']); s.push(['mail', T.sAsk, 'ok']); s.push(['sheet', T.sSheet, 'ok']); return s }
    s.push(['listings', fill(T.sMatch, { id: r.listing.id, name: r.listing.name }), 'ok'])
    var f = []
    if (a.people != null) f.push(fill(T.facts.people, { n: a.people, pp: a.people === 1 ? 'person' : 'people' }))
    if (a.income != null) f.push(fill(T.facts.income, { v: fmt(a.income) }))
    if (a.move != null) f.push(fill(T.facts.move, { d: dateStr(addDays(a.move)) }))
    if (a.pets) f.push(T.facts.pets); if (a.job) f.push(T.facts.job); if (a.student) f.push(T.facts.student); if (a.guarantor) f.push(T.facts.guarantor)
    if (f.length) s.push(['mail', fill(T.sFacts, { list: f.join(', ') }), 'ok'])
    if (r.kind === 'alt') { s.push(['listings', fill(T.sLet, { id: r.listing.id }), 'err']); if (r.alt) s.push(['listings', fill(T.sAlt, { id: r.alt.id, name: r.alt.name }), 'ok']) }
    else {
      if (r.kind === 'switch') s.push(['listings', fill(T.sSwitch, { id: r.listing.id, why: r.misfit.join(', '), alt: r.alt.id + ', ' + r.alt.name }), 'ok'])
      var hl = r.kind === 'switch' ? r.alt : r.listing
      if (r.missing.length) s.push(['mail', fill(T.sMissing, { list: r.missing.map(function (k) { return T.miss[k] }).join(', ') }), 'err'])
      if (a.income != null) s.push(['rules', fill(T.sAfford, { income: fmt(a.income), need: fmt(r.need), m: rules.multiple }) + ': ' + (r.afford === 'ok' ? T.sAffordOk : T.sAffordNo), r.afford === 'ok' ? 'ok' : 'err'])
      if (a.people != null) s.push(['rules', fill(T.sOcc, { n: a.people, pp: a.people === 1 ? 'person' : 'people', beds: hl.beds, max: hl.max }), a.people <= hl.max ? 'ok' : 'err'])
      if (a.pets) s.push(['rules', hl.pets ? T.sPetsOk : T.sPets, hl.pets ? 'ok' : 'err'])
      if (r.kind === 'refer') s.push(['listings', fill(T.sNoFit, { why: r.misfit.join(', ') }), 'err'])
      if (a.move != null && r.kind !== 'switch') s.push(['listings', fill(T.sDate, { date: dateStr(addDays(a.move)), free: dateStr(addDays(r.listing.avail)) }), a.move >= r.listing.avail ? 'ok' : 'err'])
    }
    if (r.slots) s.push(['calendar', r.slots.length >= 2 ? fill(T.sCal, { s1: slotName(r.slots[0]), s2: slotName(r.slots[1]) }) : T.sCalNone, r.slots.length >= 2 ? 'ok' : 'err'])
    s.push(['mail', r.kind === 'ask' ? T.sAsk : T.sReply, 'ok'])
    s.push(['sheet', T.sSheet, 'ok'])
    return s
  }

  // ---- screen ----
  var list = $('#mail-list'), reader = $('#reader'), runBtn = $('#run'), stepsEl = $('#steps'), agentPill = $('#agent-pill'), resultBody = $('#result-body'), resultPill = $('#result-pill'), toast = $('#toast'), sysEls = {}
  document.querySelectorAll('[data-sys]').forEach(function (n) { n.textContent = T.sys[n.getAttribute('data-sys')]; sysEls[n.getAttribute('data-sys')] = n })
  function showToast(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove('show') }, 3200) }
  function setPill(p, st) { p.className = 'pill' + (st === 'busy' ? ' working' : st === 'done' ? ' done' : ''); p.lastChild.textContent = T[st] }
  function lightSys(k) { Object.keys(sysEls).forEach(function (x) { sysEls[x].classList.remove('on') }); if (k && sysEls[k]) sysEls[k].classList.add('on', 'used') }
  function resetSys() { Object.keys(sysEls).forEach(function (x) { sysEls[x].classList.remove('on', 'used') }) }
  function addStep(text, st) { var li = el('li', 'step ' + st); li.appendChild(el('span', 'ic')); li.appendChild(el('span', 'tx', text)); stepsEl.appendChild(li); return li }
  function btn(label, cls, fn) { var b = el('button', 'btn ' + cls, label); b.type = 'button'; b.addEventListener('click', fn); return b }

  function renderList() {
    list.textContent = ''
    T.msgs.concat([{ id: 'own', fromName: T.own, subj: T.ownSubj, time: '✎' }]).forEach(function (m, i) {
      var li = el('li'), b = el('button', 'mail-item' + (results[m.id] ? ' processed' : ''))
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === current))
      var from = el('span', 'mail-from', m.fromName); from.appendChild(el('span', 'done-dot')); b.appendChild(from)
      b.appendChild(el('span', 'mail-time', m.time)); b.appendChild(el('span', 'mail-subj', m.subj))
      b.addEventListener('click', function () { if (!busy) { current = i; renderList(); renderReader() } })
      li.appendChild(b); list.appendChild(li)
    })
  }
  function renderReader() {
    reader.textContent = ''
    if (current < T.msgs.length) {
      var m = T.msgs[current], meta = el('div', 'reader-meta')
      meta.appendChild(el('b', null, T.from + ': ')); meta.appendChild(document.createTextNode(m.fromName + ' <' + m.email + '>')); meta.appendChild(el('br'))
      meta.appendChild(el('b', null, T.subject + ': ')); meta.appendChild(document.createTextNode(m.subj))
      reader.appendChild(meta); reader.appendChild(el('p', 'reader-body', m.body)); runBtn.textContent = results[m.id] ? T.rerun : T.run
    } else {
      var box = el('div', 'own'), ta = el('textarea')
      ta.maxLength = 2000; ta.placeholder = reader.getAttribute('data-placeholder'); ta.value = ownText; ta.addEventListener('input', function () { ownText = ta.value })
      box.appendChild(ta); box.appendChild(el('p', 'hint', reader.getAttribute('data-privacy'))); reader.appendChild(box); runBtn.textContent = T.run
    }
  }
  function renderListings() {
    var hb = $('#listings-head'); if (!hb.children.length) T.lhead.forEach(function (x, i) { hb.appendChild(el('th', i === 2 ? 'num' : '', x)) })
    var body = $('#listings-body'); body.textContent = ''
    LISTINGS.forEach(function (l) {
      var tr = el('tr'); tr.appendChild(el('td', 'no', l.id)); tr.appendChild(el('td', null, l.name)); tr.appendChild(el('td', 'num', fmt(l.rent) + ' ' + T.pcm)); tr.appendChild(el('td', null, dateStr(addDays(l.avail)))); tr.appendChild(el('td', null, l.pets ? T.yes : T.no))
      var td = el('td'); td.appendChild(el('span', 'status ' + (l.status === 'let' ? 'review' : 'ready'), l.status === 'let' ? T.lLet : T.lAvail)); tr.appendChild(td); body.appendChild(tr)
    })
  }
  function renderSheet(hl) {
    var h = $('#sheet-head'); if (!h.children.length) T.head.forEach(function (x) { h.appendChild(el('th', null, x)) })
    var body = $('#sheet-body'); body.textContent = ''
    if (!rows.length) { var tr0 = el('tr', 'empty-row'), td0 = el('td', null, T.empty); td0.colSpan = T.head.length; tr0.appendChild(td0); body.appendChild(tr0); return }
    rows.forEach(function (r, i) {
      var tr = el('tr', r.id === hl ? 'new' : ''); tr.appendChild(el('td', 'no', String(i + 1))); tr.appendChild(el('td', null, r.name)); tr.appendChild(el('td', null, r.prop)); tr.appendChild(el('td', null, r.move)); tr.appendChild(el('td', null, r.afford))
      var td = el('td'); td.appendChild(el('span', 'status ' + (r.status === 'booked' || r.status === 'viewing' ? 'ready' : r.status === 'refer' ? 'waiting' : 'review'), T.status[r.status])); tr.appendChild(td)
      tr.appendChild(el('td', null, fill(T.next[r.status], { slot: r.visit || '' }))); body.appendChild(tr)
    })
    var k = $('#kpi'); if (k) { k.textContent = ''; [[rows.length, 'Enquiries handled'], [rows.filter(function (x) { return x.status === 'viewing' || x.status === 'booked' }).length, 'Viewings offered'], [rows.filter(function (x) { return x.status === 'booked' }).length, 'Viewings booked'], [rows.filter(function (x) { return x.status === 'refer' }).length, 'Need you']].forEach(function (c) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, String(c[0]))); d.appendChild(el('span', null, c[1])); k.appendChild(d) }) }
  }
  function renderCalendar() {
    var hostC = $('#cal'); if (!hostC) return
    hostC.textContent = ''
    var tb = el('table', 'cal'), head = el('tr'); head.appendChild(el('th', 'time', ''))
    DAYS.forEach(function (d) { head.appendChild(el('th', null, d)) }); var th = el('thead'); th.appendChild(head); tb.appendChild(th)
    var body = el('tbody'), propAll = {}
    Object.keys(proposed).forEach(function (id) { proposed[id].forEach(function (k) { propAll[k] = id }) })
    SLOTS.forEach(function (s, si) {
      var tr = el('tr'); tr.appendChild(el('th', 'time', s))
      DAYS.forEach(function (d, di) {
        var k = di + '-' + si, who = booked[k], prop = propAll[k], td = el('td')
        var b = el('button', 'cal-cell ' + (who ? 'mine' : BUSY[k] ? 'busy' : prop ? 'prop' : 'free'), who ? fill(T.calMine, { who: who }) : BUSY[k] ? T.calBusy : prop ? T.calProp : T.calFree)
        b.type = 'button'
        if (prop && !who) b.addEventListener('click', function () { book(prop, k) })
        td.appendChild(b); tr.appendChild(td)
      })
      body.appendChild(tr)
    })
    tb.appendChild(body); hostC.appendChild(tb)
  }
  function book(id, k) {
    var r = results[id]; if (!r) return
    booked[k] = firstName(r.msg.fromName); delete proposed[id]
    var row = rows.filter(function (x) { return x.id === id })[0]
    if (row) { row.status = 'booked'; row.visit = slotName(k) }
    renderCalendar(); renderSheet(id); showToast(fill(T.bookedToast, { slot: slotName(k) }))
  }

  function showResult(r) {
    resultBody.textContent = ''
    var a = r.read, l = (r.kind === 'alt' || r.kind === 'switch') ? r.alt : r.listing
    if (l) {
      var c = el('div', 'est'), hd = el('div', 'est-head', T.rTitle); c.appendChild(hd)
      var dl = el('dl', 'kv'); dl.style.padding = '12px 14px 2px'
      var add = function (k, v, cls) { dl.appendChild(el('dt', null, k)); var dd = el('dd', cls || null, v); dl.appendChild(dd) }
      add(T.rProperty, l.id + ', ' + l.name); add(T.rRent, fmt(l.rent) + ' ' + T.pcm)
      add(T.rMove, a.move != null ? dateStr(addDays(a.move)) : T.unknown); add(T.rPeople, a.people != null ? String(a.people) + ' (max ' + l.max + ')' : T.unknown)
      if (r.kind !== 'alt') add(T.rAfford, r.afford === 'ok' ? T.ok : r.afford === 'guar' ? fill(T.short, { v: fmt(r.need - a.income) }) + '. ' + T.guar : r.afford === 'short' ? fill(T.short, { v: fmt(r.need - a.income) }) : T.unknown)
      add(T.rPets, a.pets ? (l.pets ? T.petYes : T.petNo) : T.none)
      add(T.rNext, T.next[statusOf(r)].replace(' {slot}', ''))
      c.appendChild(dl); resultBody.appendChild(c)
    }
    var card = el('div', 'reply'), h = el('div', 'reply-head'); h.appendChild(el('span', null, T.reply))
    var to = el('span'); to.appendChild(el('b', null, T.to + ': ')); to.appendChild(document.createTextNode(r.msg.email || 'applicant')); h.appendChild(to)
    var sj = el('span'); sj.appendChild(el('b', null, T.subj + ': ')); sj.appendChild(document.createTextNode('Re: ' + (r.msg.subj || 'your enquiry'))); h.appendChild(sj)
    card.appendChild(h); var ta = el('textarea'); ta.readOnly = true; ta.value = replyFor(r); card.appendChild(ta)
    var act = el('div', 'reply-actions'); act.appendChild(btn(T.approve, 'btn-primary', function () { showToast(T.toast) })); card.appendChild(act); resultBody.appendChild(card)
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 12) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Applicant', email: 'applicant@example.com', subj: 'Your enquiry', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    delete proposed[msg.id]
    Object.keys(booked).forEach(function (k) { if (results[msg.id] && booked[k] === firstName(msg.fromName)) delete booked[k] })
    var r = analyse(msg); results[msg.id] = r
    rows = rows.filter(function (x) { return x.id !== msg.id })
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) {
      chain = chain.then(function () {
        lightSys(st[0]); var li = addStep(st[1], 'work')
        return wait(460 + Math.random() * 260).then(function () {
          li.className = 'step ' + st[2]
          if (st[0] === 'calendar') renderCalendar()
          if (st[0] === 'sheet') {
            var l = (r.kind === 'alt' || r.kind === 'switch') && r.alt ? r.alt : r.listing
            rows.push({ id: msg.id, name: msg.fromName, prop: l ? l.id : '-', move: r.read.move != null ? dateStr(addDays(r.read.move)) : T.unknown, afford: r.afford === 'ok' ? T.ok : r.afford ? 'Guarantor' : T.unknown, status: statusOf(r) })
            renderSheet(msg.id)
          }
        })
      })
    })
    chain.then(function () { lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false; renderList(); renderReader() })
  }

  function renderRules() {
    var m = $('#r-multiple'), g = $('#r-guar')
    if (m) { m.value = rules.multiple; m.addEventListener('input', function () { var v = parseFloat(m.value); rules.multiple = isFinite(v) && v > 0 ? v : 30 }) }
    if (g) { g.checked = rules.guarantors; g.addEventListener('change', function () { rules.guarantors = g.checked }) }
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderListings(); renderSheet(); renderCalendar(); renderRules()
})()
