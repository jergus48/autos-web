// Logistics demo, agent 2 (the "Driver updates" tab on /demo/logistics): a driver's message (delivered, running late, failed delivery, damage) is matched
// to today's job, the job status is updated, the customer gets the right update (proof of delivery, new ETA, re-delivery booking, damage report),
// and the planner is alerted when a rule says so. Runs in the visitor's browser on example messages and example jobs: nothing is sent and no AI is called.
(function () {
  'use strict'
  var host = document.getElementById('d-list'); if (!host) return
  var LV = document.documentElement.lang === 'lv'
  var COMPANY = window.SWX_WHO || (LV ? 'Nova Kravas' : 'Northway Haulage')

  var JOBS = [
    { id: 'J-4401', cust: 'Kirkstall Tiles', email: 'gemma@kirkstalltiles.example', to: 'Leeds LS11 5QB', pallets: 3, eta: '11:00', driver: 'Mike' },
    { id: 'J-4402', cust: 'Solent Marine', email: 'ben@solentmarine.example', to: 'Southampton SO15 1HJ', pallets: 1, eta: '09:30', driver: 'Dave' },
    { id: 'J-4403', cust: 'Peak Fixings', email: 'orders@peakfixings.example', to: 'Sheffield S9 2RT', pallets: 2, eta: '13:30', driver: 'Mike' },
    { id: 'J-4404', cust: 'Midland Print', email: 'goods-in@midlandprint.example', to: 'Birmingham B6 7EU', pallets: 4, eta: '14:00', driver: 'Sam' }
  ]
  var STAGES = ['planned', 'out', 'late', 'delivered', 'failed', 'damaged']
  var T = {
    from: 'From', subject: 'Via', run: 'Run the agent', rerun: 'Run again', own: 'Your own message', ownSubj: 'Paste a driver message', idle: 'Idle', busy: 'Working', done: 'Done',
    sys: { chat: 'Driver app', jobs: 'Today’s jobs', rules: 'Your rules', mail: 'Customer email', planner: 'Planner', invoice: 'Invoicing' },
    sRead: 'Read the message from {name}', sJob: 'Matched the job: {id}, {cust}, {to}', sNoJob: 'Could not tell which job: asked the driver', sKind: 'Recognised: {kind}',
    sPod: 'Recorded proof of delivery: signed by {who} at {time}', sInv: 'Marked the job ready to invoice', sLate: 'New ETA {eta} ({mins} min late, {why})', sLateRule: 'Over your {rule} min rule: alerted the planner', sLateOk: 'Under your {rule} min rule: no alert needed',
    sFail: 'Failed delivery: {why}', sRebook: 'Re-delivery offered for tomorrow, fee {fee} as per your terms', sDamage: 'Damage noted: {what}, signed for as damaged', sClaim: 'Opened a damage report and asked the driver for photos',
    sCust: 'Wrote the update for the customer', sAsk: 'Asked the driver for the job number and what happened', sBoard: 'Updated today’s jobs',
    kind: { delivered: 'delivered', late: 'running late', failed: 'failed delivery', damaged: 'damaged goods', unclear: 'not clear' },
    stage: { planned: 'Planned', out: 'On the road', late: 'Running late', delivered: 'Delivered', failed: 'Failed, re-delivery', damaged: 'Delivered, damaged' },
    outCust: 'Update for the customer', outPlanner: 'Alert for the planner', outDriver: 'Reply to the driver', to: 'To', approve: 'Approve and send', toast: 'In the real system this would be sent now.',
    custPod: 'Hello,\n\nYour delivery {id} ({pallets} pallet{s}) arrived at {to} at {time} and was signed for by {who}. The proof of delivery is attached.\n\nThank you for using {co}.\n\n{co}',
    custLate: 'Hello,\n\nA quick update on your delivery {id} to {to}: our driver is held up ({why}). The new estimated arrival is {eta}, about {mins} minutes later than planned. We are sorry for the wait and will tell you if anything changes.\n\n{co}',
    custFail: 'Hello,\n\nOur driver tried to deliver {id} ({pallets} pallet{s}) to {to} at {time} today, but could not: {why}. The goods are safe and back at our depot.\n\nWe can deliver again tomorrow between 08:00 and 12:00. Please reply to confirm, or tell us a better day. A re-delivery fee of {fee} applies as per our terms.\n\n{co}',
    custDamage: 'Hello,\n\nWe delivered {id} to {to} today, and it was signed for as damaged: {what}. We are sorry. We have opened a damage report and our driver is sending photos.\n\nPlease keep the goods and the packaging, and send us a short list of what is damaged within 3 days so we can deal with the claim quickly.\n\n{co}',
    plannerLate: '{id} for {cust} is running about {mins} minutes late ({why}), new ETA {eta}. The next drops on {driver}’s route may slip too. The customer has been told.',
    plannerFail: '{id} for {cust} failed ({why}) and is coming back to the depot. Re-delivery offered for tomorrow morning: please keep {pallets} pallet space{s} on the plan.',
    plannerDamage: '{id} for {cust} was signed for as damaged ({what}). Damage report opened, photos requested from {driver}. Check the loading at the depot.',
    driverPhotos: 'Thanks {driver}. Please send 3 photos of the damaged pallet (whole pallet, close-up of the damage, the label) and a photo of the signed note.',
    driverAsk: 'Thanks. Which job is this about (job number or customer), and what happened: delivered, late, or a problem?',
    head: ['Job', 'Customer', 'Delivery to', 'Pallets', 'ETA', 'Status'], kpi: ['Delivered', 'Running late', 'Need action', 'Ready to invoice'],
    rLate: 'Alert the planner from', rLateB: 'min late', rFee: 'Re-delivery fee (£)', pasteNeed: 'Paste the text of a message first.',
    msgs: [
      { id: 'd1', fromName: 'Mike (driver)', via: 'Driver app', time: '10:52', body: '4401 delivered 10:42, signed J. Patel, all good' },
      { id: 'd2', fromName: 'Sam (driver)', via: 'WhatsApp', time: '12:15', body: 'Stuck on the M6 between J8 and J7, accident. Running about 90 mins late for the Birmingham drop 4404' },
      { id: 'd3', fromName: 'Mike (driver)', via: 'Driver app', time: '13:41', body: 'Peak Fixings closed, nobody on site and no answer on the phone. Waited 20 min. Bringing it back.' },
      { id: 'd4', fromName: 'Dave (driver)', via: 'Driver app', time: '09:48', body: '4402 delivered but one corner of the pallet is crushed and the wrap is torn, customer signed for it as damaged' },
      { id: 'd5', fromName: 'Unknown', via: 'SMS', time: '14:20', body: 'problem with the drop' }
    ]
  }
  if (LV) {
    JOBS = [
      { id: 'J-4401', cust: 'Flīžu nams', email: 'gita@flizunams.example', to: 'Daugavpils, Rīgas iela 12', pallets: 3, eta: '11:00', driver: 'Miķelis', kw: /flīžu|daugavpil/i },
      { id: 'J-4402', cust: 'Jūras serviss', email: 'marcis@jurasserviss.example', to: 'Liepāja, Brīvības iela 5', pallets: 1, eta: '09:30', driver: 'Dāvis', kw: /jūras serviss|liepāj/i },
      { id: 'J-4403', cust: 'Stiprinājumi', email: 'pasutijumi@stiprinajumi.example', to: 'Jelgava, Lietuvas šoseja 8', pallets: 2, eta: '13:30', driver: 'Miķelis', kw: /stiprināj|jelgav/i },
      { id: 'J-4404', cust: 'Kurzemes druka', email: 'noliktava@kurzemesdruka.example', to: 'Valmiera, Cēsu iela 3', pallets: 4, eta: '14:00', driver: 'Sandis', kw: /druk|valmier/i }
    ]
    T = {
      from: 'No', subject: 'Kanāls', run: 'Palaist aģentu', rerun: 'Palaist vēlreiz', own: 'Jūsu ziņa', ownSubj: 'Ielīmējiet šofera ziņu', idle: 'Gaida', busy: 'Strādā', done: 'Pabeigts',
      sys: { chat: 'Šofera lietotne', jobs: 'Šodienas reisi', rules: 'Jūsu noteikumi', mail: 'E-pasts klientam', planner: 'Plānotājs', invoice: 'Rēķini' },
      sRead: 'Izlasīju ziņu (no: {name})', sJob: 'Atradu reisu: {id}, {cust}, {to}', sNoJob: 'Neizdevās noteikt reisu: pajautāju šoferim', sKind: 'Atpazīts: {kind}',
      sPod: 'Fiksēju piegādes apstiprinājumu: parakstīja {who}, {time}', sInv: 'Atzīmēju reisu kā gatavu rēķinam', sLate: 'Jaunais ierašanās laiks {eta} ({mins} min vēlāk, {why})', sLateRule: 'Pārsniedz jūsu {rule} min noteikumu: brīdināju plānotāju', sLateOk: 'Mazāk par jūsu {rule} min noteikumu: brīdinājums nav vajadzīgs',
      sFail: 'Neizdevusies piegāde: {why}', sRebook: 'Piedāvāju atkārtotu piegādi rīt, maksa {fee} pēc jūsu noteikumiem', sDamage: 'Fiksēju bojājumu: {what}, parakstīts kā bojāts', sClaim: 'Atvēru bojājuma aktu un palūdzu šoferim foto', sKeep: 'Brīdināju plānotāju rīt atstāt vietu',
      sCust: 'Uzrakstīju ziņu klientam', sAsk: 'Pajautāju šoferim reisa numuru un kas notika', sBoard: 'Atjaunoju šodienas reisus',
      kind: { delivered: 'piegādāts', late: 'kavējas', failed: 'piegāde neizdevās', damaged: 'bojāta krava', unclear: 'nav skaidrs' },
      stage: { planned: 'Plānots', out: 'Ceļā', late: 'Kavējas', delivered: 'Piegādāts', failed: 'Neizdevās, jāved vēlreiz', damaged: 'Piegādāts ar bojājumu' },
      outCust: 'Ziņa klientam', outPlanner: 'Brīdinājums plānotājam', outDriver: 'Atbilde šoferim', to: 'Kam', approve: 'Apstiprināt un nosūtīt', toast: 'Īstā sistēmā tas tagad tiktu nosūtīts.', invTag: ' · rēķinam',
      custPod: 'Labdien!\n\nJūsu sūtījums {id} (paletes: {pallets}) piegādāts adresē {to} plkst. {time}, parakstīja {who}. Piegādes apstiprinājums pielikumā.\n\nPaldies, ka izvēlējāties mūs!\n\n{co}',
      custLate: 'Labdien!\n\nĪsa informācija par jūsu sūtījumu {id} uz adresi {to}: šoferis kavējas ({why}). Jaunais paredzamais ierašanās laiks ir {eta}, apmēram {mins} minūtes vēlāk nekā plānots. Atvainojamies par gaidīšanu un ziņosim, ja kas mainīsies.\n\n{co}',
      custFail: 'Labdien!\n\nMūsu šoferis šodien plkst. {time} mēģināja piegādāt sūtījumu {id} (paletes: {pallets}) adresē {to}, bet neizdevās: {why}. Krava ir drošībā un nogādāta atpakaļ mūsu noliktavā.\n\nVaram piegādāt rīt no 08:00 līdz 12:00. Lūdzu, apstipriniet vai nosauciet citu dienu. Par atkārtotu piegādi saskaņā ar noteikumiem ir maksa {fee}.\n\n{co}',
      custDamage: 'Labdien!\n\nŠodien piegādājām sūtījumu {id} adresē {to}, un tas parakstīts kā bojāts: {what}. Atvainojamies. Esam atvēruši bojājuma aktu, un šoferis sūta foto.\n\nLūdzu, saglabājiet preci un iepakojumu un 3 dienu laikā atsūtiet īsu bojātā sarakstu, lai pretenziju varam izskatīt ātri.\n\n{co}',
      plannerLate: '{id} ({cust}) kavējas apmēram {mins} minūtes ({why}), jaunais laiks {eta}. Var nobīdīties arī nākamās piegādes šofera maršrutā ({driver}). Klients ir informēts.',
      plannerFail: '{id} ({cust}) neizdevās ({why}) un tiek vests atpakaļ uz noliktavu. Klientam piedāvāts rīt no rīta: lūdzu, atstājiet plānā vietu ({pallets} paletes).',
      plannerDamage: '{id} ({cust}) parakstīts kā bojāts ({what}). Atvērts bojājuma akts, foto pieprasīti šoferim ({driver}). Pārbaudiet iekraušanu noliktavā.',
      driverPhotos: 'Paldies, {driver}! Lūdzu, atsūti 3 bojātās paletes foto (visa palete, bojājums tuvplānā, etiķete) un parakstītās pavadzīmes foto.',
      driverAsk: 'Paldies! Par kuru reisu ir runa (reisa numurs vai klients) un kas notika: piegādāts, kavēšanās vai problēma?',
      head: ['Reiss', 'Klients', 'Piegādes adrese', 'Paletes', 'Laiks', 'Statuss'], kpi: ['Piegādāti', 'Kavējas', 'Jārīkojas', 'Gatavi rēķinam'],
      rLate: 'Brīdināt plānotāju no', rLateB: 'min kavējuma', rFee: 'Atkārtotas piegādes maksa (€)', pasteNeed: 'Vispirms ielīmējiet ziņas tekstu.',
      msgs: [
        { id: 'd1', fromName: 'Miķelis (šoferis)', via: 'Šofera lietotne', time: '10:52', body: '4401 piegādāts 10:42, parakstīja J. Priede, viss kārtībā' },
        { id: 'd2', fromName: 'Sandis (šoferis)', via: 'WhatsApp', time: '12:15', body: 'Stāvu uz A3 pirms Valmieras, avārija. Valmieras piegāde 4404 kavēsies apmēram 90 min' },
        { id: 'd3', fromName: 'Miķelis (šoferis)', via: 'Šofera lietotne', time: '13:41', body: 'Stiprinājumi ciet, uz vietas neviena un telefonu neceļ. Gaidīju 20 min. Vedu atpakaļ.' },
        { id: 'd4', fromName: 'Dāvis (šoferis)', via: 'Šofera lietotne', time: '09:48', body: '4402 piegādāts, bet viens paletes stūris ir iespiests un plēve saplēsta, klients parakstīja kā bojātu' },
        { id: 'd5', fromName: 'Nezināms', via: 'SMS', time: '14:20', body: 'problēma ar piegādi' }
      ]
    }
  }
  var gbp = new Intl.NumberFormat(LV ? 'lv-LV' : 'en-GB', { style: 'currency', currency: LV ? 'EUR' : 'GBP', maximumFractionDigits: 0 })
  function fmt(n) { return gbp.format(Math.round(n)) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function addMin(hhmm, m) { var p = hhmm.split(':'), t = +p[0] * 60 + +p[1] + m; return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0') }

  var rules = { late: 60, fee: 35 }, state = {}, inv = {}, results = {}, current = 0, busy = false, ownText = ''
  JOBS.forEach(function (j) { state[j.id] = { stage: j.id === 'J-4401' || j.id === 'J-4402' ? 'out' : 'planned', eta: j.eta } })

  function analyseLv(msg, t, r) {
    var num = t.match(/(?:^|\s|J-)(44\d\d)(?!\d)/)
    r.job = (num && JOBS.filter(function (j) { return j.id === 'J-' + num[1] })[0]) || JOBS.filter(function (j) { return j.kw.test(t) })[0] || null
    if (/bojāt|iespiest|salauzt|saplēst|saplīs/i.test(t)) r.kind = 'damaged'
    else if (/(^|\s)ciet([\s,.!]|$)|slēgts|neviena|neceļ|atteicās|neizdevās|vedu atpakaļ|nevar(ēju)? piegādāt/i.test(t)) r.kind = 'failed'
    else if (/kavē|sastrēgum|avārij|stāvu|rinda/i.test(t)) r.kind = 'late'
    else if (/piegādā[ts]|nodots|nodevu|paraksti/i.test(t)) r.kind = 'delivered'
    else r.kind = 'unclear'
    if (!r.job) r.kind = 'unclear'
    var who = t.match(/parakstīja ([A-ZĀČĒĢĪĶĻŅŠŪŽ]\.\s?[A-ZĀČĒĢĪĶĻŅŠŪŽ][a-zāčēģīķļņšūž]+)/); r.who = who ? who[1] : 'saņēmējs'
    var tm = t.match(/\b(\d{1,2}[:.]\d{2})\b/); r.time = tm ? tm[1].replace('.', ':') : msg.time
    var mins = t.match(/(\d+)\s*min/i), hrs = t.match(/(\d+(?:[.,]\d)?)\s*(?:stund|h(?![a-zāī]))/i)
    r.mins = mins ? parseInt(mins[1], 10) : hrs ? Math.round(parseFloat(hrs[1].replace(',', '.')) * 60) : 45
    r.why = /avārij/i.test(t) ? 'avārija uz ceļa' : /slēgt/i.test(t) && r.kind === 'late' ? 'slēgts ceļš' : /sastrēgum|rinda/i.test(t) ? 'sastrēgumi' : 'aizkavēšanās ceļā'
    if (r.kind === 'failed') r.why = /ciet|slēgts|neviena/i.test(t) ? 'uzņēmums bija slēgts un neviens neatbildēja' : /atteicās/i.test(t) ? 'saņēmējs atteicās pieņemt' : 'neviens nevarēja pieņemt kravu'
    if (r.kind === 'damaged') r.what = (t.match(/[^,.]*(iespiest|saplēst|salauzt|saplīs)[^,.]*(un [^,.]*)?/i) || [''])[0].trim().replace(/^((4\d{3} )?piegādāts,? )?bet /i, '') || 'bojāta palete'
    return r
  }
  function analyse(msg) {
    var t = msg.body.replace(/\s+/g, ' '), r = { msg: msg }
    if (LV) return analyseLv(msg, t, r)
    var num = t.match(/\b(?:J-?)?(44\d\d)\b/)
    r.job = (num && JOBS.filter(function (j) { return j.id === 'J-' + num[1] })[0]) || JOBS.filter(function (j) { return new RegExp(j.cust.split(' ')[0], 'i').test(t) || new RegExp(j.to.split(' ')[0], 'i').test(t) })[0] || null
    if (/damag|crushed|broken|torn|smashed/i.test(t)) r.kind = 'damaged'
    else if (/closed|nobody|no one|no answer|refused|couldn.?t deliver|could not deliver|bringing it back|failed/i.test(t)) r.kind = 'failed'
    else if (/late|delay|stuck|traffic|accident|closure|held up|queue/i.test(t)) r.kind = 'late'
    else if (/deliver(ed)?|dropped|signed|pod\b/i.test(t)) r.kind = 'delivered'
    else r.kind = 'unclear'
    if (!r.job) r.kind = 'unclear'
    var who = t.match(/signed (?:by |for by )?([A-Z]\.? ?[A-Z][a-z]+|[A-Z][a-z]+ [A-Z][a-z]+)/); r.who = who ? who[1] : 'the customer'
    var tm = t.match(/\b(\d{1,2}[:.]\d{2})\b/); r.time = tm ? tm[1].replace('.', ':') : msg.time
    var mins = t.match(/(\d+)\s*(?:mins?|minutes)/i), hrs = t.match(/(\d+(?:\.\d)?)\s*(?:hours?|hrs?)/i)
    r.mins = mins ? parseInt(mins[1], 10) : hrs ? Math.round(parseFloat(hrs[1]) * 60) : 45
    r.why = /accident/i.test(t) ? 'an accident on the ' + ((t.match(/\b(M\d+|A\d+)\b/) || [])[1] || 'road') : /closure|closed road/i.test(t) && r.kind === 'late' ? 'a road closure' : /traffic|queue/i.test(t) ? 'heavy traffic' : 'a delay on the road'
    if (r.kind === 'failed') r.why = /closed|nobody|no one/i.test(t) ? 'the site was closed and nobody answered the phone' : /refused/i.test(t) ? 'the delivery was refused' : 'nobody was available to take it'
    if (r.kind === 'damaged') r.what = (t.match(/(one corner[^,.]*|[^,.]*(crushed|torn|broken|smashed)[^,.]*)/i) || [''])[0].trim().replace(/^4\d{3} delivered but /i, '') || 'damage to the pallet'
    return r
  }
  function stepsFor(r) {
    var j = r.job, s = [['chat', fill(T.sRead, { name: r.msg.fromName }), 'ok']]
    if (!j) { s.push(['jobs', T.sNoJob, 'err']); s.push(['chat', T.sAsk, 'ok']); return s }
    s.push(['jobs', fill(T.sJob, { id: j.id, cust: j.cust, to: j.to }), 'ok'])
    s.push(['chat', fill(T.sKind, { kind: T.kind[r.kind] }), r.kind === 'delivered' ? 'ok' : 'err'])
    if (r.kind === 'delivered') { s.push(['jobs', fill(T.sPod, { who: r.who, time: r.time }), 'ok']); s.push(['invoice', T.sInv, 'ok']) }
    if (r.kind === 'late') { s.push(['jobs', fill(T.sLate, { eta: addMin(j.eta, r.mins), mins: r.mins, why: r.why }), 'err']); s.push(['rules', r.mins >= rules.late ? fill(T.sLateRule, { rule: rules.late }) : fill(T.sLateOk, { rule: rules.late }), r.mins >= rules.late ? 'err' : 'ok']) }
    if (r.kind === 'failed') { s.push(['jobs', fill(T.sFail, { why: r.why }), 'err']); s.push(['rules', fill(T.sRebook, { fee: fmt(rules.fee) }), 'ok']); s.push(['planner', T.sKeep || 'Alerted the planner to keep space tomorrow', 'err']) }
    if (r.kind === 'damaged') { s.push(['jobs', fill(T.sDamage, { what: r.what }), 'err']); s.push(['planner', T.sClaim, 'err']) }
    s.push(['mail', T.sCust, 'ok']); s.push(['jobs', T.sBoard, 'ok'])
    return s
  }
  function apply(r) {
    var j = r.job; if (!j) return
    var st = state[j.id]
    if (r.kind === 'delivered') { st.stage = 'delivered'; inv[j.id] = 1 }
    if (r.kind === 'late') { st.stage = 'late'; st.eta = addMin(j.eta, r.mins) }
    if (r.kind === 'failed') st.stage = 'failed'
    if (r.kind === 'damaged') { st.stage = 'damaged'; inv[j.id] = 1 }
  }

  // ---- screen ----
  var list = $('#d-list'), reader = $('#d-reader'), runBtn = $('#d-run'), stepsEl = $('#d-steps'), agentPill = $('#d-agent-pill'), resultBody = $('#d-result-body'), resultPill = $('#d-result-pill'), toast = $('#toast'), sysEls = {}
  document.querySelectorAll('[data-dsys]').forEach(function (n) { n.textContent = T.sys[n.getAttribute('data-dsys')]; sysEls[n.getAttribute('data-dsys')] = n })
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
    var h = $('#d-sheet-head'); if (!h.children.length) T.head.forEach(function (x) { h.appendChild(el('th', null, x)) })
    var body = $('#d-sheet-body'); body.textContent = ''
    JOBS.forEach(function (j) {
      var st = state[j.id], tr = el('tr'); tr.appendChild(el('td', 'no', j.id)); tr.appendChild(el('td', null, j.cust)); tr.appendChild(el('td', null, j.to)); tr.appendChild(el('td', null, String(j.pallets))); tr.appendChild(el('td', null, st.eta))
      var td = el('td'); td.appendChild(el('span', 'status ' + (st.stage === 'delivered' ? 'ready' : st.stage === 'planned' || st.stage === 'out' ? 'review' : 'waiting'), T.stage[st.stage] + (inv[j.id] ? T.invTag || ' · invoice' : ''))); tr.appendChild(td)
      if (j.id === hl) tr.style.background = 'var(--accent-soft)'
      body.appendChild(tr)
    })
    var k = $('#d-kpi'); if (k) {
      k.textContent = ''; var v = [JOBS.filter(function (j) { return /delivered|damaged/.test(state[j.id].stage) }).length, JOBS.filter(function (j) { return state[j.id].stage === 'late' }).length, JOBS.filter(function (j) { return /failed|damaged/.test(state[j.id].stage) }).length, Object.keys(inv).length]
      v.forEach(function (x, i) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, String(x))); d.appendChild(el('span', null, T.kpi[i])); k.appendChild(d) })
    }
  }
  function showResult(r) {
    resultBody.textContent = ''
    var j = r.job
    if (!j) { resultBody.appendChild(card(T.outDriver, r.msg.fromName, T.driverAsk, [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })])); return }
    var o = { id: j.id, cust: j.cust, to: j.to, pallets: j.pallets, s: j.pallets === 1 ? '' : 's', time: r.time, who: r.who, co: COMPANY, why: r.why, mins: r.mins, eta: addMin(j.eta, r.mins), fee: fmt(rules.fee), what: r.what, driver: j.driver }
    var alertText = r.kind === 'late' && r.mins >= rules.late ? fill(T.plannerLate, o) : r.kind === 'failed' ? fill(T.plannerFail, o) : r.kind === 'damaged' ? fill(T.plannerDamage, o) : ''
    if (alertText) { var al = el('div', 'missing'); al.appendChild(el('b', null, T.outPlanner)); al.appendChild(el('p', null, alertText)); resultBody.appendChild(al) }
    var body = r.kind === 'delivered' ? T.custPod : r.kind === 'late' ? T.custLate : r.kind === 'failed' ? T.custFail : T.custDamage
    resultBody.appendChild(card(T.outCust, j.email, fill(body, o), [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })]))
    if (r.kind === 'damaged') resultBody.appendChild(card(T.outDriver, j.driver, fill(T.driverPhotos, o), null))
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 6) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: LV ? 'Šoferis' : 'Driver', via: LV ? 'Ziņa' : 'Message', time: '12:00', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    var r = analyse(msg); results[msg.id] = r
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) {
      chain = chain.then(function () {
        lightSys(st[0]); var li = addStep(st[1], 'work')
        return wait(420 + Math.random() * 260).then(function () { li.className = 'step ' + st[2]; if (st[1] === T.sBoard) { apply(r); renderJobs(r.job && r.job.id) } })
      })
    })
    chain.then(function () { lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false; renderList(); renderReader() })
  }
  function renderRules() {
    var l = $('#d-rule-late'), f = $('#d-rule-fee')
    if (l) { l.value = rules.late; l.addEventListener('input', function () { var v = parseFloat(l.value); rules.late = isFinite(v) && v >= 0 ? v : 0 }) }
    if (f) { f.value = rules.fee; f.addEventListener('input', function () { var v = parseFloat(f.value); rules.fee = isFinite(v) && v >= 0 ? v : 0 }) }
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderJobs(); renderRules()
})()
