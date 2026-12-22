// Latvian copy of repairs.js for /lv/demo/nekustamais-ipasums: same logic, Latvian listings, rules, message reading and texts. Change both together.
// Property demo, agent 2 (the "Repair requests" tab on /demo/property): a tenant's repair message is matched to the property, given a priority
// (safety, emergency, urgent, routine), sent to the right contractor from the agency's list, checked against the landlord's approval limit,
// and answered: a reply to the tenant, a work order, and a note or an approval request to the landlord. Safety issues (gas, electrics, fire)
// get safety advice first and an alert to the property manager. Runs in the visitor's browser on example messages: nothing is sent and no AI is called.
(function () {
  'use strict'
  var host = document.getElementById('r-list'); if (!host) return
  var COMPANY = window.SWX_WHO || 'Rīgas Īres Serviss'
  var TODAY = new Date()

  var PROPS = [
    { id: 'RI-204', addr: 'Kalnciema iela 14-2, Āgenskalns', landlord: 'J. Kalniņa', kw: /kalnciema|āgenskaln/i },
    { id: 'RI-311', addr: 'Zemitāna iela 27-8, Teika', landlord: 'R. Ozoliņš', kw: /zemitān|teik[aā]/i },
    { id: 'RI-097', addr: 'Stabu iela 3-5, Centrs', landlord: 'D. Liepa', kw: /stabu|centr/i }
  ]
  var TRADES = {
    gas: { name: 'Siltuma Meistari (gāzes iekārtas)', email: 'darbi@siltumameistari.example' },
    plumb: { name: 'Santehnikas Serviss', email: 'birojs@santehserviss.example' },
    elec: { name: 'Elektro Palīdzība (sertificēts)', email: 'darbi@elektropalidziba.example' },
    damp: { name: 'Sausās Sienas (mitrums un pelējums)', email: 'apskate@sausassienas.example' },
    lock: { name: 'Atslēgu Dienests', email: 'zvani@atslegudienests.example' },
    general: { name: 'Mājas Meistars', email: 'darbi@majasmeistars.example' }
  }
  // issue types: what to look for, trade, priority, typical cost
  var ISSUES = [
    { k: 'gasleak', phrase: 'gāzes smaka', re: /gāzes smak|smako pēc gāzes|ož pēc gāzes|jūtu gāzi|gāzes noplūd/i, label: 'Gāzes smaka', trade: 'gas', pri: 'safety', cost: 0 },
    { k: 'sparks', phrase: 'elektrības problēma', re: /dzirkstel|deguma smak|dūm|(rozete|kontaktligzda)\S*.*(karst|kūst)|sit elektrība/i, label: 'Elektrības bīstamība', trade: 'elec', pri: 'safety', cost: 130 },
    { k: 'heat', phrase: 'apkure un karstais ūdens', re: /nav (karstā ūdens|siltā ūdens|apkures)|(katl|boiler|apkur)\S*.*(nestrādā|salūz|kļūd|F\d\d)/i, label: 'Nav apkures vai karstā ūdens', trade: 'gas', pri: 'emergency', cost: 150 },
    { k: 'leak', phrase: 'ūdens noplūde', re: /tek ūdens|ūdens tek|noplūd|(pil|tek) no griest|appludin|sūce/i, label: 'Ūdens noplūde', trade: 'plumb', pri: 'emergency', cost: 120 },
    { k: 'lock', phrase: 'durvju slēdzene', re: /netiek\S* iekšā|slēdzen\S*.*(salūz|iestrēg)|nevar\S* aizslēgt|durvis neaiz|aizcirt/i, label: 'Durvis vai slēdzene nav droša', trade: 'lock', pri: 'emergency', cost: 100 },
    { k: 'mould', phrase: 'mitrums un pelējums', re: /pelējum|mitrum|kondensāt/i, label: 'Mitrums vai pelējums', trade: 'damp', pri: 'urgent', cost: 350 },
    { k: 'power', phrase: 'elektrības bojājums', re: /nav elektrīb|korķ|drošinātāj|gaisma\S* nedeg/i, label: 'Elektrības bojājums', trade: 'elec', pri: 'urgent', cost: 90 },
    { k: 'drip', phrase: 'santehnikas problēma', re: /pil(\s|\.|,|$)|krān|tualet|aizsērēj|noteka/i, label: 'Krāns, tualete vai noteka', trade: 'plumb', pri: 'routine', cost: 70 },
    { k: 'misc', phrase: 'remonts', re: /salūz|vaļīg|plaisa|eņģ|logs|logu|rokturi|žalūzij|skapīt|nosūcēj/i, label: 'Sīks remonts', trade: 'general', pri: 'routine', cost: 60 }
  ]
  var T = {
    from: 'No', subject: 'Kanāls', run: 'Palaist aģentu', rerun: 'Palaist vēlreiz', own: 'Jūsu ziņa', ownSubj: 'Ielīmējiet īrnieka ziņu', idle: 'Gaida', busy: 'Strādā', done: 'Pabeigts',
    sys: { inbox: 'Īrnieku ziņas', props: 'Īpašumi', rules: 'Remonta noteikumi', trades: 'Meistari', landlord: 'Īpašnieks', alert: 'Pārvaldnieks' },
    pri: { safety: 'Drošība, jārīkojas tūlīt', emergency: 'Avārija, 24 stundu laikā', urgent: 'Steidzami, 3 darba dienu laikā', routine: 'Plānots, 14 dienu laikā' },
    priShort: { safety: 'Drošība', emergency: 'Avārija', urgent: 'Steidzami', routine: 'Plānots' },
    sRead: 'Izlasīju ziņu (no: {name}, {via})', sProp: 'Atradu īpašumu: {id}, {addr}', sNoProp: 'Nevar saprast, kurš īpašums: pajautāšu īrniekam', sIssue: 'Atpazīta problēma: {label}', sNoIssue: 'Nevar saprast, kāda ir problēma',
    sPri: 'Prioritāte: {pri}', sPriUp: 'Paaugstināta prioritāte: {why}', sTrade: 'Izvēlēts meistars: {trade}', sCost: 'Tipiskās izmaksas {cost}, īpašnieka limits {limit}', sAuto: 'Limita ietvaros: darba uzdevums tiek nosūtīts uzreiz', sNeed: 'Virs limita: prasām īpašnieka apstiprinājumu',
    sSafety: 'Vispirms drošība: uzrakstīju īrniekam drošības norādes', sAlert: 'Brīdināju īpašumu pārvaldnieku', sTenant: 'Uzrakstīju atbildi īrniekam', sOrder: 'Sagatavoju darba uzdevumu', sLandlord: 'Uzrakstīju īpašniekam', sSheet: 'Ierakstīju darbu failā Maintenance.xlsx', sAsk: 'Palūdzu īrniekam sīkāku informāciju un foto',
    vulnerable: 'mājoklī dzīvo mazulis, vecāks cilvēks vai slimnieks', winter: 'aukstā laikā nav apkures',
    outTenant: 'Atbilde īrniekam', outOrder: 'Darba uzdevums meistaram', outLandlord: 'Īpašniekam', outAlert: 'Brīdinājums pārvaldniekam', outApproval: 'Apstiprinājuma pieprasījums īpašniekam', to: 'Kam',
    approve: 'Apstiprināt un nosūtīt', sendNow: 'Sūtīt tagad', toast: 'Īstā sistēmā tas tagad tiktu nosūtīts.', approvedToast: 'Īpašnieks apstiprināja. Īstā sistēmā darba uzdevums tagad tiek nosūtīts meistaram.',
    tenantSafetyGas: 'Labdien{n}!\n\nLūdzu, dariet to tūlīt:\n1. Neslēdziet slēdžus, nededziniet uguni un nelietojiet elektroierīces.\n2. Atveriet durvis un logus.\n3. Aizgrieziet gāzi, ja to var izdarīt droši.\n4. Izejiet ārā un zvaniet gāzes avārijas dienestam: 114 (visu diennakti).\n\nPārvaldnieks ir brīdināts, un meistars sazināsies, kad avārijas dienests būs novērsis briesmas. Lūdzu, atrakstiet, kad esat drošībā.\n\n{co}',
    tenantSafetyElec: 'Labdien{n}!\n\nDrošības dēļ, lūdzu, nelietojiet šo rozeti vai ierīci un, ja to var izdarīt droši, izslēdziet elektrību sadales skapī. Ja ir dūmi vai liesmas, izejiet ārā un zvaniet 112.\n\nElektriķis ({trade}) sazināsies ar jums {when}. Pārvaldnieks ir brīdināts.\n\n{co}',
    tenantBody: 'Labdien{n}!\n\nPaldies, ka ziņojāt. Adrese: {addr}. Problēma: {issue}. Reģistrēta ar prioritāti: {pri}.\n\n{plan}\n\nJa kļūst sliktāk, atbildiet šeit vai zvaniet mūsu avārijas numuram.\n\n{co}',
    planAuto: '{trade} sazināsies ar jums {when}, lai vienotos par vizīti. Meistaram var būt vajadzīga piekļuve, tāpēc uzrakstiet, kādi laiki jums neder.',
    planApproval: 'Esam palūguši īpašniekam apstiprināt darbu un {when} apstiprināsim vizīti. Darbu apskatīs speciālists: {trade}.',
    when: { safety: 'šodien', emergency: '24 stundu laikā', urgent: '3 darba dienu laikā', routine: '14 dienu laikā' },
    orderBody: 'Labdien!\n\nLūdzu, veiciet darbu: {addr} ({id}).\nProblēma: {issue}.\nĪrnieks raksta: "{quote}"\nPrioritāte: {pri}.\nApstiprināts līdz {limit}. Ja sanāk vairāk, lūdzu, vispirms piezvaniet.\nSaziņa ar īrnieku: caur {co}, mēs nodosim vizītes laiku.\n\nPaldies!\n{co}',
    landlordNote: 'Labdien, {ll}!\n\nInformācijai: īrnieks adresē {addr} ziņoja par problēmu: {issue}. Esam nosūtījuši meistaru {trade} (prioritāte: {pri}). Plānotās izmaksas ap {cost}, jūsu limita {limit} ietvaros.\n\nAr cieņu\n{co}',
    landlordApproval: 'Labdien, {ll}!\n\nĪrnieks adresē {addr} ziņoja par problēmu: {issue}. Iesakām: {trade}; plānotās izmaksas ap {cost}, kas pārsniedz jūsu limitu {limit}.\n\nPrioritāte: {pri}. Lūdzu, atbildiet "apstiprinu", lai varam pieteikt darbu {when}.{vuln}\n\nAr cieņu\n{co}',
    vulnLine: '\n\nJāņem vērā: {why}, tāpēc gribētu rīkoties ātri.',
    alertBody: '{label}: {addr} ({id}). Drošības norādes īrniekam nosūtītas {time}. Lūdzu, tūlīt piezvaniet īrniekam un pārbaudiet, vai īpašumā ir droši. Īpašnieks: {ll}.',
    askBody: 'Labdien{n}!\n\nPaldies par ziņu. Lai nosūtītu īsto meistaru, lūdzu, atrakstiet:\n- adresi\n- kas noticis un kopš kura laika\n- foto, ja varat nofotografēt\n\n{co}',
    approveLl: 'Imitēt īpašnieka apstiprinājumu', head: ['#', 'Īpašums', 'Problēma', 'Prioritāte', 'Meistars', 'Izm.', 'Statuss'], empty: 'Darbu vēl nav. Palaidiet aģentu ar ziņu.',
    st: { sent: 'Meistars pieteikts', approval: 'Gaida īpašnieku', safety: 'Drošība, zvanīts pārvaldniekam', asked: 'Gaidām īrnieku', approved: 'Meistars pieteikts' },
    chead: ['Joma', 'Meistars'], tradeName: { gas: 'Gāze un apkure', plumb: 'Santehnika', elec: 'Elektrība', damp: 'Mitrums un pelējums', lock: 'Slēdzenes', general: 'Sīkie darbi' },
    pasteNeed: 'Vispirms ielīmējiet ziņas tekstu.', rLimit: 'Īpašnieka apstiprinājuma limits (€)', kpi: ['Reģistrēti darbi', 'Pieteikti', 'Gaida īpašnieku', 'Drošības brīdinājumi'],
    msgs: [
      { id: 'r1', fromName: 'Zane Liepiņa', via: 'WhatsApp', time: '07:12', body: 'Labrīt, kopš vakardienas Kalnciema ielā 14-2 nav karstā ūdens un apkures. Katls rāda kļūdu F28. Ir ļoti auksti, un mums ir 6 mēnešus vecs mazulis.' },
      { id: 'r2', fromName: 'Mārtiņš Ozols', via: 'E-pasts', time: '08:40', body: 'Sveiki, Zemitāna ielā 27 vannas istabas griestos un ap logu ir melns pelējums. Pēdējās nedēļās kļūst arvien sliktāk, lai gan vēdinām.' },
      { id: 'r3', fromName: 'Ilze Bērziņa', via: 'Īrnieku portāls', time: '09:55', body: 'Virtuvē Stabu ielā 3-5 jūtama gāzes smaka. Sākās pirms kādām 10 minūtēm.' },
      { id: 'r4', fromName: 'Zane Liepiņa', via: 'E-pasts', time: '12:20', body: 'Kalnciema ielā virtuves krāns visu laiku pil, pat ja to aizgriež līdz galam. Nav steidzami.' },
      { id: 'r5', fromName: 'Nezināms numurs', via: 'SMS', time: '13:05', body: 'kaut kas salūza lūdzu atsūtiet kādu' }
    ]
  }
  var gbp = new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  function fmt(n) { return gbp.format(Math.round(n)) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  // the greeting is 'Labdien, Vārds!' or plain 'Labdien!' when the name is not known
  function firstName(n) { var f = String(n).split(/[\s,]+/)[0]; return /nezinām|īrnieks/i.test(f) ? '' : ', ' + f.replace(/is$/, 'i').replace(/š$/, '') }

  var rules = { limit: 200 }, results = {}, jobs = [], current = 0, busy = false, ownText = ''
  var RANK = { routine: 0, urgent: 1, emergency: 2, safety: 3 }

  function analyse(msg) {
    var t = msg.body.replace(/\s+/g, ' '), r = { msg: msg }
    r.prop = PROPS.filter(function (p) { return p.kw.test(t) })[0] || null
    r.issue = ISSUES.filter(function (i) { return i.re.test(t) })[0] || null
    if (!r.prop || !r.issue) { r.kind = 'ask'; return r }
    r.pri = r.issue.pri; r.why = []
    var vuln = /mazul|zīdain|bērniņ|grūtniec|pensionār|vecāka gadagājum|slim|astm|invalid/i.test(t)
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
    else { var txt = (ownText || '').trim(); if (txt.length < 12) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Īrnieks', via: 'Ziņa', time: 'tagad', body: txt } }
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
            jobs.push({ id: msg.id, prop: r.prop ? r.prop.id : '?', issue: r.issue ? r.issue.label : 'Neskaidrs', pri: r.pri || 'routine', priLabel: r.pri ? T.priShort[r.pri] : '-', trade: r.trade ? r.trade.name.replace(/ \(.*\)$/, '') : '-', cost: r.cost || 0,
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
