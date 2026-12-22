// Latvian copy of patients.js for /lv/demo/zobarstnieciba: same logic, Latvian practice, prices, message reading and texts. Change both together.
// Healthcare demo, agent (the "Patient messages" tab on /demo/healthcare): a small dental practice's inbox of texts, emails and website chats.
// The agent works out what each patient wants (move or cancel a booking, prices and NHS questions, a new booking, a dental emergency), answers from the
// practice's own diary, price list and policies, fills a cancelled slot from the waiting list, and hands anything clinical to the dentist.
// It never gives medical advice. Runs in the visitor's browser on example messages: nothing is sent anywhere and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('p-list'); if (!host) return
  var PR = window.SWX_WHO || 'Baltā Zoba klīnika'
  var BOOKINGS = [
    { ref: 'BZ4702', name: 'Toms Liepa', phone: '+371 20 000 456', t: 'Pārbaude', who: 'dr. Ozola', day: 'ceturtdiena', time: '10:00' },
    { ref: 'BZ4715', name: 'Sanda Kalna', phone: '+371 20 000 789', t: 'Higiēna', who: 'Katrīna (higiēniste)', day: 'otrdiena', time: '14:30' },
    { ref: 'BZ4720', name: 'Māris Bērziņš', phone: '+371 20 000 222', t: 'Plombēšana', who: 'dr. Ozola', day: 'trešdiena', time: '11:15' }
  ]
  var WAITLIST = [{ name: 'Elīna Krūze', wants: 'Higiēna', phone: '+371 20 000 333' }, { name: 'Raivis Siliņš', wants: 'Pārbaude', phone: '+371 20 000 444' }]
  var FREE = { 'Pārbaude': ['pirmdien 11:30', 'trešdien 15:00', 'piektdien 09:30'], 'Higiēna': ['pirmdien 10:00', 'ceturtdien 16:00'] }
  var PRICES = [['Pārbaude', '35 €'], ['Higiēna', '55 €'], ['Jauna pacienta apskate', '40 €'], ['Neatliekamā vizīte', '45 €'], ['Plomba (balta)', 'no 60 €'], ['Balināšana', 'no 180 €']]
  var T = {
    from: 'No', via: 'Kanāls', run: 'Palaist aģentu', rerun: 'Palaist vēlreiz', own: 'Jūsu ziņa', ownSubj: 'Ielīmējiet pacienta ziņu', idle: 'Gaida', busy: 'Strādā', done: 'Pabeigts',
    sys: { inbox: 'Pacientu ziņas', diary: 'Pierakstu kalendārs', records: 'Pacientu kartītes', prices: 'Cenrādis un noteikumi', wait: 'Gaidīšanas saraksts', dentist: 'Zobārsts' },
    sRead: 'Izlasīju ziņu (no: {name}, {via})', sFound: 'Atradu pierakstu: {t}, {day} {time}, {who} ({ref})', sNoBooking: 'Šim numuram pieraksta nav: pajautāšu vārdu un datumu',
    sIntent: 'Sapratu: {what}', sFree: 'Pārbaudīju kalendāru: brīvs {s1} un {s2}', sMoved: 'Abus laikus rezervēju uz 30 minūtēm, pacients izvēlas vienu', sCancel: 'Atcēlu {ref}, atbrīvots laiks: {day} {time}', sFee: 'Mazāk par 24 stundām: piemērojams vēlās atcelšanas noteikums ({fee})', sNoFee: 'Vairāk par 24 stundām: bez maksas', sWaived: 'Mazāk par 24 stundām, bet pacients ir slims: maksa netiek piemērota, kā paredz noteikumi',
    sWait: 'Piedāvāju brīvo laiku no gaidīšanas saraksta: {name} ({wants})', sPrice: 'Atbildēju pēc jūsu cenrāža', sNhs: 'Atbildēju par valsts apmaksātiem pakalpojumiem: {policy}', sNew: 'Jauns pacients: piedāvāju pirmo apskati un nosūtīju pieraksta saiti',
    sRed: 'Trauksmes pazīme ziņā ({flag}): vispirms drošības norādes, zobārsts brīdināts', sUrgent: 'Neatliekams gadījums: piedāvāju šodienas laiku ({slot})', sDentist: 'Medicīnisko jautājumu nodevu zobārstam ar kopsavilkumu', sNoAdvice: 'Medicīnisku padomu nedevu: lemj zobārsts',
    sReply: 'Uzrakstīju atbildi', sLog: 'Saruna ierakstīta pacienta kartītē', sAsk: 'Pajautāju pacientam, kas vajadzīgs',
    what: { move: 'vēlas pārcelt vizīti', cancel: 'vēlas atcelt', price: 'jautā par cenām', newp: 'vēlas kļūt par pacientu', urgent: 'zobu sāpes vai neatliekams gadījums', clinical: 'medicīnisks jautājums', unclear: 'nav skaidrs' },
    outPatient: 'Atbilde pacientam', outWait: 'Īsziņa no gaidīšanas saraksta', outDentist: 'Piezīme zobārstam', to: 'Kam', approve: 'Apstiprināt un nosūtīt', toast: 'Īstā sistēmā tas tagad tiktu nosūtīts.',
    head: ['Laiks', 'Pacients', 'Vajadzība', 'Ko izdarīja aģents', 'Vajag cilvēku'], empty: 'Palaidiet aģentu ar ziņu, lai aizpildītu žurnālu.', yes: 'Jā', no: 'Nē', kpi: ['Apstrādātas ziņas', 'Izdarīts pilnībā', 'Nodots zobārstam', 'Aizpildīti laiki'],
    pasteNeed: 'Vispirms ielīmējiet ziņas tekstu.',
    msgs: [
      { id: 'p1', fromName: 'Toms Liepa', phone: '+371 20 000 456', via: 'SMS', time: '07:41', body: 'Labrīt, vai varu pārcelt ceturtdienas pārbaudi uz nākamnedēļu? Darbā kaut kas sanācis. Paldies, Toms' },
      { id: 'p2', fromName: 'Sanda Kalna', phone: '+371 20 000 789', via: 'SMS', time: '08:05', body: 'Atvainojiet, man jāatceļ rītdienas higiēna, man ir temperatūra.' },
      { id: 'p3', fromName: 'Dāvis Priede', phone: '+371 20 000 555', via: 'Mājaslapas čats', time: '08:30', body: 'Labdien, cik maksā pārbaude un vai pieņemat ar valsts apmaksu? Nesen pārcēlāmies uz šejieni, mēs esam četri.' },
      { id: 'p4', fromName: 'Gita Ozola', phone: '+371 20 000 666', via: 'SMS', time: '06:52', body: 'Kopš vakardienas briesmīgi sāp zobs, apakšā pa kreisi, un sāk tūkt vaigs. Vai kāds var mani šodien pieņemt?' },
      { id: 'p5', fromName: 'Māris Bērziņš', phone: '+371 20 000 222', via: 'E-pasts', time: '09:12', body: 'Vai tas ir normāli, ka zobs divas nedēļas pēc plombēšanas joprojām ir jutīgs pret aukstu? Vai man jāuztraucas?' }
    ]
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function first(n) { return String(n).split(/\s+/)[0].replace(/is$/, 'i').replace(/[šs]$/, '') }

  var results = {}, log = [], refilled = 0, current = 0, busy = false, ownText = ''
  function analyse(msg) {
    var t = msg.body.replace(/\s+/g, ' '), r = { msg: msg }
    r.booking = BOOKINGS.filter(function (b) { return b.phone === msg.phone || new RegExp(b.name.split(' ')[1], 'i').test(msg.fromName) })[0] || null
    var red = t.match(/tūkst|tūkt|pietūk|uztūk|nevar\S* (elpot|norīt)|grūti (elpot|norīt)|neapstājas asiņ|temperatūr|izsists zobs/i)
    var cancel = /atcel|atceļ|netikšu|nevarēšu (ierasties|atnākt|tikt)/i.test(t)
    if (/sāp|salauzt|nolūz|abscess|tūkst|tūkt|pietūk|uztūk|izsist/i.test(t) && !cancel) { r.kind = 'urgent'; r.red = red && !/temperat/i.test(red[0]) ? (/tūk/i.test(red[0]) ? 'sejas tūska' : red[0].toLowerCase()) : null }
    else if (cancel) r.kind = 'cancel'
    else if (/pārcel|pārlikt|mainīt (laiku|pierakstu|datumu)|citu (dienu|laiku)|uz nākamnedēļu|uz nākamo nedēļu/i.test(t)) r.kind = 'move'
    else if (/normāli|jāuztraucas|jutīg|sāpīgs pēc|blakne|zāles|antibiotik|pretsāpju/i.test(t)) r.kind = 'clinical'
    else if (/(jauns pacients|pierakstīties|reģistrēties|pārcēl)/i.test(t) && !/cik maksā|cena|izmaks|valsts/i.test(t)) r.kind = 'newp'
    else if (/cik maksā|cena|cenas|izmaks|maksa|valsts apmaks|privāt/i.test(t)) { r.kind = 'price'; r.newp = /jauns pacients|pierakstīties|pārcēl/i.test(t); r.family = (t.match(/(mēs esam (\d|divi|trīs|četri|pieci)|(\d|divu|trīs|četru|piecu) cilvēku ģimene)/i) || [])[0] || null }
    else r.kind = 'unclear'
    if (r.kind === 'cancel' && r.booking) { r.within24 = /rīt|šodien|no rīta/i.test(t); r.waiter = WAITLIST.filter(function (w) { return w.wants === r.booking.t })[0] || null; r.sick = /temperatūr|slim|saslim|gripa|kovid|drudz/i.test(t) }
    if (r.kind === 'move' && r.booking) r.slots = FREE[r.booking.t] || FREE['Pārbaude']
    return r
  }
  function stepsFor(r) {
    var b = r.booking, s = [['inbox', fill(T.sRead, { name: r.msg.fromName, via: r.msg.via }), 'ok']]
    s.push(['inbox', fill(T.sIntent, { what: T.what[r.kind] }), r.kind === 'urgent' || r.kind === 'clinical' ? 'err' : 'ok'])
    if (r.kind === 'move' || r.kind === 'cancel') s.push(['records', b ? fill(T.sFound, b) : T.sNoBooking, b ? 'ok' : 'err'])
    if (r.kind === 'move' && b) { s.push(['diary', fill(T.sFree, { s1: r.slots[0], s2: r.slots[1] }), 'ok']); s.push(['diary', T.sMoved, 'ok']) }
    if (r.kind === 'cancel' && b) {
      s.push(['diary', fill(T.sCancel, b), 'ok'])
      s.push(['prices', r.within24 && !r.sick ? fill(T.sFee, { fee: '20 €' }) : r.within24 && r.sick ? T.sWaived : T.sNoFee, 'ok'])
      if (r.waiter) s.push(['wait', fill(T.sWait, r.waiter), 'ok'])
    }
    if (r.kind === 'price') { s.push(['prices', T.sPrice, 'ok']); s.push(['prices', fill(T.sNhs, { policy: 'tikai maksas pakalpojumi' }), 'ok']); if (r.newp) s.push(['diary', T.sNew, 'ok']) }
    if (r.kind === 'newp') s.push(['diary', T.sNew, 'ok'])
    if (r.kind === 'urgent') { if (r.red) s.push(['dentist', fill(T.sRed, { flag: r.red }), 'err']); s.push(['diary', fill(T.sUrgent, { slot: 'šodien 12:30' }), 'ok']); s.push(['dentist', T.sNoAdvice, 'ok']) }
    if (r.kind === 'clinical') { s.push(['dentist', T.sDentist, 'err']); s.push(['dentist', T.sNoAdvice, 'ok']) }
    s.push(['inbox', r.kind === 'unclear' ? T.sAsk : T.sReply, 'ok']); s.push(['records', T.sLog, 'ok'])
    return s
  }
  function replyFor(r) {
    var n = first(r.msg.fromName), b = r.booking, sign = '\n\n' + PR, hi = 'Labdien, ' + n + '! '
    var was = b ? 'Jūsu pieraksts (' + b.t.toLowerCase() + ', ' + b.day + ' ' + b.time + ')' : ''
    if (r.kind === 'move') return b ? hi + 'Protams. ' + was + ' var tikt pārcelts uz:\n1) ' + r.slots[0] + '\n2) ' + r.slots[1] + '\nAtbildiet 1 vai 2, un mēs apstiprināsim. Abus laikus turam 30 minūtes.' + sign
      : hi + 'Labprāt palīdzēsim. Šim numuram pierakstu neatradām: lūdzu, atsūtiet vārdu un vizītes datumu.' + sign
    if (r.kind === 'cancel') return b ? hi + 'Paldies, ka brīdinājāt' + (r.sick ? ', un lai ātri izdodas atveseļoties' : '') + '. ' + was + ' ir atcelts' + (r.within24 && !r.sick ? '. Tā kā atlikušas mazāk par 24 stundām, piemērojama vēlās atcelšanas maksa 20 €' : ', bez maksas') + '. Uz kuru dienu pierakstīt no jauna?' + sign
      : hi + 'Lūdzu, atsūtiet vārdu un vizītes datumu, lai varam to atcelt.' + sign
    if (r.kind === 'price') return hi + 'Laipni lūgti! Mūsu cenas:\n' + PRICES.slice(0, 4).map(function (p) { return '- ' + p[0] + ': ' + p[1] }).join('\n') + '\n\nEsam privāta klīnika un valsts apmaksātus pakalpojumus nepiedāvājam.' + (r.newp ? '\n\nPirmo apskati katram var rezervēt šeit: baltaiszobs.example/pieraksts' + (r.family ? ' (varam pierakstīt visus vienu pēc otra)' : '') : '') + sign
    if (r.kind === 'newp') return hi + 'Priecāsimies jūs redzēt. Pirmā vizīte ir jauna pacienta apskate (45 min, 40 €). Laiku var izvēlēties šeit: baltaiszobs.example/pieraksts' + sign
    if (r.kind === 'urgent') return hi + 'Žēl, ka sāp.' + (r.red ? ' Tūskas dēļ: ja tā izplatās uz aci vai kaklu, vai kļūst grūti elpot vai norīt, nekavējoties zvaniet 113.' : '') + '\n\nŠodien 12:30 mums ir neatliekamās vizītes laiks pie dr. Ozolas. Atbildiet JĀ, un tas ir jūsu. Ja palīdzība vajadzīga ātrāk, zvaniet 113.' + sign
    if (r.kind === 'clinical') return hi + 'Paldies par ziņu. Jūsu jautājumu nodevu dr. Ozolai, kura atbildēs vēl šodien. Ja sāpes pastiprinās vai parādās tūska, zvaniet mums, bet ārpus darba laika 113.' + sign
    return 'Labdien, paldies par ziņu! Kā varam palīdzēt: jauns pieraksts, izmaiņas vai kas cits?' + sign
  }
  function waitText(r) { return 'Labdien, ' + first(r.waiter.name) + '! Raksta ' + PR + ': atbrīvojies laiks (' + r.waiter.wants.toLowerCase() + '): ' + r.booking.day + ' ' + r.booking.time + '. Ja vēlaties to, atbildiet JĀ 2 stundu laikā.' }
  function dentistText(r) {
    if (r.kind === 'urgent') return 'Neatliekams: ' + r.msg.fromName + ' (' + r.msg.phone + '), "' + r.msg.body.slice(0, 120) + '". ' + (r.red ? 'Min: ' + r.red + '; drošības norādes nosūtītas. ' : '') + 'Piedāvāts šodien 12:30. Ja gribat pieņemt ātrāk, lūdzu, piezvaniet.'
    return 'Jautājums (' + r.msg.fromName + ', ' + r.msg.phone + ', ' + (r.booking ? r.booking.t + ' ' + r.booking.day : 'pieraksta nav') + '): "' + r.msg.body + '". Aģents uz to neatbildēja. Lūdzu, atbildiet vai piezvaniet šodien.'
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
    if (r.kind === 'urgent' && r.red) { var al = el('div', 'missing'); al.appendChild(el('b', null, 'Trauksmes pazīme: vispirms drošības norādes')); al.appendChild(el('p', null, 'Ziņā minēts: ' + r.red + '. Atbildē pacientam pateikts, kad zvanīt 113, un zobārsts ir brīdināts. Aģents diagnozi nenosaka.')); resultBody.appendChild(al) }
    resultBody.appendChild(card(T.outPatient, r.msg.fromName + ' (' + r.msg.via + ')', replyFor(r), [btn(T.approve, 'btn-primary', function () { showToast(T.toast) })]))
    if (r.kind === 'cancel' && r.waiter) resultBody.appendChild(card(T.outWait, r.waiter.name + ' (' + r.waiter.phone + ')', waitText(r), null))
    if (r.kind === 'urgent' || r.kind === 'clinical') resultBody.appendChild(card(T.outDentist, 'dr. Ozola', dentistText(r), null))
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 8) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Pacients', phone: 'numurs nav zināms', via: 'SMS', time: 'tagad', body: txt } }
    busy = true; runBtn.disabled = true; stepsEl.textContent = ''; resultBody.textContent = ''; resetSys(); setPill(agentPill, 'busy'); setPill(resultPill, 'idle')
    var r = analyse(msg), again = !!results[msg.id]; results[msg.id] = r
    var chain = Promise.resolve()
    stepsFor(r).forEach(function (st) { chain = chain.then(function () { lightSys(st[0]); var li = addStep(st[1], 'work'); return wait(400 + Math.random() * 240).then(function () { li.className = 'step ' + st[2] }) }) })
    chain.then(function () {
      lightSys(null); showResult(r); setPill(agentPill, 'done'); setPill(resultPill, 'done'); busy = false; runBtn.disabled = false
      log = log.filter(function (x) { return x.id !== msg.id })
      var did = { move: 'Piedāvāti 2 jauni laiki', cancel: 'Atcelts' + (r.waiter ? ', laiks piedāvāts gaidīšanas sarakstam' : ''), price: 'Nosūtītas cenas un pieraksta saite', newp: 'Nosūtīta pieraksta saite', urgent: 'Piedāvāts neatliekamais laiks' + (r.red ? ', drošības norādes' : ''), clinical: 'Nodots zobārstam', unclear: 'Pajautāts, kas vajadzīgs' }[r.kind]
      log.push({ id: msg.id, time: msg.time, name: msg.fromName, req: T.what[r.kind], did: did, person: r.kind === 'urgent' ? 'zobārsts brīdināts' : r.kind === 'clinical' ? 'zobārsts atbildēs' : '' })
      if (r.kind === 'cancel' && r.waiter && !again) refilled++
      renderLog(); renderList(); renderReader()
    })
  }
  runBtn.addEventListener('click', run)
  setPill(agentPill, 'idle'); setPill(resultPill, 'idle'); renderList(); renderReader(); renderLog()
})()
