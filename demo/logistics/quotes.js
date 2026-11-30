// Logistics demo, agent 1 (the "Quote requests" tab on /demo/logistics): a customer's request for a pallet or freight price is read (postcodes, pallets,
// weight, collection day, tail-lift, timed delivery, dangerous goods), priced from the haulier's own rate card, checked against vehicle capacity on the day,
// and answered with a quote, or handed to the transport planner when it needs a person (dangerous goods, overweight, full loads, Ireland).
// Runs in the visitor's browser on example requests and an example rate card: nothing is sent anywhere and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('mail-list'); if (!host || !document.getElementById('rate-body')) return
  var COMPANY = 'Northway Haulage'
  var TODAY = new Date()

  // postcode area (letters) -> zone, from a depot in the North West
  var ZONES = {
    A: 'M WA L PR BL OL SK CH WN BB CW FY LA',
    B: 'B CV LS S NG DE ST WV BD HD HX WF LE DN HU YO TF WS DY WR HG LN',
    C: 'E EC N NW SE SW W WC RG OX MK BS GL SO PO BN CB CM SS ME CT TN KT CR BR DA RM IG EN HA UB TW SL HP AL LU SG NN PE IP NR CO GU SN BA SP RH',
    D: 'G EH AB DD IV KY FK PA ML KA PH PL TR EX TQ KW DG TD NE DH SR TS CA DT BH TA LD SA CF NP LL SY HR'
  }
  var ZONE_OF = {}; Object.keys(ZONES).forEach(function (z) { ZONES[z].split(' ').forEach(function (a) { ZONE_OF[a] = z }) })
  var RATE = { A: 45, B: 58, C: 72, D: 95 }
  var SIZE = { full: 1, half: 0.7, quarter: 0.5 }
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  var CAP = [26, 26, 26, 26, 26], BOOKED = [22, 25, 14, 9, 18]          // pallet spaces per day on the vehicles, and already booked

  var T = {
    from: 'From', subject: 'Subject', run: 'Run the agent', rerun: 'Run again', own: 'Your own request', ownSubj: 'Paste a quote request', idle: 'Idle', busy: 'Working', done: 'Done',
    sys: { mail: 'Mailbox', read: 'Request reader', rates: 'Rate card', capacity: 'Vehicle plan', sheet: 'Quotes.xlsx' },
    sRead: 'Read the request from {name}', sFound: 'Found: {list}', sMissing: 'Missing: {list}', sZone: 'Route {from} to {to}: zone {z} from the depot', sPrice: 'Priced from your rate card: {n} × {size} pallet at {rate}', sExtras: 'Added: {list}',
    sDisc: 'Multi-pallet discount {p}% (from {n} pallets)', sFuel: 'Fuel surcharge {p}%', sTotal: 'Quote {net} + VAT = {gross}', sCap: 'Capacity {day}: {free} of {cap} pallet spaces free', sCapNo: '{day} is full: offered {alt} instead ({free} spaces free)',
    sAdr: 'Dangerous goods ({why}): needs an ADR driver, passed to the planner', sHeavy: '{kg} kg per pallet is over the {max} kg limit: passed to the planner', sFull: '{n} pallets is a full load: passed to the planner for a dedicated vehicle', sIE: 'Ireland needs a ferry crossing: passed to the planner',
    sReply: 'Wrote the quote', sHold: 'Wrote a holding reply to the customer', sAsk: 'Wrote questions to the customer', sSheet: 'Logged it in Quotes.xlsx',
    miss: { from: 'collection postcode', to: 'delivery postcode', pallets: 'number of pallets', day: 'collection day' },
    extra: { tail: 'tail-lift {v}', timed: 'timed delivery {v}', resi: 'residential address {v}' },
    head: ['#', 'Customer', 'Route', 'Pallets', 'Collection', 'Quote (ex VAT)', 'Status'], empty: 'No quotes yet. Run the agent on a request.',
    st: { quoted: 'Quote sent', planner: 'With the planner', asked: 'Waiting for details' },
    rhead: ['Zone', 'Areas (examples)', 'Full pallet'], rzones: { A: 'North West (M, WA, L, PR, BL)', B: 'Midlands and Yorkshire (B, LS, S, NG)', C: 'South and London (E, SW, BS, SO, CB)', D: 'Scotland, North East, Wales, South West (G, EH, NE, CF, PL)' },
    qTitle: 'Quote', qLine: '{n} × {size} pallet, {from} to {to} (zone {z})', qExtra: '{name}', qDisc: 'Multi-pallet discount', qFuel: 'Fuel surcharge', qNet: 'Total ex VAT', qVat: 'VAT 20%', qGross: 'Total',
    size: { full: 'full', half: 'half', quarter: 'quarter' }, extraName: { tail: 'Tail-lift delivery', timed: 'Timed delivery (before 10:00)', resi: 'Residential delivery' },
    reply: 'Reply to the customer', to: 'To', subj: 'Subject', approve: 'Approve and send', toast: 'In the real system this would be sent now.', bookToast: 'Booked for {day}. In the real system it goes on the vehicle plan and the customer gets a booking confirmation.', book: 'Simulate the customer accepting',
    hi: 'Hi {n},', sign: '\n\nKind regards,\nOps team, {co}',
    bodyQuote: 'Thanks for your request. Here is our price for {n} × {size} pallet{s} from {from} to {to}:\n\n{lines}\n\nTotal: {net} + VAT ({gross} including VAT).\n\nCollection {day}, delivery the next working day{timed}.{capNote} The price is valid for 7 days and includes up to {max} kg per pallet.\n\nJust reply "go ahead" and we will book it in.',
    capNote: ' {day} is fully booked, so we have offered {alt}, the first day with space.',
    bodyHold: 'Thanks for your request. {why} Our transport planner will look at it and send you a price today.',
    holdAdr: 'As it includes dangerous goods, it needs an ADR-trained driver and the right paperwork.', holdHeavy: 'As the pallets are over our standard {max} kg, we need to check the vehicle and the lift.', holdFull: 'For {n} pallets a dedicated vehicle is usually the best value.', holdIE: 'Deliveries to Ireland go by ferry, so we price them separately.',
    bodyAsk: 'Thanks for getting in touch. So we can give you an exact price, could you tell us:\n{qs}\n\nAs soon as we have these we will send the quote.',
    q: { from: '- the collection postcode', to: '- the delivery postcode', pallets: '- how many pallets, and roughly how heavy each one is', day: '- which day you would like it collected' },
    planner: 'Handed to the transport planner', plannerNote: 'Needs a person: {why}. The planner gets the request with the details read so far.',
    kpi: ['Requests handled', 'Quotes sent', 'With the planner', 'Value quoted'], pasteNeed: 'Paste the text of a request first.',
    msgs: [
      { id: 'q1', fromName: 'Gemma Walsh, Kirkstall Tiles', email: 'gemma@kirkstalltiles.example', subj: 'Quote: 3 pallets Warrington to Leeds', time: '07:58',
        body: 'Morning, could you quote 3 pallets from Warrington WA5 7TY to Leeds LS11 5QB, collection Tuesday? Each pallet is about 600kg. The delivery address has no forklift so we need a tail lift. Thanks, Gemma' },
      { id: 'q2', fromName: 'Ben Hughes, Solent Marine', email: 'ben@solentmarine.example', subj: 'Half pallet to Southampton', time: '09:21',
        body: 'Hi, need a price for 1 half pallet from Manchester M17 1PG to Southampton SO15 1HJ. Collection Wednesday please, and it has to be delivered before 10am as the unit closes at noon. Approx 300kg.' },
      { id: 'q3', fromName: 'Carl Dempsey, Bolton Power Packs', email: 'carl@boltonpower.example', subj: 'Batteries to Glasgow', time: '10:46',
        body: 'Hi, can you quote 6 pallets of lithium ion batteries (UN3480) from Bolton BL3 6RS to Glasgow G41 1AA, collection Thursday? About 700kg per pallet.' },
      { id: 'q4', fromName: 'Aoife Byrne', email: 'aoife.byrne@example.com', subj: 'Price to Dublin?', time: '12:03',
        body: 'Hello, how much would it cost to send some stock to Dublin?' }
    ]
  }
  var gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
  function fmt(n) { return gbp.format(Math.round(n * 100) / 100) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function firstName(n) { return String(n).split(/[\s,]+/)[0] }

  var rules = { fuel: 8, disc: 10, discFrom: 4, maxKg: 1000, fullLoad: 12, tail: 15, timed: 20, resi: 12 }
  var results = {}, rows = [], booked = BOOKED.slice(), current = 0, busy = false, ownText = ''

  // ---- reading the request ----
  var PC = /\b([A-Z]{1,2})(\d[A-Z\d]?)(?:\s*(\d[A-Z]{2}))?\b/g
  function postcodes(t) {
    var out = [], m; PC.lastIndex = 0
    while ((m = PC.exec(t.toUpperCase()))) { if (ZONE_OF[m[1]] && !/^(UN|AM|PM|KG)$/.test(m[1])) out.push({ area: m[1], code: (m[1] + m[2] + (m[3] ? ' ' + m[3] : '')).trim() }) }
    return out
  }
  function readRequest(text) {
    var t = text.replace(/\s+/g, ' '), r = { pcs: postcodes(t), pallets: null, size: 'full', kg: null, day: null, tail: false, timed: false, resi: false, adr: null, ireland: false }
    var w = { one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }
    var p = t.match(/(\d+|one|a|two|three|four|five|six|seven|eight|nine|ten)\s+(full |half |quarter )?pallets?/i)
    if (p) { r.pallets = w[p[1].toLowerCase()] || parseInt(p[1], 10); if (p[2]) r.size = p[2].trim().toLowerCase() }
    var kg = t.match(/(\d[\d,.]*)\s*kg/i); if (kg) { r.kg = parseFloat(kg[1].replace(/,/g, '')); if (/total|in total|altogether/i.test(t) && r.pallets) r.kg = r.kg / r.pallets }
    var d = t.match(/\b(monday|tuesday|wednesday|thursday|friday|tomorrow)\b/i)
    if (d) { var n = d[1].toLowerCase(); r.day = n === 'tomorrow' ? Math.min(4, Math.max(0, (TODAY.getDay() + 6) % 7 + 1)) : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].indexOf(n) }
    r.tail = /tail.?lift|no forklift|without a forklift/i.test(t)
    r.timed = /before (10|ten|9|nine|noon|12)|timed delivery|by (10|9)(am| ?a\.m\.)|am delivery/i.test(t)
    r.resi = /residential|home address|private address|house/i.test(t)
    var adr = t.match(/\bUN ?\d{4}\b|lithium|aerosol|flammable|hazardous|dangerous goods|\bADR\b|corrosive|gas cylinder/i); if (adr) r.adr = adr[0]
    r.ireland = /dublin|ireland|cork|galway|limerick|\bD\d{2}\b/i.test(t)
    return r
  }

  // ---- analysis ----
  function freeOn(d) { return CAP[d] - booked[d] }
  function analyse(msg) {
    var a = readRequest(msg.body), r = { msg: msg, read: a, missing: [] }
    if (a.ireland) { r.kind = 'planner'; r.why = 'ie'; return r }
    var from = a.pcs[0], to = a.pcs[1]
    if (!from) r.missing.push('from'); if (!to) r.missing.push('to'); if (!a.pallets) r.missing.push('pallets'); if (a.day == null) r.missing.push('day')
    if (r.missing.length && (r.missing.indexOf('from') >= 0 || r.missing.indexOf('to') >= 0 || r.missing.indexOf('pallets') >= 0)) { r.kind = 'ask'; return r }
    r.from = from; r.to = to
    if (a.adr) { r.kind = 'planner'; r.why = 'adr'; return r }
    if (a.kg && a.kg > rules.maxKg) { r.kind = 'planner'; r.why = 'heavy'; return r }
    if (a.pallets >= rules.fullLoad) { r.kind = 'planner'; r.why = 'full'; return r }
    // the zone is the further of the two ends from the depot
    var zs = [ZONE_OF[from.area], ZONE_OF[to.area]].sort(); r.zone = zs[1]
    var rate = RATE[r.zone] * SIZE[a.size]
    r.lines = [{ name: fill(T.qLine, { n: a.pallets, size: T.size[a.size], from: from.code, to: to.code, z: r.zone }), amount: rate * a.pallets }]
    r.extras = []
    if (a.tail) r.extras.push(['tail', rules.tail]); if (a.timed) r.extras.push(['timed', rules.timed]); if (a.resi) r.extras.push(['resi', rules.resi])
    r.extras.forEach(function (x) { r.lines.push({ name: T.extraName[x[0]], amount: x[1] }) })
    var base = r.lines.reduce(function (n, l) { return n + l.amount }, 0)
    r.disc = a.pallets >= rules.discFrom ? -(rate * a.pallets) * rules.disc / 100 : 0
    if (r.disc) r.lines.push({ name: T.qDisc + ' (' + rules.disc + '%)', amount: r.disc })
    r.fuel = (base + r.disc) * rules.fuel / 100; r.lines.push({ name: T.qFuel + ' (' + rules.fuel + '%)', amount: r.fuel })
    r.net = base + r.disc + r.fuel; r.vat = r.net * 0.2; r.gross = r.net + r.vat
    var day = a.day == null ? 1 : a.day, units = Math.ceil(a.pallets * SIZE[a.size])
    r.dayAsked = day; r.day = day
    while (r.day < 4 && freeOn(r.day) < units) r.day++
    r.dayOk = freeOn(r.day) >= units
    r.units = units
    r.kind = 'quote'
    return r
  }
  function replyFor(r) {
    var a = r.read, hi = fill(T.hi, { n: firstName(r.msg.fromName) }), body
    if (r.kind === 'ask') body = fill(T.bodyAsk, { qs: r.missing.map(function (k) { return T.q[k] }).join('\n') })
    else if (r.kind === 'planner') body = fill(T.bodyHold, { why: r.why === 'adr' ? T.holdAdr : r.why === 'heavy' ? fill(T.holdHeavy, { max: rules.maxKg.toLocaleString('en-GB') }) : r.why === 'full' ? fill(T.holdFull, { n: a.pallets }) : T.holdIE })
    else {
      var lines = r.lines.map(function (l) { return '- ' + l.name + ': ' + fmt(l.amount) }).join('\n')
      body = fill(T.bodyQuote, { n: a.pallets, size: T.size[a.size], s: a.pallets === 1 ? '' : 's', from: r.from.code, to: r.to.code, lines: lines, net: fmt(r.net), gross: fmt(r.gross), day: LONG[r.day],
        timed: a.timed ? ', before 10:00' : '', capNote: r.day !== r.dayAsked ? fill(T.capNote, { day: LONG[r.dayAsked], alt: LONG[r.day] }) : '', max: rules.maxKg.toLocaleString('en-GB') })
    }
    return hi + '\n\n' + body + fill(T.sign, { co: COMPANY })
  }
  function stepsFor(r) {
    var a = r.read, s = [['mail', fill(T.sRead, { name: r.msg.fromName }), 'ok']], f = []
    a.pcs.slice(0, 2).forEach(function (p) { f.push(p.code) })
    if (a.pallets) f.push(a.pallets + ' ' + (a.size !== 'full' ? a.size + ' ' : '') + 'pallet' + (a.pallets === 1 ? '' : 's'))
    if (a.kg) f.push(Math.round(a.kg) + ' kg each'); if (a.day != null) f.push(DAYS[a.day]); if (a.tail) f.push('tail-lift'); if (a.timed) f.push('timed'); if (a.adr) f.push(a.adr); if (a.ireland) f.push('Ireland')
    if (f.length) s.push(['read', fill(T.sFound, { list: f.join(', ') }), 'ok'])
    if (r.missing.length) s.push(['read', fill(T.sMissing, { list: r.missing.map(function (k) { return T.miss[k] }).join(', ') }), 'err'])
    if (r.kind === 'ask') { s.push(['mail', T.sAsk, 'ok']); s.push(['sheet', T.sSheet, 'ok']); return s }
    if (r.kind === 'planner') {
      s.push(['rates', r.why === 'adr' ? fill(T.sAdr, { why: a.adr }) : r.why === 'heavy' ? fill(T.sHeavy, { kg: Math.round(a.kg), max: rules.maxKg }) : r.why === 'full' ? fill(T.sFull, { n: a.pallets }) : T.sIE, 'err'])
      s.push(['mail', T.sHold, 'ok']); s.push(['sheet', T.sSheet, 'ok']); return s
    }
    s.push(['rates', fill(T.sZone, { from: r.from.code, to: r.to.code, z: r.zone }), 'ok'])
    s.push(['rates', fill(T.sPrice, { n: a.pallets, size: T.size[a.size], rate: fmt(RATE[r.zone] * SIZE[a.size]) }), 'ok'])
    if (r.extras.length) s.push(['rates', fill(T.sExtras, { list: r.extras.map(function (x) { return fill(T.extra[x[0]], { v: fmt(x[1]) }) }).join(', ') }), 'ok'])
    if (r.disc) s.push(['rates', fill(T.sDisc, { p: rules.disc, n: rules.discFrom }), 'ok'])
    s.push(['rates', fill(T.sFuel, { p: rules.fuel }), 'ok'])
    s.push(['rates', fill(T.sTotal, { net: fmt(r.net), gross: fmt(r.gross) }), 'ok'])
    if (r.day !== r.dayAsked) s.push(['capacity', fill(T.sCapNo, { day: DAYS[r.dayAsked], alt: DAYS[r.day], free: freeOn(r.day) }), 'err'])
    else s.push(['capacity', fill(T.sCap, { day: DAYS[r.day], free: freeOn(r.day), cap: CAP[r.day] }), r.dayOk ? 'ok' : 'err'])
    s.push(['mail', T.sReply, 'ok']); s.push(['sheet', T.sSheet, 'ok'])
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
  function renderCapacity(hlDay) {
    var c = $('#capacity'); if (!c) return; c.textContent = ''
    DAYS.forEach(function (d, i) {
      var card = el('div', 'pcard'), h = el('div', 'pcard-h'); h.appendChild(el('b', null, d)); h.appendChild(el('span', 'pct', freeOn(i) + ' free')); card.appendChild(h)
      var bar = el('div', 'pbar'), f = el('i'); f.style.width = Math.round(booked[i] / CAP[i] * 100) + '%'; if (booked[i] / CAP[i] > 0.9) f.style.background = 'var(--warn)'; bar.appendChild(f); card.appendChild(bar)
      card.appendChild(el('div', 'pcard-f', booked[i] + ' of ' + CAP[i] + ' pallet spaces booked'))
      if (i === hlDay) card.style.borderColor = 'var(--accent-ring)'
      c.appendChild(card)
    })
  }
  function renderRates() {
    var h = $('#rate-head'); T.rhead.forEach(function (x, i) { h.appendChild(el('th', i === 2 ? 'num' : '', x)) })
    var b = $('#rate-body'); Object.keys(RATE).forEach(function (z) { var tr = el('tr'); tr.appendChild(el('td', 'no', z)); tr.appendChild(el('td', null, T.rzones[z])); tr.appendChild(el('td', 'num', fmt(RATE[z]))); b.appendChild(tr) })
    var fu = $('#r-fuel'); if (fu) { fu.value = rules.fuel; fu.addEventListener('input', function () { var v = parseFloat(fu.value); rules.fuel = isFinite(v) && v >= 0 ? v : 0 }) }
    var ds = $('#r-disc'); if (ds) { ds.value = rules.disc; ds.addEventListener('input', function () { var v = parseFloat(ds.value); rules.disc = isFinite(v) && v >= 0 ? v : 0 }) }
  }
  function renderSheet(hl) {
    var h = $('#sheet-head'); if (!h.children.length) T.head.forEach(function (x, i) { h.appendChild(el('th', i === 5 ? 'num' : '', x)) })
    var body = $('#sheet-body'); body.textContent = ''
    if (!rows.length) { var tr0 = el('tr', 'empty-row'), td0 = el('td', null, T.empty); td0.colSpan = T.head.length; tr0.appendChild(td0); body.appendChild(tr0) }
    rows.forEach(function (r, i) {
      var tr = el('tr'); tr.appendChild(el('td', 'no', String(i + 1))); tr.appendChild(el('td', null, r.cust)); tr.appendChild(el('td', null, r.route)); tr.appendChild(el('td', null, r.pallets)); tr.appendChild(el('td', null, r.day)); tr.appendChild(el('td', 'num', r.net ? fmt(r.net) : '-'))
      var td = el('td'); td.appendChild(el('span', 'status ' + (r.status === 'quoted' ? 'ready' : r.status === 'planner' ? 'waiting' : 'review'), r.bookedDay ? 'Booked ' + r.bookedDay : T.st[r.status])); tr.appendChild(td); body.appendChild(tr)
    })
    var k = $('#kpi'); if (k) { k.textContent = ''; [String(rows.length), String(rows.filter(function (x) { return x.status === 'quoted' }).length), String(rows.filter(function (x) { return x.status === 'planner' }).length), fmt(rows.reduce(function (n, x) { return n + (x.net || 0) }, 0))].forEach(function (v, i) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, v)); d.appendChild(el('span', null, T.kpi[i])); k.appendChild(d) }) }
  }
  function showResult(r) {
    resultBody.textContent = ''
    if (r.kind === 'quote') {
      var c = el('div', 'est'); c.appendChild(el('div', 'est-head', T.qTitle + ' · ' + r.from.code + ' → ' + r.to.code))
      var tb = el('table', 'est-table'), body = el('tbody')
      r.lines.forEach(function (l) { var tr = el('tr'); tr.appendChild(el('td', null, l.name)); tr.appendChild(el('td', 'num', fmt(l.amount))); body.appendChild(tr) })
      ;[[T.qNet, r.net], [T.qVat, r.vat], [T.qGross, r.gross]].forEach(function (x, i) { var tr = el('tr', i === 2 ? 'est-total' : ''); tr.appendChild(el('td', null, x[0])); tr.appendChild(el('td', 'num', fmt(x[1]))); body.appendChild(tr) })
      tb.appendChild(body); c.appendChild(tb); resultBody.appendChild(c)
    }
    if (r.kind === 'planner') { var al = el('div', 'missing'); al.appendChild(el('b', null, T.planner)); al.appendChild(el('p', null, fill(T.plannerNote, { why: r.why === 'adr' ? 'dangerous goods (' + r.read.adr + ')' : r.why === 'heavy' ? 'over ' + rules.maxKg + ' kg per pallet' : r.why === 'full' ? 'a full load' : 'a delivery to Ireland' }))); resultBody.appendChild(al) }
    var card = el('div', 'reply'), h = el('div', 'reply-head'); h.appendChild(el('span', null, T.reply))
    var to = el('span'); to.appendChild(el('b', null, T.to + ': ')); to.appendChild(document.createTextNode(r.msg.email || 'customer')); h.appendChild(to)
    var sj = el('span'); sj.appendChild(el('b', null, T.subj + ': ')); sj.appendChild(document.createTextNode('Re: ' + (r.msg.subj || 'your request'))); h.appendChild(sj)
    card.appendChild(h); var ta = el('textarea'); ta.readOnly = true; ta.value = replyFor(r); card.appendChild(ta)
    var act = el('div', 'reply-actions'); act.appendChild(btn(T.approve, 'btn-primary', function () { showToast(T.toast) }))
    if (r.kind === 'quote' && r.dayOk) act.appendChild(btn(T.book, 'btn-ghost', function (e) {
      var row = rows.filter(function (x) { return x.id === r.msg.id })[0]; if (!row || row.bookedDay) return
      booked[r.day] += r.units; row.bookedDay = DAYS[r.day]; renderCapacity(r.day); renderSheet(); e.target.disabled = true; showToast(fill(T.bookToast, { day: DAYS[r.day] }))
    }))
    card.appendChild(act); resultBody.appendChild(card)
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 12) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Customer', email: 'customer@example.com', subj: 'Your request', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    var r = analyse(msg); results[msg.id] = r
    rows = rows.filter(function (x) { return x.id !== msg.id })
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) {
      chain = chain.then(function () {
        lightSys(st[0]); var li = addStep(st[1], 'work')
        return wait(420 + Math.random() * 260).then(function () {
          li.className = 'step ' + st[2]
          if (st[0] === 'capacity') renderCapacity(r.day)
          if (st[0] === 'sheet') {
            rows.push({ id: msg.id, cust: msg.fromName.split(',').pop().trim(), route: r.from && r.to ? r.from.code.split(' ')[0] + ' → ' + r.to.code.split(' ')[0] : (r.read.ireland ? '→ Ireland' : '?'), pallets: r.read.pallets ? String(r.read.pallets) : '?', day: r.kind === 'quote' ? DAYS[r.day] : r.read.day != null ? DAYS[r.read.day] : '-', net: r.kind === 'quote' ? r.net : 0, status: r.kind === 'quote' ? 'quoted' : r.kind === 'ask' ? 'asked' : r.kind })
            renderSheet()
          }
        })
      })
    })
    chain.then(function () { lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false; renderList(); renderReader() })
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderRates(); renderCapacity(); renderSheet()
})()
