// Latvian copy of lettings.js for /lv/demo/nekustamais-ipasums: same logic, Latvian listings, rules, message reading and texts. Change both together.
// Property demo, agent 1 (the "Enquiries to viewings" tab on /demo/property): a tenant enquiry from email or a property portal is matched to a listing,
// checked against the letting rules (availability, affordability, occupants, pets, move-in date), answered, and turned into a viewing slot in the calendar
// and a row in the applicants sheet. Runs in the visitor's browser on example enquiries and example listings: nothing is sent anywhere and no AI service is called.
(function () {
  'use strict'
  var host = document.getElementById('mail-list'); if (!host || !document.getElementById('listings-body')) return
  var COMPANY = window.SWX_WHO || 'Rīgas Īres Serviss'
  var TODAY = new Date()

  // Example listings. avail: days from today until the property is free.
  var LISTINGS = [
    { id: 'RI-204', name: '2 istabu dzīvoklis Āgenskalnā', kw: /āgenskaln|ri-?204|2.?istab|divistab|divu istab/i, rent: 550, beds: 2, max: 3, pets: false, avail: 12, status: 'available' },
    { id: 'RI-311', name: '3 istabu dzīvoklis Teikā', kw: /teik[aā]|ri-?311|3.?istab|trīsistab|trīs istab/i, rent: 750, beds: 3, max: 5, pets: true, avail: 26, status: 'available' },
    { id: 'RI-118', name: '1 istabas dzīvoklis Centrā', kw: /centr|ri-?118|1.?istab|vienistab|vienas istab/i, rent: 420, beds: 1, max: 2, pets: false, avail: 5, status: 'let' }
  ]
  var DAYS = ['P.', 'O.', 'T.', 'C.', 'Pk.', 'S.'], SLOTS = ['10:00', '12:30', '15:00', '17:30']
  var BUSY = { '0-1': 1, '1-0': 1, '1-3': 1, '2-2': 1, '3-0': 1, '3-1': 1, '4-2': 1, '5-0': 1, '5-1': 1 }

  var T = {
    from: 'No', subject: 'Tēma', run: 'Palaist aģentu', rerun: 'Palaist vēlreiz', own: 'Jūsu pieprasījums', ownSubj: 'Ielīmējiet īrnieka pieprasījumu', idle: 'Gaida', busy: 'Strādā', done: 'Pabeigts',
    sys: { mail: 'E-pasts', listings: 'Sludinājumi', rules: 'Īres noteikumi', calendar: 'Apskašu kalendārs', sheet: 'Applicants.xlsx' },
    sRead: 'Izlasīju pieprasījumu (no: {name})', sMatch: 'Atradu sludinājumu: {id}, {name}', sNoMatch: 'Nevar saprast, par kuru īpašumu ir runa', sLet: '{id} jau ir izīrēts: meklēju līdzīgus', sAlt: 'Atradu līdzīgu: {id}, {name}',
    sFacts: 'Atrasts: {list}', sMissing: 'Trūkst: {list}', sAfford: 'Maksātspēja: ienākumi {income} mēnesī, vajag {need} ({m} × īre)', sAffordOk: 'atbilst', sAffordNo: 'nepietiek, vajadzēs galvotāju',
    sOcc: 'Iedzīvotāji: {n}, {beds} istabu mājoklī atļauts līdz {max}', sSwitch: '{id} neder ({why}): piedāvāju {alt}', sNoFit: 'Neviens mājoklis neder ({why}): nodots jums', sPets: 'Mājdzīvnieki: īpašnieks šeit tos neatļauj', sPetsOk: 'Mājdzīvnieki: īpašnieks tos izskata', sDate: 'Ievākšanās {date}, mājoklis brīvs no: {free}',
    sCal: 'Pārbaudīju apskašu kalendāru: brīvs {s1} un {s2}', sCalNone: 'Šonedēļ nav brīvu apskates laiku', sReply: 'Uzrakstīju atbildi', sSheet: 'Pievienoju pretendentu failā Applicants.xlsx', sAsk: 'Uzrakstīju jautājumus pretendentam',
    facts: { people: 'cilvēki: {n}', income: 'ienākumi {v} mēnesī', move: 'ievākšanās {d}', pets: 'mājdzīvnieks', guarantor: 'galvotājs', student: 'students', job: 'strādā' },
    miss: { people: 'cilvēku skaits', income: 'ienākumi', move: 'ievākšanās datums' },
    rTitle: 'Pretendenta pārbaude', rProperty: 'Īpašums', rRent: 'Īre', rMove: 'Ievākšanās', rPeople: 'Cilvēki', rAfford: 'Maksātspēja', rPets: 'Mājdzīvnieki', rNext: 'Nākamais solis', reply: 'Atbilde pretendentam', to: 'Kam', subj: 'Tēma',
    approve: 'Apstiprināt un nosūtīt', toast: 'Īstā sistēmā tas tagad tiktu nosūtīts.', bookedToast: 'Apskate rezervēta: {slot}. Īstā sistēmā pretendents saņem apstiprinājumu un kalendārs tiek atjaunināts.',
    ok: 'Atbilst', short: 'Trūkst {v} mēnesī', guar: 'Der ar galvotāju', unknown: 'Nav norādīts', petNo: 'Šeit neatļauj', petYes: 'Īpašnieks izskata', none: 'Nav',
    status: { viewing: 'Piedāvāta apskate', booked: 'Apskate rezervēta', questions: 'Gaidām atbildes', alt: 'Piedāvāts cits', refer: 'Jāizlemj jums' },
    next: { viewing: 'Pretendents izvēlas laiku', booked: 'Apskate {slot}', questions: 'Gaidām pretendentu', alt: 'Gaidām pretendentu', refer: 'Jūs izlemjat' },
    head: ['#', 'Pretendents', 'Īpašums', 'Ievākšanās', 'Maksātspēja', 'Statuss', 'Nākamais solis'], empty: 'Pretendentu vēl nav. Palaidiet aģentu ar pieprasījumu.',
    lhead: ['Nr.', 'Īpašums', 'Īre', 'Brīvs no', 'Mājdzīvnieki', 'Statuss'], lAvail: 'Brīvs', lLet: 'Izīrēts', yes: 'Izskata', no: 'Nē',
    calBusy: 'Aizņemts', calFree: 'Brīvs', calProp: 'Piedāvāts', calMine: '{who}', pasteNeed: 'Vispirms ielīmējiet pieprasījuma tekstu.', pcm: 'mēn.',
    hi: 'Labdien, {n}!', sign: '\n\nAr cieņu\n{co}',
    bodyViewing: 'Paldies par interesi: {name} ({id}, {rent} mēnesī). Brīvs no: {free}{dateNote}.\n\n{afford}{pets}Laipni aicinām uz apskati. Brīvie laiki:\n{slots}\n\nVienkārši atbildiet ar sev ērtāko. Ja neder neviens, uzrakstiet dienu un laiku, un mēs atradīsim citu.',
    bodyAlt: 'Paldies par interesi: {old}. Diemžēl tas jau ir izīrēts.\n\nIr pieejams līdzīgs: {name} ({id}, {rent} mēnesī), brīvs no: {free}{petsAlt}. Ja vēlaties apskatīt, brīvie laiki:\n{slots}\n\nVienkārši atbildiet ar sev ērtāko.',
    bodyAsk: 'Paldies par interesi: {name} ({id}, {rent} mēnesī). Lai varētu rezervēt apskati, lūdzu, atsūtiet:\n{qs}\n\nTiklīdz būs atbildes, atsūtīsim apskates laikus.',
    bodyNoMatch: 'Paldies, ka rakstāt. Kurš no mūsu īpašumiem jūs interesē? Atbildiet ar adresi vai numuru (piemēram, RI-204). Šobrīd pieejami:\n{list}',
    bodyPetsNo: 'Diemžēl šī dzīvokļa īpašnieks neatļauj mājdzīvniekus. Toties šeit tos izskata: {alt} ({altId}, {altRent} mēnesī), ja tas jums derētu.\n\n',
    afShort: 'Jāņem vērā: šai īrei mēs prasām mājsaimniecības ienākumus vismaz {need} mēnesī. Ja tie ir mazāki, parasti der galvotājs ar ienākumiem ap {gneed} mēnesī.\n\n',
    dateEarly: ' (nedaudz vēlāk, nekā prasījāt)', occOver: 'Šis mājoklis paredzēts līdz {max} cilvēkiem, tāpēc {n} cilvēkiem varētu labāk derēt: {alt} ({altId}).\n\n',
    q: { people: '- cik cilvēku dzīvos', income: '- mājsaimniecības ienākumi mēnesī (aptuveni)', move: '- kad vēlaties ievākties' },
    msgs: [
      { id: 'e1', fromName: 'Zane Liepiņa', email: 'zane.l@example.com', subj: 'Apskate: 2 istabu dzīvoklis Āgenskalnā', time: '08:14',
        body: 'Labdien! Redzēju sludinājumu par 2 istabu dzīvokli Āgenskalnā. Dzīvosim mēs ar draugu, abi strādājam pilnu slodzi, kopējie ienākumi ir 2600 € mēnesī. Vēlamies ievākties ap nākamā mēneša vidu. Mājdzīvnieku nav. Vai varam sarunāt apskati, vēlams vakarā? Paldies, Zane' },
      { id: 'e2', fromName: 'Mārtiņš Ozols', email: 'martins.o@example.com', subj: 'Vai dzīvoklis Centrā vēl ir brīvs?', time: '09:02',
        body: 'Sveiki, vai 1 istabas dzīvoklis Centrā vēl ir pieejams? Vēlos ievākties cik drīz vien iespējams. Strādāju par programmētāju, alga 2100 € mēnesī. Mārtiņš' },
      { id: 'e3', fromName: 'Ilze Bērziņa', email: 'ilze.b@example.com', subj: 'Par dzīvokli Āgenskalnā', time: '10:27',
        body: 'Labdien, mūs interesē 2 istabu dzīvoklis Āgenskalnā. Esam četru cilvēku ģimene ar nelielu suni. Mūsu ienākumi ir ap 1500 € mēnesī. Vai var apskatīt šonedēļ?' },
      { id: 'e4', fromName: 'Jānis Kalns', email: 'janis.k@example.com', subj: 'Dzīvoklis Teikā', time: '11:45',
        body: 'Sveiki, interesē dzīvoklis Teikā. Vai varu atnākt apskatīt?' }
    ]
  }
  var gbp = new Intl.NumberFormat('lv-LV', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  function fmt(n) { return gbp.format(Math.round(n)) }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m }) }
  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }
  function addDays(n) { var d = new Date(TODAY.getTime()); d.setDate(d.getDate() + n); return d }
  function dateStr(d) { return d.toLocaleDateString('lv-LV', { day: 'numeric', month: 'long' }) }
  function firstName(n) { return String(n).split(/[\s,]+/)[0] }

  var rules = { multiple: 3, guarantors: true }

  // ---- reading the enquiry (income is per month) ----
  var NUM = { divi: 2, divas: 2, divu: 2, 'trīs': 3, 'četri': 4, 'četras': 4, 'četru': 4, pieci: 5, piecas: 5, piecu: 5, 'seši': 6, 'sešu': 6 }
  var N = '(\\d|divi|divas|divu|trīs|četri|četras|četru|pieci|piecas|piecu|seši|sešu)'
  function toNum(v) { return NUM[v.toLowerCase()] || parseInt(v, 10) }
  function readEnquiry(text) {
    var t = text.replace(/\s+/g, ' '), out = { listing: null, people: null, income: null, move: null, pets: false, student: false, guarantor: false, job: false }
    LISTINGS.forEach(function (l) { if (!out.listing && l.kw.test(t)) out.listing = l })
    var p = t.match(new RegExp(N + ' (?:cilvēk|pieaugu|personas|personu|īrniek)', 'i')) || t.match(new RegExp('ģimene(?: no)? ' + N, 'i'))
    if (p) out.people = toNum(p[1])
    else if (/(es un (mans|mana)|mēs ar|kopā ar) (draug|draudzen|vīr|sievu|sieva|partner)|esam pāris/i.test(t)) out.people = 2
    else if (/tikai es|esmu viens|esmu viena|viena pati|viens pats|dzīvošu viens|dzīvošu viena/i.test(t)) out.people = 1
    else if (/(^|[^a-zā-ž])(strādāju|meklēju)/i.test(t) && !/(^|[^a-zā-ž])(mēs|mūsu|esam)([^a-zā-ž]|$)/i.test(t)) out.people = 1
    var inc = t.match(/(?:ienākum|alg|pelnu|pelnām|saņem)[^.€\d]{0,50}(\d[\d ]{2,6})\s*(?:€|eur|eiro)([^.]{0,12})/i)
    if (inc) { var v = parseInt(inc[1].replace(/ /g, ''), 10); if (/gadā/i.test(inc[2]) || v > 12000) v = v / 12; out.income = v }
    if (/cik drīz vien|uzreiz|nekavējoties|asap/i.test(t)) out.move = 0
    else if (/nākam\S* mēneša vid/i.test(t)) out.move = 30 + 15 - TODAY.getDate()
    else if (/nākam\S* mēne/i.test(t)) out.move = Math.max(7, 32 - TODAY.getDate())
    else if (/pēc (\d) nedēļ/i.test(t)) out.move = 7 * parseInt(t.match(/pēc (\d) nedēļ/i)[1], 10)
    else if (/šonedēļ|šajā nedēļā|nākamnedēļ|nākamajā nedēļā/i.test(t)) out.move = 7
    out.pets = /(^|[^a-zā-ž])(suns|suni|sunīti|sunītis|kaķ\S*|mājdzīvniek\S*|trusi\S*)/i.test(t) && !/bez (mājdzīvniek|dzīvniek)|mājdzīvnieku nav|nav mājdzīvnieku/i.test(t)
    out.student = /student/i.test(t)
    out.guarantor = /galvotāj/i.test(t)
    out.job = /strādā|alg|pilnu slodzi/i.test(t)
    out.evening = /vakar|pēc darba/i.test(t)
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
    if (a.pets && !l.pets) r.misfit.push('mājdzīvnieki nav atļauti')
    if (a.people != null && a.people > l.max) r.misfit.push('atļauts līdz ' + l.max + ' cilv.')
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
    var a = r.read, l = r.listing, hi = fill(T.hi, { n: firstName(r.msg.fromName).replace(/is$/, 'i').replace(/š$/, '') }), body
    var slots = (r.slots || []).map(function (k) { return '- ' + slotName(k) }).join('\n')
    if (r.kind === 'nomatch') body = fill(T.bodyNoMatch, { list: LISTINGS.filter(function (x) { return x.status === 'available' }).map(function (x) { return '- ' + x.id + ': ' + x.name + ', ' + fmt(x.rent) + ' mēnesī' }).join('\n') })
    else if (r.kind === 'alt') body = r.alt ? fill(T.bodyAlt, { old: l.name, name: r.alt.name, id: r.alt.id, rent: fmt(r.alt.rent), free: dateStr(addDays(r.alt.avail)), petsAlt: a.pets && r.alt.pets ? ', un īpašnieks izskata mājdzīvniekus' : '', slots: slots }) : fill(T.bodyNoMatch, { list: '' })
    else if (r.kind === 'switch' || r.kind === 'refer') {
      var why = [], al = r.alt
      if (a.pets && !l.pets) why.push('īpašnieks neatļauj mājdzīvniekus')
      if (a.people != null && a.people > l.max) why.push('tas paredzēts līdz ' + l.max + ' cilvēkiem')
      if (!al) body = 'Paldies par interesi: ' + l.name + ' (' + l.id + '). Diemžēl ' + why.join(' un ') + ', tāpēc tas jums nederēs. Pārbaudīsim, vai drīzumā atbrīvosies kas piemērots, un sazināsimies ar jums.'
      else body = 'Paldies par interesi: ' + l.name + ' (' + l.id + '). Diemžēl ' + why.join(' un ') + ', tāpēc tas jums nederēs.\n\n' +
        'Labāk derēs: ' + al.name + ' (' + al.id + ', ' + fmt(al.rent) + ' mēnesī), paredzēts līdz ' + al.max + ' cilvēkiem' + (a.pets ? ', un īpašnieks izskata mājdzīvniekus' : '') + '. Brīvs no: ' + dateStr(addDays(al.avail)) + '.\n\n' +
        (r.afford && r.afford !== 'ok' ? fill(T.afShort, { need: fmt(r.need), gneed: fmt(al.rent * 4) }) : '') +
        'Ja vēlaties apskatīt, brīvie laiki:\n' + slots + '\n\nVienkārši atbildiet ar sev ērtāko.'
    }
    else if (r.kind === 'ask') body = fill(T.bodyAsk, { name: l.name, id: l.id, rent: fmt(l.rent), qs: r.missing.map(function (k) { return T.q[k] }).join('\n') })
    else {
      var afford = r.afford && r.afford !== 'ok' ? fill(T.afShort, { need: fmt(r.need), gneed: fmt(l.rent * 4) }) : ''
      var pets = r.petAlt ? fill(T.bodyPetsNo, { alt: r.petAlt.name, altId: r.petAlt.id, altRent: fmt(r.petAlt.rent) }) : ''
      var occ = r.occAlt ? fill(T.occOver, { max: l.max, n: a.people, alt: r.occAlt.name, altId: r.occAlt.id }) : ''
      var dateNote = a.move != null && a.move < l.avail ? T.dateEarly : ''
      body = fill(T.bodyViewing, { name: l.name, id: l.id, rent: fmt(l.rent), free: dateStr(addDays(l.avail)), dateNote: dateNote, afford: afford, pets: pets + occ, slots: slots || '- (šonedēļ brīvu laiku nav, piedāvāsim nākamnedēļ)' })
      if (r.missing.length) body += '\n\nVēl lūdzam precizēt: ' + r.missing.map(function (k) { return T.miss[k] }).join(' un ') + '.'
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
    if (a.people != null) f.push(fill(T.facts.people, { n: a.people }))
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
      if (a.people != null) s.push(['rules', fill(T.sOcc, { n: a.people, beds: hl.beds, max: hl.max }), a.people <= hl.max ? 'ok' : 'err'])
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
    var k = $('#kpi'); if (k) { k.textContent = ''; [[rows.length, 'Apstrādāti pieprasījumi'], [rows.filter(function (x) { return x.status === 'viewing' || x.status === 'booked' }).length, 'Piedāvātas apskates'], [rows.filter(function (x) { return x.status === 'booked' }).length, 'Rezervētas apskates'], [rows.filter(function (x) { return x.status === 'refer' }).length, 'Vajag jūs']].forEach(function (c) { var d = el('div', 'kpi-chip'); d.appendChild(el('b', null, String(c[0]))); d.appendChild(el('span', null, c[1])); k.appendChild(d) }) }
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
      add(T.rMove, a.move != null ? dateStr(addDays(a.move)) : T.unknown); add(T.rPeople, a.people != null ? String(a.people) + ' (maks. ' + l.max + ')' : T.unknown)
      if (r.kind !== 'alt') add(T.rAfford, r.afford === 'ok' ? T.ok : r.afford === 'guar' ? fill(T.short, { v: fmt(r.need - a.income) }) + '. ' + T.guar : r.afford === 'short' ? fill(T.short, { v: fmt(r.need - a.income) }) : T.unknown)
      add(T.rPets, a.pets ? (l.pets ? T.petYes : T.petNo) : T.none)
      add(T.rNext, T.next[statusOf(r)].replace(' {slot}', ''))
      c.appendChild(dl); resultBody.appendChild(c)
    }
    var card = el('div', 'reply'), h = el('div', 'reply-head'); h.appendChild(el('span', null, T.reply))
    var to = el('span'); to.appendChild(el('b', null, T.to + ': ')); to.appendChild(document.createTextNode(r.msg.email || 'pretendents')); h.appendChild(to)
    var sj = el('span'); sj.appendChild(el('b', null, T.subj + ': ')); sj.appendChild(document.createTextNode('Re: ' + (r.msg.subj || 'jūsu pieprasījums'))); h.appendChild(sj)
    card.appendChild(h); var ta = el('textarea'); ta.readOnly = true; ta.value = replyFor(r); card.appendChild(ta)
    var act = el('div', 'reply-actions'); act.appendChild(btn(T.approve, 'btn-primary', function () { showToast(T.toast) })); card.appendChild(act); resultBody.appendChild(card)
  }
  function run() {
    if (busy) return
    var msg
    if (current < T.msgs.length) msg = T.msgs[current]
    else { var txt = (ownText || '').trim(); if (txt.length < 12) { showToast(T.pasteNeed); return } msg = { id: 'own', fromName: 'Pretendents', email: 'applicant@example.com', subj: 'Jūsu pieprasījums', body: txt } }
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
            rows.push({ id: msg.id, name: msg.fromName, prop: l ? l.id : '-', move: r.read.move != null ? dateStr(addDays(r.read.move)) : T.unknown, afford: r.afford === 'ok' ? T.ok : r.afford ? 'Galvotājs' : T.unknown, status: statusOf(r) })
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
