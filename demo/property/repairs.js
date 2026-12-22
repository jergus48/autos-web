// Property demo, agent 2 (the "Repair requests" tab on /demo/property): a tenant's repair message is matched to the property, given a priority
// (safety, emergency, urgent, routine), sent to the right contractor from the agency's list, checked against the landlord's approval limit,
// and answered: a reply to the tenant, a work order, and a note or an approval request to the landlord. Safety issues (gas, electrics, fire)
// get safety advice first and an alert to the property manager. Runs in the visitor's browser on example messages: nothing is sent and no AI is called.
(function () {
  'use strict'
  var host = document.getElementById('r-list'); if (!host) return
  var COMPANY = window.SWX_WHO || 'Harbour Lettings'
  var TODAY = new Date()

  var PROPS = [
    { id: 'HL-204', addr: 'Flat 2, 14 Ashley Road, Clifton', landlord: 'Mrs J. Hale', kw: /ashley|clifton|flat 2/i },
    { id: 'HL-311', addr: '27 Berkeley Road, Bishopston', landlord: 'Mr R. Okafor', kw: /berkeley|bishopston/i },
    { id: 'HL-097', addr: 'Flat 5, 3 Wapping Wharf, Harbourside', landlord: 'Mr D. Singh', kw: /wapping|harbourside|flat 5/i }
  ]
  var TRADES = {
    gas: { name: 'Avon Gas & Heating (Gas Safe)', email: 'jobs@avongas.example' },
    plumb: { name: 'Severn Plumbing', email: 'office@severnplumbing.example' },
    elec: { name: 'Bright Spark Electrical (NICEIC)', email: 'work@brightspark.example' },
    damp: { name: 'DryWall Damp Specialists', email: 'survey@drywall.example' },
    lock: { name: 'Keyline Locksmiths', email: 'call@keyline.example' },
    general: { name: 'Clifton Handyman Services', email: 'jobs@cliftonhandyman.example' }
  }
  // issue types: what to look for, trade, priority, typical cost
  var ISSUES = [
    { k: 'gasleak', phrase: 'the smell of gas', re: /smell(s|ing)? (of )?gas|gas smell|gas leak/i, label: 'Smell of gas', trade: 'gas', pri: 'safety', cost: 0 },
    { k: 'sparks', phrase: 'the electrical problem', re: /spark|burning smell|smoke from|socket.*(hot|melt)|electric shock/i, label: 'Electrical danger', trade: 'elec', pri: 'safety', cost: 160 },
    { k: 'heat', phrase: 'the heating and hot water', re: /no (hot water|heating)|boiler.*(not working|broken|stopped|error|fault|f\d\d|e\d{2,3})|heating.*(not working|broken)/i, label: 'No heating or hot water', trade: 'gas', pri: 'emergency', cost: 180 },
    { k: 'leak', phrase: 'the leak', re: /leak(ing)?|water (coming|pouring|dripping) (through|from)|flood/i, label: 'Water leak', trade: 'plumb', pri: 'emergency', cost: 140 },
    { k: 'lock', phrase: 'the door lock', re: /locked out|lock.*(broken|jammed)|can.?t lock|front door won.?t (lock|close)|break.?in/i, label: 'Door or lock not secure', trade: 'lock', pri: 'emergency', cost: 120 },
    { k: 'mould', phrase: 'the damp and mould', re: /mou?ld|damp|condensation/i, label: 'Damp or mould', trade: 'damp', pri: 'urgent', cost: 420 },
    { k: 'power', phrase: 'the electrics fault', re: /no power|power cut|fuse|trip(ping|s)? (switch|out)|lights? (not working|out)/i, label: 'Electrics fault', trade: 'elec', pri: 'urgent', cost: 110 },
    { k: 'drip', phrase: 'the plumbing problem', re: /drip(ping|s)?|tap|toilet (won.?t|not) flush|blocked (sink|drain|toilet)|slow drain/i, label: 'Tap, toilet or drain', trade: 'plumb', pri: 'routine', cost: 90 },
    { k: 'misc', phrase: 'the repair', re: /broken|loose|crack|hinge|window|handle|blind|cupboard|extractor/i, label: 'General repair', trade: 'general', pri: 'routine', cost: 75 }
  ]
  var T = {
    from: 'From', subject: 'Via', run: 'Run the agent', rerun: 'Run again', own: 'Your own message', ownSubj: 'Paste a tenant message', idle: 'Idle', busy: 'Working', done: 'Done',
    sys: { inbox: 'Tenant messages', props: 'Properties', rules: 'Repair rules', trades: 'Contractors', landlord: 'Landlord', alert: 'Manager' },
    pri: { safety: 'Safety, act now', emergency: 'Emergency, within 24 hours', urgent: 'Urgent, within 3 working days', routine: 'Routine, within 14 days' },
    priShort: { safety: 'Safety', emergency: 'Emergency', urgent: 'Urgent', routine: 'Routine' },
    sRead: 'Read the message from {name} ({via})', sProp: 'Matched the property: {id}, {addr}', sNoProp: 'Could not tell which property: will ask the tenant', sIssue: 'Recognised the issue: {label}', sNoIssue: 'Could not tell what the problem is',
    sPri: 'Priority: {pri}', sPriUp: 'Raised the priority: {why}', sTrade: 'Chose the contractor: {trade}', sCost: 'Typical cost {cost}, landlord limit {limit}', sAuto: 'Under the limit: work order goes out on its own', sNeed: 'Over the limit: approval request to the landlord',
    sSafety: 'Safety first: wrote the safety advice to the tenant', sAlert: 'Alerted the property manager', sTenant: 'Wrote the reply to the tenant', sOrder: 'Prepared the work order', sLandlord: 'Wrote to the landlord', sSheet: 'Logged the job in Maintenance.xlsx', sAsk: 'Asked the tenant for details and a photo',
    vulnerable: 'a baby, an older person or someone unwell lives there', winter: 'no heating in cold weather',
    outTenant: 'Reply to the tenant', outOrder: 'Work order to the contractor', outLandlord: 'To the landlord', outAlert: 'Alert for the property manager', outApproval: 'Approval request to the landlord', to: 'To',
    approve: 'Approve and send', sendNow: 'Send now', toast: 'In the real system this would be sent now.', approvedToast: 'Landlord approved. In the real system the work order now goes to the contractor.',
    tenantSafetyGas: 'Hi {n},\n\nPlease do this now:\n1. Do not use switches, flames or electrical appliances.\n2. Open doors and windows.\n3. Turn off the gas at the meter if you can do it safely.\n4. Leave the property and call the National Gas Emergency Service on 0800 111 999 (free, 24 hours).\n\nWe have alerted our property manager and a Gas Safe engineer will follow up once the emergency service has made it safe. Please reply when you are safe.\n\n{co}',
    tenantSafetyElec: 'Hi {n},\n\nFor your safety, please stop using that socket or appliance and switch the power off at the consumer unit (fuse box) if you can do it safely. If there is smoke or fire, leave and call 999.\n\nAn electrician from {trade} will contact you {when} to make it safe. Our property manager has been alerted.\n\n{co}',
    tenantBody: 'Hi {n},\n\nThanks for letting us know about {issue} at {addr}. We have logged it as {pri}.\n\n{plan}\n\nIf it gets worse, reply here or call our out-of-hours line.\n\n{co}',
    planAuto: '{trade} will contact you {when} to arrange a visit. They may need access, so please let us know any times that do not suit you.',
    planApproval: 'We have asked your landlord to approve the work and will confirm the visit {when}. A specialist from {trade} will inspect it.',
    when: { safety: 'today', emergency: 'within 24 hours', urgent: 'within 3 working days', routine: 'within 14 days' },
    orderBody: 'Hello,\n\nPlease attend: {addr} ({id}).\nIssue: {issue}.\nTenant says: "{quote}"\nPriority: {pri}.\nApproved up to {limit}. Please call us before going over it.\nTenant contact: via {co}, we will pass on your visit time.\n\nThank you,\n{co}',
    landlordNote: 'Dear {ll},\n\nFor your information: the tenant at {addr} reported {issue}. We have sent {trade} ({pri}). Expected cost about {cost}, within your approval limit of {limit}.\n\nKind regards,\n{co}',
    landlordApproval: 'Dear {ll},\n\nThe tenant at {addr} reported {issue}. We recommend {trade}; the expected cost is about {cost}, above your approval limit of {limit}.\n\nPriority: {pri}. Please reply "approve" so we can book it {when}.{vuln}\n\nKind regards,\n{co}',
    vulnLine: '\n\nPlease note: {why}, so we would like to move quickly.',
    alertBody: '{label} at {addr} ({id}). Safety advice sent to the tenant {time}. Please call the tenant now and check the property is safe. Landlord: {ll}.',
    askBody: 'Hi {n},\n\nThanks for your message. So we can send the right person, could you tell us:\n- your address\n- what the problem is and when it started\n- a photo, if you can take one\n\n{co}',
    approveLl: 'Simulate landlord approval', head: ['#', 'Property', 'Issue', 'Priority', 'Contractor', 'Est.', 'Status'], empty: 'No jobs yet. Run the agent on a message.',
    st: { sent: 'Contractor booked', approval: 'Waiting for landlord', safety: 'Safety, manager called', asked: 'Waiting for tenant', approved: 'Contractor booked' },
    chead: ['Trade', 'Contractor'], tradeName: { gas: 'Gas and heating', plumb: 'Plumbing', elec: 'Electrics', damp: 'Damp and mould', lock: 'Locks', general: 'General' },
    pasteNeed: 'Paste the text of a message first.', rLimit: 'Landlord approval limit (£)', kpi: ['Jobs logged', 'Booked', 'Waiting for landlord', 'Safety alerts'],
    msgs: [
      { id: 'r1', fromName: 'Hannah Ellis', via: 'WhatsApp', time: '07:12', body: 'Morning, we have no hot water or heating since last night at Flat 2, 14 Ashley Road. The boiler is showing F28. It is freezing and we have a 6 month old baby.' },
      { id: 'r2', fromName: 'Marcus Reid', via: 'Email', time: '08:40', body: 'Hi, there is black mould on the bathroom ceiling and around the window at 27 Berkeley Road. It has been getting worse over the last few weeks even though we open the window.' },
      { id: 'r3', fromName: 'Priya Shah', via: 'Tenant portal', time: '09:55', body: 'I can smell gas in the kitchen at Flat 5, 3 Wapping Wharf. It started about 10 minutes ago.' },
      { id: 'r4', fromName: 'Hannah Ellis', via: 'Email', time: '12:20', body: 'The kitchen tap at Ashley Road keeps dripping even when it is fully closed. Not urgent.' },
      { id: 'r5', fromName: 'Unknown number', via: 'SMS', time: '13:05', body: 'something is broken pls send someone' }
    ]
  }
  var gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
  function fmt(n) { return gbp.format(Math.round(n)) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function firstName(n) { var f = String(n).split(/[\s,]+/)[0]; return /unknown/i.test(f) ? 'there' : f }

  var rules = { limit: 250 }, results = {}, jobs = [], current = 0, busy = false, ownText = ''
  var RANK = { routine: 0, urgent: 1, emergency: 2, safety: 3 }

  function analyse(msg) {
    var t = msg.body.replace(/\s+/g, ' '), r = { msg: msg }
    r.prop = PROPS.filter(function (p) { return p.kw.test(t) })[0] || null
    r.issue = ISSUES.filter(function (i) { return i.re.test(t) })[0] || null
    if (!r.prop || !r.issue) { r.kind = 'ask'; return r }
    r.pri = r.issue.pri; r.why = []
    var vuln = /baby|infant|newborn|pregnant|elderly|older|disabled|unwell|asthma|medical/i.test(t)
    var cold = TODAY.getMonth() >= 9 || TODAY.getMonth() <= 2
    if (r.issue.k === 'mould' && vuln && RANK[r.pri] < RANK.emergency) { r.pri = 'emergency'; r.why.push(T.vulnerable) }
    if (r.issue.k === 'heat' && (vuln || cold)) r.why.push(vuln ? T.vulnerable : T.winter)
    r.trade = TRADES[r.issue.trade]
    r.cost = r.issue.cost
    if (r.pri === 'safety') { r.kind = 'safety'; return r }
    r.kind = r.cost > rules.limit ? 'approval' : 'auto'
    r.quote = msg.body.length > 140 ? msg.body.slice(0, 137).replace(/\s+\S*$/, '') + '...' : msg.body
    return r
  }
  function stepsFor(r) {
    var s = [['inbox', fill(T.sRead, { name: r.msg.fromName, via: r.msg.via }), 'ok']]
    s.push(['props', r.prop ? fill(T.sProp, { id: r.prop.id, addr: r.prop.addr }) : T.sNoProp, r.prop ? 'ok' : 'err'])
    s.push(['rules', r.issue ? fill(T.sIssue, { label: r.issue.label }) : T.sNoIssue, r.issue ? 'ok' : 'err'])
    if (r.kind === 'ask') { s.push(['inbox', T.sAsk, 'ok']); s.push(['rules', T.sSheet, 'ok']); return s }
    s.push(['rules', fill(T.sPri, { pri: T.pri[r.pri] }), r.pri === 'routine' ? 'ok' : 'err'])
    r.why.forEach(function (w) { if (r.issue.k === 'mould') s.push(['rules', fill(T.sPriUp, { why: w }), 'err']) })
    if (r.kind === 'safety') {
      s.push(['inbox', T.sSafety, 'err']); s.push(['alert', T.sAlert, 'err'])
      s.push(['trades', fill(T.sTrade, { trade: r.trade.name }), 'ok']); s.push(['rules', T.sSheet, 'ok']); return s
    }
    s.push(['trades', fill(T.sTrade, { trade: r.trade.name }), 'ok'])
    s.push(['landlord', fill(T.sCost, { cost: fmt(r.cost), limit: fmt(rules.limit) }), 'ok'])
    s.push(['landlord', r.kind === 'auto' ? T.sAuto : T.sNeed, r.kind === 'auto' ? 'ok' : 'err'])
    s.push(['inbox', T.sTenant, 'ok'])
    if (r.kind === 'auto') s.push(['trades', T.sOrder, 'ok'])
    s.push(['landlord', T.sLandlord, 'ok'])
    s.push(['rules', T.sSheet, 'ok'])
    return s
  }

  // ---- screen ----
  var list = $('#r-list'), reader = $('#r-reader'), runBtn = $('#r-run'), stepsEl = $('#r-steps'), agentPill = $('#r-agent-pill'), resultBody = $('#r-result-body'), resultPill = $('#r-result-pill'), toast = $('#toast'), sysEls = {}
  document.querySelectorAll('[data-rsys]').forEach(function (n) { n.textContent = T.sys[n.getAttribute('data-rsys')]; sysEls[n.getAttribute('data-rsys')] = n })
  function showToast(m) { toast.textContent = m; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove('show') }, 3200) }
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
      meta.appendChild(el('b', null, T.from + ': ')); meta.appendChild(document.createTextNode(m.fromName)); meta.appendChild(el('br'))
      meta.appendChild(el('b', null, T.subject + ': ')); meta.appendChild(document.createTextNode(m.via))
      reader.appendChild(meta); reader.appendChild(el('p', 'reader-body', m.body)); runBtn.textContent = results[m.id] ? T.rerun : T.run
    } else {
      var box = el('div', 'own'), ta = el('textarea')
      ta.maxLength = 2000; ta.placeholder = reader.getAttribute('data-placeholder'); ta.value = ownText; ta.addEventListener('input', function () { ownText = ta.value })
      box.appendChild(ta); box.appendChild(el('p', 'hint', reader.getAttribute('data-privacy'))); reader.appendChild(box); runBtn.textContent = T.run
    }
  }
  function renderJobs(hl) {
    var h = $('#r-sheet-head'); if (!h.children.length) T.head.forEach(function (x, i) { h.appendChild(el('th', i === 5 ? 'num' : '', x)) })
    var body = $('#r-sheet-body'); body.textContent = ''
    if (!jobs.length) { var tr0 = el('tr', 'empty-row'), td0 = el('td', null, T.empty); td0.colSpan = T.head.length; tr0.appendChild(td0); body.appendChild(tr0) }
    jobs.forEach(function (j, i) {
      var tr = el('tr', j.id === hl ? 'new' : ''); tr.appendChild(el('td', 'no', String(i + 1))); tr.appendChild(el('td', null, j.prop)); tr.appendChild(el('td', null, j.issue))
      var tdp = el('td'); tdp.appendChild(el('span', 'status ' + (j.pri === 'routine' ? 'review' : 'waiting'), j.priLabel)); tr.appendChild(tdp)
      tr.appendChild(el('td', null, j.trade)); tr.appendChild(el('td', 'num', j.cost ? fmt(j.cost) : '-'))
      var td = el('td'); td.appendChild(el('span', 'status ' + (j.status === 'sent' || j.status === 'approved' ? 'ready' : 'waiting'), T.st[j.status])); tr.appendChild(td); body.appendChild(tr)
    })
    var k = $('#r-kpi'); if (k) { k.textContent = ''; [jobs.length, jobs.filter(function (j) { return j.status === 'sent' || j.status === 'approved' }).length, jobs.filter(function (j) { return j.status === 'approval' }).length, jobs.filter(function (j) { return j.status === 'safety' }).length].forEach(function (v, i) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, String(v))); d.appendChild(el('span', null, T.kpi[i])); k.appendChild(d) }) }
  }
  function renderStatic() {
    var ch = $('#r-trades-head'); T.chead.forEach(function (x) { ch.appendChild(el('th', null, x)) })
    var cb = $('#r-trades-body'); Object.keys(TRADES).forEach(function (k) { var tr = el('tr'); tr.appendChild(el('td', null, T.tradeName[k])); tr.appendChild(el('td', null, TRADES[k].name)); cb.appendChild(tr) })
    var lim = $('#r-limit'); if (lim) { lim.value = rules.limit; lim.addEventListener('input', function () { var v = parseFloat(lim.value); rules.limit = isFinite(v) && v >= 0 ? v : 0 }) }
  }

  function showResult(r) {
    resultBody.textContent = ''
    var n = firstName(r.msg.fromName)
    if (r.kind === 'ask') { resultBody.appendChild(card(T.outTenant, r.msg.fromName, fill(T.askBody, { n: n, co: COMPANY }), [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })])); return }
    var p = el('div', 'prog'), h = el('div', 'prog-h'); h.appendChild(el('b', null, r.issue.label + ', ' + r.prop.id)); h.appendChild(el('span', null, T.priShort[r.pri])); p.appendChild(h)
    var bar = el('div', 'pbar'), f = el('i'); f.style.width = ((RANK[r.pri] + 1) * 25) + '%'; if (RANK[r.pri] >= 2) f.style.background = 'var(--warn)'; bar.appendChild(f); p.appendChild(bar)
    p.appendChild(el('p', 'prog-s', T.pri[r.pri] + (r.cost ? '. ' + fill(T.sCost, { cost: fmt(r.cost), limit: fmt(rules.limit) }) : ''))); resultBody.appendChild(p)
    if (r.kind === 'safety') {
      var al = el('div', 'missing'); al.appendChild(el('b', null, T.outAlert)); al.appendChild(el('p', null, fill(T.alertBody, { label: r.issue.label, addr: r.prop.addr, id: r.prop.id, time: r.msg.time, ll: r.prop.landlord }))); resultBody.appendChild(al)
      var body = r.issue.k === 'gasleak' ? T.tenantSafetyGas : T.tenantSafetyElec
      resultBody.appendChild(card(T.outTenant, r.msg.fromName + ' (' + r.msg.via + ')', fill(body, { n: n, co: COMPANY, trade: r.trade.name, when: T.when.emergency }), [btn(T.sendNow, 'btn-primary', function () { showToast(T.toast) })]))
      return
    }
    var plan = fill(r.kind === 'auto' ? T.planAuto : T.planApproval, { trade: r.trade.name, when: T.when[r.pri] })
    resultBody.appendChild(card(T.outTenant, r.msg.fromName + ' (' + r.msg.via + ')', fill(T.tenantBody, { n: n, issue: r.issue.phrase, addr: r.prop.addr, pri: T.pri[r.pri].toLowerCase(), plan: plan, co: COMPANY }), [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })]))
    if (r.kind === 'auto') {
      resultBody.appendChild(card(T.outOrder, r.trade.email, fill(T.orderBody, { addr: r.prop.addr, id: r.prop.id, issue: r.issue.label, quote: r.quote, pri: T.pri[r.pri], limit: fmt(rules.limit), co: COMPANY }), null))
      resultBody.appendChild(card(T.outLandlord, r.prop.landlord, fill(T.landlordNote, { ll: r.prop.landlord, addr: r.prop.addr, issue: r.issue.label.toLowerCase(), trade: r.trade.name.replace(/ \(.*\)$/, ''), pri: T.priShort[r.pri].toLowerCase(), cost: fmt(r.cost), limit: fmt(rules.limit), co: COMPANY }), null))
    } else {
      var vuln = r.why.length ? fill(T.vulnLine, { why: r.why[0] }) : ''
      resultBody.appendChild(card(T.outApproval, r.prop.landlord, fill(T.landlordApproval, { ll: r.prop.landlord, addr: r.prop.addr, issue: r.issue.label.toLowerCase(), trade: r.trade.name, cost: fmt(r.cost), limit: fmt(rules.limit), pri: T.pri[r.pri].toLowerCase(), when: T.when[r.pri], vuln: vuln, co: COMPANY }),
        [btn(T.approveLl, 'btn-ghost', function () { var j = jobs.filter(function (x) { return x.id === r.msg.id })[0]; if (j) { j.status = 'approved'; renderJobs(r.msg.id) } showToast(T.approvedToast) })]))
    }
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 12) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Tenant', via: 'Message', time: 'now', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    var r = analyse(msg); results[msg.id] = r
    jobs = jobs.filter(function (j) { return j.id !== msg.id })
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) {
      chain = chain.then(function () {
        lightSys(st[0]); var li = addStep(st[1], 'work')
        return wait(440 + Math.random() * 260).then(function () {
          li.className = 'step ' + st[2]
          if (st[1] === T.sSheet) {
            jobs.push({ id: msg.id, prop: r.prop ? r.prop.id : '?', issue: r.issue ? r.issue.label : 'Unclear', pri: r.pri || 'routine', priLabel: r.pri ? T.priShort[r.pri] : '-', trade: r.trade ? r.trade.name.replace(/ \(.*\)$/, '') : '-', cost: r.cost || 0,
              status: r.kind === 'ask' ? 'asked' : r.kind === 'safety' ? 'safety' : r.kind === 'approval' ? 'approval' : 'sent' })
            renderJobs(msg.id)
          }
        })
      })
    })
    chain.then(function () { lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false; renderList(); renderReader() })
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderStatic(); renderJobs()
})()
