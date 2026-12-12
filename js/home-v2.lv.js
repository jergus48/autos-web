window.HOME_L10N={"locale":"lv-LV","rx":{"angry":"atmaksa|naudu atpakaļ|reklamā|sūdz|bojāt|salauz|vīlies|vīlusies|nepieņemam|dusmīg|briesmīg|atkal|otrreiz|otro reizi","status":"kur ir|izsekoš|sekošan|vēl nav atnācis|nav atnācis|statuss|piegādes datum|kad atnāks","quote":"piedāvājum|cenu|cik maksā|izmaksas|izmaksa|aptuven|tāme|kotācij","booking":"pierakst|pieraksts|tikšanās|apskate|brīvs|brīva|pārcelt|mainīt laiku|rezervēt","invoice":"rēķin|kvīt|maksājum|samaksāt|apmaksāt","order":"pasūtīj|sūtīt|piegād|piegādāt|vajag|paletes|palete|po[- ]?\\d","thanks":"paldies|ar cieņu|labu dienu|sveiki","units":"paletes|kastes|kaste|gab|vienības|m2|m²|tonnas|kg|prece|detaļas","days":"šodien|rīt|pirmdien|otrdien|trešdien|ceturtdien|piektdien|sestdien|svētdien|nākamnedēļ|šonedēļ|janvār|februār|mart|aprīl|maijā|jūnij|jūlij|august|septembr|oktobr|novembr|decembr","week":"nedēļ","prep":"uz|līdz|no|pie|plkst|vēl|ar","own":"mūsu"}};
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  /* nav background once scrolled */
  const nav = $('.nav');
  const onNav = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onNav, { passive: true }); onNav();

  /* hero window tilts upright as you scroll */
  const tilt = $('#heroTilt'), glow = $('.bg-glow');
  const onTilt = () => {
    const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.7)));
    tilt.style.transform = `rotateX(${26 - 26 * p}deg) translateY(${30 - 50 * p}px) scale(${0.94 + 0.06 * p})`;
    glow.style.transform = `translate(-50%,calc(-50% + ${scrollY * 0.08}px))`;
  };
  addEventListener('scroll', onTilt, { passive: true }); onTilt();

  /* hero console: the agent works through its inbox on a loop */
  (async () => {
    const HM = [
      ["Lasa PO-2291", "Pasūtījums PO-2291 reģistrēts ERP", "Pasūtījums"],
      ["Pārbauda pasūtījumu #8812", "Atbildēja R. Kowalski ar izsekošanu", "Atbildes"],
      ["Lasa INV-5530", "Rēķins INV-5530 ierakstīts", "Rēķini"],
      ["Aprēķina 120 m² grīdu", "Piedāvājums Q-118 gatavs pārskatīšanai", "Piedāvājums"],
    ];
    const mailsEl = $$('.hero-win .mail'), feed = $('#hFeed'), sub = $('#hSub'), stat = $('#hStat'), box = $('#hStatus');
    const KINDS = ['k-order', 'k-reply', 'k-invoice', 'k-quote'];
    mailsEl.forEach(m => {
      const av = document.createElement('span'); av.className = 'av';
      av.textContent = m.querySelector('b').textContent.split(/[\s,.]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
      m.prepend(av);
    });
    let t = 9 * 60 + 13, i = 0;
    for (;;) {
      const [doing, done, kind] = HM[i % HM.length];
      mailsEl.forEach((m, k) => m.classList.toggle('on', k === i % HM.length));
      stat.textContent = "Darbojas"; sub.textContent = doing;
      box.classList.remove('done'); void box.offsetWidth; box.classList.add('run');
      await wait(1600);
      t += 1; const hh = String(Math.floor(t / 60)).padStart(2, '0'), mm = String(t % 60).padStart(2, '0');
      const row = document.createElement('div'); row.className = KINDS[i % HM.length];
      row.innerHTML = `<time>${hh}:${mm}</time><span>${done}</span><em>${kind}</em>`;
      feed.prepend(row); if (feed.children.length > 4) feed.lastElementChild.remove();
      mailsEl[i % HM.length].classList.add('seen');
      stat.textContent = "Gatavs"; sub.textContent = done;
      box.classList.remove('run'); box.classList.add('done');
      await wait(900); i++;
      if (reduced && i > 3) break;
    }
  })();

  /* ---------- story: four chapters driven by scroll ---------- */
  const story = $('.story'), chaps = $$('.chap'), screens = $$('.screen'), bar = $('#storyBar'), title = $('.screen-title');
  const titles = ["Iesūtne", "ERP · Pārdošanas pasūtījums", "Nepieciešams cilvēks", "Rīta pārskats"];
  const pinned = () => matchMedia('(min-width: 981px)').matches;
  let cur = -1;

  const mails = [
    ['09:13:08', 'Baltic Timber', "Pasūtījums PO-2291: 40 paletes", "Pasūtījums", ''],
    ['09:13:21', 'R. Kowalski', "Kur ir mans pasūtījums #8812?", "Jautājums", 'q'],
    ['09:13:40', 'Accounts, Nordline', "Rēķins INV-5530 pievienots", "Rēķini", 'i'],
    ['09:14:02', 'Jonas, Kaunas', "Piedāvājums 120 m² grīdai", "Pieprasījums", 'e'],
    ['09:14:19', 'Nordline', "Pasūtījums: 12 kastes, steidzami", "Pasūtījums", ''],
    ['09:14:33', 'M. Petrov', "Vai varu mainīt piegādes dienu?", "Jautājums", 'q'],
  ];
  let logRun = 0;
  async function playLog() {
    const run = ++logRun, ul = $('.log-list'), rows = $('#inboxRows');
    ul.innerHTML = ''; rows.innerHTML = '';
    for (const [t, from, subj, kind, k] of mails) {
      if (run !== logRun) return;
      const li = document.createElement('li');
      li.innerHTML = `<time>${t}</time><span>${from}</span><span class="lt ${k}">${kind}</span>`;
      ul.prepend(li); if (ul.children.length > 5) ul.lastElementChild.remove();
      const r = document.createElement('div'); r.className = 'sc-row';
      r.innerHTML = `<b>${from}</b><span>${subj}</span><span class="sort ${k}">${kind}</span>`;
      rows.appendChild(r); if (rows.children.length > 7) rows.firstElementChild.remove();
      await wait(900);
    }
  }

  let stepRun = 0;
  async function playSteps() {
    const run = ++stepRun, lis = $$('.step-list li'), bars = $$('.bars i'), n = $('.step-n');
    const fills = $$('.fill'), saved = $('.saved');
    lis.forEach(l => l.className = ''); bars.forEach(b => b.classList.remove('done')); fills.forEach(f => { f.textContent = ''; f.classList.remove('typing'); }); saved.classList.remove('on');
    for (let i = 0; i < lis.length; i++) {
      if (run !== stepRun) return;
      lis[i].className = 'act'; n.textContent = i + 1;
      if (i === 3) { // the order is typed into the ERP screen
        for (const f of fills) {
          f.classList.add('typing');
          for (const ch of f.dataset.v) { if (run !== stepRun) return; f.textContent += ch; await wait(28); }
          f.classList.remove('typing');
        }
        saved.classList.add('on');
      } else await wait(1100);
      lis[i].className = 'done'; bars[i].classList.add('done');
    }
  }

  /* morning report chart: orders, replies, invoices per hour (sums match the report: 37, 52, 19) */
  (() => {
    const box = $('#rpBars'); if (!box) return;
    const hrs = ['22', '23', '00', '01', '02', '03', '04', '05', '06'];
    const o = [5, 6, 3, 2, 2, 2, 3, 6, 8], r = [9, 8, 4, 2, 2, 1, 3, 9, 14], v = [2, 3, 2, 2, 1, 3, 2, 1, 3];
    const tot = hrs.map((_, i) => o[i] + r[i] + v[i]), peak = tot.indexOf(Math.max(...tot));
    box.innerHTML = hrs.map((h, i) => `<div class="rp-col${i === peak ? ' peak' : ''}" style="--t:${tot[i]}">
      ${i === peak ? `<span class="rp-tip">${h}:00 &middot; ${tot[i]} tasks</span>` : ''}
      <div class="rp-bar" style="transition-delay:${i * 60}ms"><i class="rp-seg c3" style="flex:${v[i]}"></i><i class="rp-seg c2" style="flex:${r[i]}"></i><i class="rp-seg c1" style="flex:${o[i]}"></i></div>
      <small>${h}</small></div>`).join('');
  })();

  function countUp() {
    $$('[data-count]').forEach(el => {
      const to = +el.dataset.count, t0 = performance.now(), d = reduced ? 1 : 1400;
      const tick = now => { const p = Math.min(1, (now - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  function setChapter(i) {
    if (i === cur) return; cur = i;
    chaps.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); });
    screens.forEach((s, k) => s.classList.toggle('on', k === i));
    title.textContent = titles[i];
    if (i === 0) playLog();
    if (i === 1) playSteps();
    if (i === 3) countUp();
  }

  function onStory() {
    if (!pinned()) return;
    const r = story.getBoundingClientRect(), total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    bar.style.width = (p * 100) + '%';
    setChapter(Math.min(3, Math.floor(p * 4)));
  }
  addEventListener('scroll', onStory, { passive: true }); addEventListener('resize', onStory);
  onStory();
  // on small screens chapters stack; play each card when it comes into view
  if (!pinned()) {
    const mo = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const i = +e.target.dataset.i; mo.unobserve(e.target);
      if (i === 0) playLog(); if (i === 1) playSteps(); if (i === 3) countUp();
    }), { threshold: .4 });
    chaps.forEach(c => mo.observe(c));
  }

  /* ---------- agent explorer ---------- */
  const AG = {
    orders: { kind: "Aģents", title: "E-pasts un pasūtījumi", desc: "Reģistrē pasūtījumus un rēķinus no jūsu iesūtnes tieši jūsu ERP.", link: '/lv/demo',
      in: ['Baltic Timber', "Sveiki, lūdzu, nosūtiet 40 priedes paletes 1200x800 līdz ceturtdienas rītam. PO-2291."],
      steps: ["E-pasts izlasīts", "Baltic Timber atrasts CRM", "Noliktava pārbaudīta: 40 pieejamas", "PO-2291 reģistrēts ERP", "Apstiprinājums uzrakstīts"],
      out: ["Uz Baltic Timber", "Apstiprināts: 40 paletes ceturtdienas rītā, pasūtījums PO-2291. Paldies!"] },
    service: { kind: "Aģents", title: "Klientu apkalpošana", desc: "Atbild klientiem jebkurā laikā, pamatojoties uz jūsu pašu pasūtījumu datiem.", link: '/lv/demo',
      in: ['R. Kowalski', "Kur ir mans pasūtījums #8812? Tam vajadzētu atnākt šonedēļ."],
      steps: ["Jautājums izlasīts", "Pasūtījums #8812 atrasts", "Piegādes statuss pārbaudīts", "Atbilde ar izsekošanu uzrakstīta"],
      out: ["R. Kowalski", "Jūsu pasūtījums šodien nosūtīts un rīt atnāks. Šeit ir jūsu izsekošanas saite."] },
    docs: { kind: "Aģents", title: "Dokumenti un pārskati", desc: "Sagatavo piedāvājumus, pārskatus un dokumentus, gatavus jūsu pārskatīšanai.", link: '/lv/demo',
      in: ['Jonas, Kaunas', "Vai varat piedāvāt 120 m² ozola grīdu, ieklāta, līdz nākamajam mēnesim?"],
      steps: ["Pieprasījums izlasīts", "Jūsu cenrādis iegūts", "Materiāli un darbs aprēķināti", "Q-118.pdf izveidots"],
      out: ["Jūsu pārskatīšanai", "Q-118.pdf ir gatavs. Apstipriniet to, un tas tiks nosūtīts Jonasam."] },
    sales: { kind: "Aģents", title: "Pārdošana un CRM", desc: "Seko pieprasījumiem un potenciālajiem klientiem, lai neviens nepaliktu bez atbildes.", link: '/lv/demo',
      in: ["Jauns pieprasījums", "Jonass no Kauņas lūdza grīdu 3 istabu dzīvoklim."],
      steps: ["Jonass pievienots CRM", "Pirmais atgādinājums nosūtīts", "Sekots pēc 3 dienām", "Zvans ierakstīts jūsu kalendārā"],
      out: ["Jūsu kalendārs", "Zvans ar Jonasu, Kauņa: otrdien pulksten 10:00. Piezīmes pievienotas."] },
    construction: { kind: "Nozares demo", title: "Būvniecības piedāvājums", desc: "Pārvērst pieprasījuma e-pastu par cenu aprēķinu, jautājumu vai apskati uz vietas.", link: '/lv/demo',
      in: ["Mājas īpašnieks", "Vēlamies vienstāva piebūvi aizmugurē, ap 20 m². Vai varat dot cenu?"],
      steps: ["Pieprasījums izlasīts", "Apvidus pārbaudīts: viens, kuru apkalpojam", "Piebūvēm nepieciešama apskate uz vietas (jūsu noteikums)", "Ieteiktie apskates laiki"],
      out: ["Mājas īpašniekam", "Paldies! Piebūvēm nepieciešama īsa apskate uz vietas. Vai der trešdiena pulksten 9:00 vai piektdiena pulksten 14:00?"] },
    accounting: { kind: "Nozares demo", title: "Mēneša noslēgums", desc: "Lasa klientu dokumentus, pārbauda tos un sagatavo lietu.", link: '/lv/demo',
      in: ["Klienta iesniegums", "14 novembra kvītis un rēķini."],
      steps: ["14 dokumenti izlasīti", "PVN numurs un summas pārbaudītas", "Atrasts dublikāts", "Lieta sagatavota", "Trūkst: piegādātāja rēķina"],
      flag: 4,
      out: ["Klientam", "Viss saņemts, paldies. Viena lieta trūkst: Nordline rēķins no 12. novembra."] },
    lettings: { kind: "Nozares demo", title: "Nekustamais īpašums", desc: "Rezervē apskates un reģistrē remontus no īrnieku un pretendentu ziņojumiem.", link: '/lv/demo',
      in: ["Pretendents", "Vai 2. dzīvoklis Elm Road vēl ir brīvs? Vai varu to apskatīt šonedēļ?"],
      steps: ["Pieprasījums izlasīts", "Sludinājums atrasts", "Kalendārs pārbaudīts", "Apskate rezervēta"],
      out: ["Pretendentam", "Jā, tas ir brīvs. Jūs esat pierakstīts ceturtdien pulksten 17:30. Uz redzēšanos!"] },
    haulage: { kind: "Nozares demo", title: "Pārvadājumu piedāvājums", desc: "Aprēķina kravu cenas no piedāvājumu pieprasījumiem un informē šoferus un klientus.", link: '/lv/demo',
      in: ["Klients", "Paldies par pieprasījumu: 8 paletes, Līdsa uz Bristoli, savākšana pirmdien."],
      steps: ["Pieprasījums izlasīts", "Maršruts un kilometri aprēķināti", "Jūsu tarifs piemērots", "Piedāvājums uzrakstīts"],
      out: ["Klientam", "Piedāvājums: 8 paletes no Līdsas uz Bristoli, savākšana pirmdien. Cena un noteikumi pievienoti."] },
    dental: { kind: "Nozares demo", title: "Zobārsti un optiķi", desc: "Pārvalda pierakstus, izmaiņas un atgādinājumus. Klīniskie jautājumi tiek nodoti zobārstam.", link: '/lv/demo',
      in: ["Pacients", "Vai varu pārcelt manu piektdienas apskati uz nākamo nedēļu? Un man asiņo smaganas."],
      steps: ["Ziņojums izlasīts", "Apskate pārcelta uz otrdienu pulksten 11:20", "Klīnisks jautājums: nodots zobārstam", "Apstiprinājums nosūtīts"],
      flag: 2,
      out: ["Pacientam", "Pārcelts uz otrdienu pulksten 11:20. Zobārsts jums atbildēs par smaganām šodien."] },
  };
  const tabs = $$('.ex-tabs [role=tab]');
  let exRun = 0;
  async function playAgent(key) {
    const a = AG[key], run = ++exRun;
    $('.ex-kind').textContent = a.kind; $('.ex-title').textContent = a.title; $('.ex-desc').textContent = a.desc;
    const link = $('.ex-link'); link.href = a.link; link.firstChild.textContent = a.link.endsWith('/demo') ? "Skatīt visus demo " : "Izmēģināt tiešraides demo ";
    const bin = $('.bubble.in'), bout = $('.bubble.out'), ol = $('.ex-steps ol');
    bin.classList.remove('show'); bout.classList.remove('show');
    bin.innerHTML = `<span class="from">${a.in[0]}</span>${a.in[1]}`;
    bout.innerHTML = `<span class="from">${a.out[0]}</span>${a.out[1]}`;
    ol.innerHTML = a.steps.map(s => `<li><span class="tick"></span>${s}</li>`).join('');
    await wait(150); if (run !== exRun) return; bin.classList.add('show');
    const lis = $$('li', ol);
    for (let i = 0; i < lis.length; i++) {
      await wait(i === 0 ? 600 : 750); if (run !== exRun) return;
      lis[i].className = 'act';
      await wait(650); if (run !== exRun) return;
      lis[i].className = a.flag === i ? 'done warn' : 'done';
    }
    await wait(300); if (run !== exRun) return; bout.classList.add('show');
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.setAttribute('aria-selected', x === t ? 'true' : 'false'));
    playAgent(t.dataset.a);
  }));
  $('.ex-tabs').addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const n = tabs[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); n.click(); e.preventDefault();
  });
  $('.replay').addEventListener('click', () => playAgent($('.ex-tabs [aria-selected=true]').dataset.a));
  const exo = new IntersectionObserver(es => { if (es[0].isIntersecting) { playAgent('orders'); exo.disconnect(); } }, { threshold: .3 });
  exo.observe($('.explorer'));
  // fill the panel right away so it is never empty
  // (steps and messages too, so the panel already has its full height and nothing below it moves when it starts playing)
  (() => {
    const a = AG.orders; $('.ex-desc').textContent = a.desc;
    $('.bubble.in').innerHTML = `<span class="from">${a.in[0]}</span>${a.in[1]}`;
    $('.bubble.out').innerHTML = `<span class="from">${a.out[0]}</span>${a.out[1]}`;
    $('.ex-steps ol').innerHTML = a.steps.map(s => `<li><span class="tick"></span>${s}</li>`).join('');
  })();

  /* bento: each tile runs its loop only while it is on screen */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const looper = (el, step) => {
    let vis = false, running = false;
    const go = async () => { if (running) return; running = true; while (vis) await step(); running = false; };
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(); }, { threshold: .25 }).observe(el);
  };

  /* connected systems: wires from each system to the agent, packets flow in, then out */
  const sys = $('.sys');
  if (sys) {
    const svg = $('.sys-wires', sys), core = $('.core', sys), say = $('.core-say', sys);
    const nodes = Object.fromEntries($$('.node', sys).map(n => [n.dataset.n, n]));
    const NS = 'http://www.w3.org/2000/svg', wires = {};
    const draw = () => {
      const b = sys.getBoundingClientRect(), c = core.getBoundingClientRect(), m = core.parentNode.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
      svg.innerHTML = '';
      // on a phone the columns stack, so the wires run vertically: inputs into the top of the agent, outputs out of the bottom
      const vert = sys.children[1].getBoundingClientRect().bottom <= c.top;
      Object.entries(nodes).forEach(([k, n]) => {
        const r = n.getBoundingClientRect(), left = n.closest('.sys-col') === sys.children[1];
        const p = document.createElementNS(NS, 'path');
        if (vert) {
          const x1 = r.left + r.width / 2 - b.left, y1 = (left ? r.bottom : r.top) - b.top;
          const x2 = c.left + c.width / 2 - b.left, y2 = (left ? c.top : m.bottom) - b.top;
          const my = (y1 + y2) / 2;
          p.setAttribute('d', `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`);
        } else {
          const x1 = (left ? r.right : r.left) - b.left, y1 = r.top + r.height / 2 - b.top;
          const x2 = (left ? c.left : c.right) - b.left, y2 = c.top + c.height / 2 - b.top;
          const mx = (x1 + x2) / 2;
          p.setAttribute('d', `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
        }
        svg.appendChild(p); wires[k] = p;
      });
    };
    draw(); addEventListener('resize', draw); document.fonts && document.fonts.ready.then(draw);
    const travel = (k, reverse, ms = 700) => new Promise(res => {
      const p = wires[k], L = p.getTotalLength(), dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', 3.2); svg.appendChild(dot); p.classList.add('on');
      const t0 = performance.now();
      const f = t => {
        let u = Math.min(1, (t - t0) / ms); u = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const pt = p.getPointAtLength((reverse ? u : 1 - u) * L);
        dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
        if (u < 1) requestAnimationFrame(f); else { dot.remove(); setTimeout(() => p.classList.remove('on'), 300); res(); }
      };
      requestAnimationFrame(f);
    });
    const hit = async k => { nodes[k].classList.add('hit'); await sleep(700); nodes[k].classList.remove('hit'); };
    const tell = async t => { say.classList.add('fade'); await sleep(250); say.textContent = t; say.classList.remove('fade'); };
    const jobs = [
      { from: 'inbox', read: "lasa pasūtījuma vēstuli", to: ['erp', 'acc'], write: "reģistrē pasūtījumu, rēķinu" },
      { from: 'sheets', read: "pārbauda cenrādi", to: ['crm'], write: "atjauno klientu" },
      { from: 'inbox', read: "lasa jaunu pieprasījumu", to: ['crm', 'erp'], write: "reģistrē potenciālo klientu, pasūtījumu" }
    ];
    let j = 0;
    // every wire starts at its system and ends at the agent: travel(k, true) runs in, travel(k, false) runs out
    looper(sys, async () => {
      const job = jobs[j++ % jobs.length];
      hit(job.from); tell(job.read);
      await travel(job.from, true);
      core.classList.add('busy'); await sleep(650); core.classList.remove('busy');
      tell(job.write);
      await Promise.all(job.to.map((k, i) => sleep(i * 160).then(() => travel(k, false)).then(() => hit(k))));
      await sleep(500); tell("gaida darbu"); await sleep(1300);
    });
  }

  /* rules: each incoming task is checked rule by rule */
  const rules = $('.rules');
  if (rules) {
    const item = $('.r-item', rules), what = $('.r-what', rules), rs = $$('.rule', rules), out = $('.r-out span', rules);
    const cases = [
      { t: "Piedāvājums · 4 200 € · Viļņa", stop: -1, o: "Apstrādāts pats" },
      { t: "Piedāvājums · 22 400 € · Kauņa", stop: 0, o: "Nodots cilvēkam" },
      { t: "Pasūtījums · 1 150 € · Rīga", stop: -1, o: "Apstrādāts pats" },
      { t: "Jauns klients · 3 900 € · Viļņa", stop: 2, o: "Zvans rezervēts jums" }
    ];
    let c = 0;
    looper(rules, async () => {
      const k = cases[c++ % cases.length];
      item.classList.add('swap'); out.classList.remove('on'); rs.forEach(r => r.className = 'rule');
      await sleep(350); what.textContent = k.t; item.classList.remove('swap'); await sleep(500);
      for (let i = 0; i < rs.length; i++) {
        rs[i].classList.add('chk'); await sleep(560); rs[i].classList.remove('chk');
        if (i === k.stop) { rs[i].classList.add('stop'); break; }
        rs[i].classList.add('ok');
      }
      out.textContent = (k.stop < 0 ? '✓ ' : '→ ') + k.o;
      out.className = k.stop < 0 ? 'go' : 'handoff';
      await sleep(30); out.classList.add('on'); await sleep(2200);
    });
  }

  /* step log: lines type in one by one and scroll up */
  const list = $('.tr-list');
  if (list) {
    const ev = [
      ['email', "E-pasts no Baltic Timber izlasīts"], ['crm', "Klients #4471 atrasts", "tā pati adrese kā pēdējiem 12 pasūtījumiem"],
      ['erp', "PO-2291 reģistrēts, 6 rindas"], ['check', "Cenas atbilst cenrādim v14"], ['email', "Apstiprinājums nosūtīts"],
      ['email', "E-pasts no Nordline izlasīts"], ['rule', "Piedāvājums virs 15 000 €", "nodots Annai, kā nosaka jūsu noteikumi"],
      ['acc', "Rēķins INV-0832 ierakstīts"], ['email', "Atbildēts: piegāde ceturtdien"]
    ];
    let e = 0, sec = 9 * 3600 + 13 * 60 + 5;
    const fmt = s => [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    // a few earlier lines so the log is never empty
    [['email', "E-pasts no Kauno Statyba izlasīts"], ['erp', "PO-2290 reģistrēts, 3 rindas"], ['email', "Apstiprinājums nosūtīts"]].forEach(([tag, txt], i) => {
      const li = document.createElement('li');
      li.innerHTML = `<time>${fmt(sec - 40 + i * 9)}</time><em>${tag}</em><span class="txt">${txt}</span>`;
      li.style.animation = 'none'; list.appendChild(li);
    });
    looper(list, async () => {
      const [tag, txt, why] = ev[e++ % ev.length];
      sec += 2 + Math.floor(Math.random() * 4);
      $$('li', list).forEach(l => l.classList.remove('now', 'typing'));
      const li = document.createElement('li'); li.className = 'now typing';
      li.innerHTML = `<time>${fmt(sec)}</time><em>${tag}</em><span class="txt"></span>`;
      list.appendChild(li);
      while (list.children.length > 7) list.firstElementChild.remove();
      const span = $('.txt', li);
      for (let i = 1; i <= txt.length; i++) { span.textContent = txt.slice(0, i); await sleep(22); }
      li.classList.remove('typing');
      if (why) { const w = document.createElement('span'); w.className = 'why'; w.textContent = '↳ ' + why; li.appendChild(w); }
      await sleep(why ? 1500 : 900);
    });
  }

  /* work rail: arrows, counter, progress, edge fades, drag to scroll */
  const rail = $('.work-rail');
  if (rail) {
    const wrap = $('.work-wrap'), prev = $('.wn.prev'), next = $('.wn.next'), bar = $('.work-prog i'), cnt = $('.work-count b');
    const cards = $$('.wk', rail);
    const step = () => cards[0].getBoundingClientRect().width + 16;
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth, x = rail.scrollLeft;
      wrap.classList.toggle('at-start', x < 4); wrap.classList.toggle('at-end', x > max - 4);
      prev.disabled = x < 4; next.disabled = x > max - 4;
      const vis = rail.clientWidth / rail.scrollWidth;
      bar.style.width = vis * 100 + '%';
      bar.style.transform = `translateX(${max ? (x / max) * (1 / vis - 1) * 100 : 0}%)`;
      cnt.textContent = String(Math.min(cards.length, Math.round(x / step()) + 1)).padStart(2, '0');
    };
    rail.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
    prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
    rail.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowRight') { next.click(); ev.preventDefault(); }
      if (ev.key === 'ArrowLeft') { prev.click(); ev.preventDefault(); }
    });
    let sx = 0, sl = 0, down = false, moved = false;
    rail.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') return; down = true; moved = false; sx = ev.clientX; sl = rail.scrollLeft; });
    addEventListener('pointermove', ev => {
      if (!down) return;
      const dx = ev.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; rail.classList.add('drag'); }
      if (moved) rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (moved) {
        const x = rail.scrollLeft; rail.classList.remove('drag');
        rail.scrollLeft = x; rail.scrollTo({ left: Math.round(x / step()) * step(), behavior: 'smooth' });
      }
    });
  }
})();

/* ================= v2.1 additions ================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

  /* headline words rise one by one */
  const kin = $('.kin');
  $$('.w', kin).forEach((w, i) => w.style.transitionDelay = (0.12 + i * 0.09) + 's');
  requestAnimationFrame(() => requestAnimationFrame(() => kin.classList.add('go')));

  /* page spotlight + glow cards follow the pointer */
  $$('.tile, .wk, .ex-panel, .card, .calc, .st').forEach(el => el.classList.add('glow'));
  if (fine) {
    addEventListener('pointermove', e => {
      document.body.style.setProperty('--mx', e.clientX + 'px');
      document.body.style.setProperty('--my', e.clientY + 'px');
      const g = e.target.closest && e.target.closest('.glow');
      if (g) { const r = g.getBoundingClientRect(); g.style.setProperty('--gx', (e.clientX - r.left) + 'px'); g.style.setProperty('--gy', (e.clientY - r.top) + 'px'); }
    }, { passive: true });
    /* buttons lean towards the pointer */
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px,${(e.clientY - r.top - r.height / 2) * .2 - 2}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* chapter rail: shows where you are, click to jump */
  const story = $('.story'), railBtns = $$('.rail button'), chaps = $$('.chap');
  const syncRail = () => { const i = chaps.findIndex(c => c.classList.contains('on')); railBtns.forEach((b, k) => b.classList.toggle('on', k === i)); };
  addEventListener('scroll', syncRail, { passive: true }); syncRail();
  // labels only when the whole label fits in the empty gutter left of the story content
  const railEl = $('.rail'), grid = $('.chapters');
  const fitRail = () => {
    if (!railEl || !grid) return;
    railEl.classList.add('roomy');
    const widest = Math.max(...railBtns.map(b => b.getBoundingClientRect().left + b.scrollWidth));
    railEl.classList.toggle('roomy', widest + 24 < grid.getBoundingClientRect().left);
  };
  fitRail(); addEventListener('resize', fitRail); document.fonts && document.fonts.ready.then(fitRail);
  railBtns.forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.go, total = story.offsetHeight - innerHeight;
    scrollTo({ top: story.offsetTop + total * (i + 0.5) / 4, behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* explorer: rules and tools for each agent */
  const RT = {
    orders: { alone: ["Reģistrēt pasūtījumus no zināmiem klientiem", "Pārbaudīt noliktavu pirms apstiprināšanas", "Ierakstīt piegādātāju rēķinus, kas atbilst pasūtījumam", "Nosūtīt apstiprinājuma e-pastu"], hand: ["Jauns klients vai neparasts daudzums", "Trūkstoša adrese vai pasūtījuma numurs", "Rēķina summas, kas nesakrīt"], tools: [["Iesūtne", "Outlook vai Gmail"], ['ERP', "pasūtījumi un noliktava"], ['CRM', "klientu konti"], ["Grāmatvedība", 'invoices']] },
    service: { alone: ["Atbildēt uz jautājumiem par pasūtījuma atrašanās vietu", "Nosūtīt izsekošanas saites", "Mainīt piegādes dienas jūsu noteikumu ietvaros"], hand: ["Sūdzības un atmaksas", "Dusmīgi vai nemierīgi klienti", "Viss, ko tas neatrod jūsu datos"], tools: [["Iesūtne", "atbalsta e-pasti"], ["Pasūtījums", "statuss un vēsture"], ["Kurjers", 'tracking'], ["Palīdzības centrs", "jūsu atbildes"]] },
    docs: { alone: ["Veidot piedāvājumu melnrakstus no jūsu cenrāža", "Aizpildīt pārskatu veidnes", "Nosaukt un arhivēt dokumentus"], hand: ["Cenas ārpus cenrāža", "Viss, kas tiek nosūtīts klientam", "Neparasti vai lieli darbi"], tools: [["Cenrādis", 'spreadsheet'], ["Veidnes", "Word vai PDF"], ["Glabāšana", "Drive vai SharePoint"], ["Iesūtne", 'requests']] },
    sales: { alone: ["Reģistrēt jaunus pieprasījumus CRM", "Nosūtīt atgādinājumus pēc grafika", "Piedāvāt brīvos kalendāra laikus"], hand: ["Cenas un sarunas", "Atbildes, kam nepieciešams spriedums", "Atdzisuši potenciālie klienti"], tools: [['CRM', "potenciālie klienti un darījumi"], ["Iesūtne", 'enquiries'], ["Kalendārs", 'meetings'], ["Tīmekļa vietnes veidlapa", "jauni potenciālie klienti"]] },
    construction: { alone: ["Noteikt cenas maziem darbiem pēc cenrāža", "Pieprasīt trūkstošos izmērus", "Rezervēt apskati uz vietas"], hand: ["Piedāvājumi virs 15 000 €", "Apvidi, ko neapkalpojam", "Piebūves un konstrukciju darbi"], tools: [["Iesūtne", 'enquiries'], ["Cenrādis", 'rates'], ["Kalendārs", "apskates uz vietas"], ["Piedāvājumi", 'PDF']] },
    accounting: { alone: ["Lasīt rēķinus un kvītis", "Pārbaudīt PVN numurus un summas", "Sagatavot lietu", "Pieprasīt klientiem trūkstošos dokumentus"], hand: ["Dublikāti un neparastas summas", "Viss, kam nepieciešams spriedums", "Nodokļu konsultāciju jautājumi"], tools: [["Klientu iesniegumi", "e-pasts vai portāls"], ["Grāmatvedība", 'journal'], ["PVN pārbaude", 'registry'], ["Pārskati", 'month-end']] },
    lettings: { alone: ["Atbildēt uz jautājumiem par sludinājumiem", "Reģistrēt apskates kalendārā", "Reģistrēt remontu pieteikumus"], hand: ["Piedāvājumi un sarunas", "Ārkārtas situācijas un drošības problēmas", "Īres strīdi"], tools: [["Iesūtne", "portāla pieprasījumi"], ["Sludinājumi", "Jūsu īpašumi"], ["Kalendārs", 'viewings'], ["Amatnieki", 'repairs']] },
    haulage: { alone: ["Noteikt kravu cenas pēc jūsu tarifa", "Nosūtīt piedāvājumus", "Informēt klientus par piegādes termiņiem"], hand: ["Neparastas kravas un bīstamas preces", "Cenas ārpus tarifa", "Kavējumi un sūdzības"], tools: [["Iesūtne", "piedāvājumu pieprasījumi"], ["Tarifs", 'spreadsheet'], ["Maršruti", "kilometri un laiki"], ["Šoferi", 'updates']] },
    dental: { alone: ["Rezervēt, pārcelt un atcelt laikus", "Nosūtīt atgādinājumus un uzaicinājumus", "Atbildēt par darba laikiem un cenām"], hand: ["Visi klīniskie jautājumi, vienmēr", "Sāpes vai steidzami gadījumi", "Sūdzības"], tools: [["Pieraksts", "Klīnikas kalendārs"], ["SMS un e-pasts", 'reminders'], ["Cenrādis", 'treatments'], ["Iesūtne", 'patients']] },
  };
  const views = $$('.ex-views button'), ind = $('.ex-views-ind');
  const moveInd = () => { const b = $('.ex-views button.on'); if (!b) return; ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; };
  const curKey = () => $('.ex-tabs [aria-selected=true]').dataset.a;
  function fillRules() {
    const d = RT[curKey()];
    $('.r-alone').innerHTML = d.alone.map((t, i) => `<li style="animation-delay:${i * .06}s">${t}</li>`).join('');
    $('.r-hand').innerHTML = d.hand.map((t, i) => `<li style="animation-delay:${.1 + i * .06}s">${t}</li>`).join('');
  }
  function fillTools() {
    const d = RT[curKey()], box = $('.tm-nodes'), n = d.tools.length;
    const pos = d.tools.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n + Math.PI / n; return [50 + Math.cos(a) * 36, 50 + Math.sin(a) * 40]; });
    box.innerHTML = `<svg><circle cx="50%" cy="50%" r="96"/><circle class="r2" cx="50%" cy="50%" r="150"/>${pos.map(([x, y], i) => `<line x1="50%" y1="50%" x2="${x}%" y2="${y}%"/><line class="pulse${i % 2 ? ' back' : ''}" style="animation-delay:${i * .55}s" x1="50%" y1="50%" x2="${x}%" y2="${y}%"/>`).join('')}</svg>` +
      d.tools.map(([t, s], i) => `<div class="tm-node" style="left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:${i * .08}s"><span class="tm-ic" aria-hidden="true">${t.charAt(0)}</span><span class="tm-t">${t}<small>${s}</small></span></div>`).join('');
  }
  function showView(v) {
    views.forEach(b => b.classList.toggle('on', b.dataset.v === v));
    $$('.ex-view').forEach(x => x.classList.toggle('on', x.dataset.view === v));
    if (v === 'rules') fillRules();
    if (v === 'tools') fillTools();
    moveInd();
  }
  views.forEach(b => b.addEventListener('click', () => showView(b.dataset.v)));
  $$('.ex-tabs [role=tab]').forEach(t => t.addEventListener('click', () => {
    const v = $('.ex-views button.on').dataset.v;
    if (v === 'rules') fillRules(); if (v === 'tools') fillTools();
  }));
  addEventListener('resize', moveInd); setTimeout(moveInd, 300);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { moveInd(); o.disconnect(); } }).observe($('.explorer'));

  /* try your own message: a small rule-based reader, all in the browser.
     Keyword patterns (RX) and every sentence below are replaced per language at build time. */
  const L = Object.assign({ locale: 'en-GB' }, window.HOME_L10N);
  const RX = Object.assign({
    angry: 'refund|complain|damaged|disappoint|unacceptable|angry|terrible|again|second time',
    status: 'where is|track|not arrived|hasn.?t arrived|status of|delivery date',
    quote: 'quote|price|how much|estimate|cost',
    booking: 'book|viewing|appointment|visit|reschedul|available',
    invoice: 'invoice|receipt|payment|paid',
    order: 'order|send|deliver|need|pallets?|supply|po[- ]?\\d',
    thanks: 'thanks|regards|cheers|best|thank you',
    units: 'pallets?|boxes|crates|units|pcs|pieces|m2|m²|sq ?m|tonnes?|kg|items?',
    days: 'today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|this week|january|february|march|april|may|june|july|august|september|october|november|december',
    week: 'week',
    prep: 'to|in|at',
    own: 'our'
  }, L.rx);
  const re = (p, fl = 'iu') => new RegExp(p, fl);
  const f = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] == null ? '' : o[k]));
  const num = n => n.toLocaleString(L.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const EG = [
    "Sveiki, vai varat līdz piektdienai nosūtīt 25 paletes uz mūsu noliktavu Līdsā? PO-4410. Paldies, Sāra",
    "Sveiki, kur ir pasūtījums #9921? Tam vajadzēja atnākt otrdien. Marks",
    "Vai varat piedāvāt 80 m² lamināta grīdu, ieklātu, līdz martam? Ar cieņu, Anna",
    "Sveiki, vēlos rezervēt 2. dzīvokļa Elm Road apskati sestdien. Toms",
    "Šī ir otrā reize, kad mana piegāde atnāk bojāta. Vēlos naudu atpakaļ. Ļoti vīlusies. Lisa",
  ];
  $$('.try-eg button').forEach(b => b.addEventListener('click', () => { $('#tryIn').value = EG[+b.dataset.eg]; run(); }));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function read(t) {
    const cap = m => (m && /^\p{Lu}/u.test(m[1]) ? m[1] : undefined);
    const name = cap(t.match(re('(?:' + RX.thanks + ')[,!.]?\\s+(\\p{L}+)'))) || (t.match(/\n\s*(\p{Lu}\p{Ll}+)\s*$/u) || [])[1] || (t.match(/[.!]\s+(\p{Lu}\p{Ll}+)\s*$/u) || [])[1];
    const qty = t.match(re('(\\d+(?:[.,]\\d+)?)\\s*((?:' + RX.units + ')\\p{L}*)')) || [];
    const ref = (t.match(/(PO[- ]?\d+|#\d+|INV[- ]?\d+)/i) || [])[1];
    const day = (t.match(re('(?<![\\p{L}])((?:' + RX.days + ')\\p{L}*)')) || [])[1];
    let place = (t.match(re('(?<![\\p{L}])(?:' + RX.prep + ')\\s+(?:(?:' + RX.own + ')\\s+)?(\\p{Lu}\\p{Ll}+)', 'u')) || [])[1];
    if (place && re('^(?:' + RX.days + ')$').test(place)) place = null;
    const low = t.toLowerCase();
    let intent = 'general';
    if (re(RX.angry).test(low)) intent = 'complaint';
    else if (re(RX.status).test(low)) intent = 'status';
    else if (re(RX.quote).test(low)) intent = 'quote';
    else if (re(RX.booking).test(low)) intent = 'booking';
    else if (re(RX.invoice).test(low)) intent = 'invoice';
    else if (re(RX.order).test(low)) intent = 'order';
    return { name, qty: qty[1] ? qty[1] + ' ' + qty[2] : null, ref, day, place, intent };
  }
  const LABEL = { order: "Jauns pasūtījums", status: "Pasūtījuma statuss", quote: "Piedāvājuma pieprasījums", booking: "Pieraksts", invoice: "Rēķini", complaint: "Sūdzība", general: "Vispārīgs jautājums" };
  // returns [steps, index of the step that needs a person (-1 = none), reply]
  function plan(r) {
    const v = { ...r, REF: r.ref ? r.ref.toUpperCase() : '' };
    const hi = r.name ? f("Sveiki, {name},", v) : "Sveiki,";
    if (r.intent === 'order') {
      const body = ["paldies, jūsu pasūtījums ir apstiprināts."];
      if (r.qty) body.push(f("Daudzums: {qty}.", v));
      if (r.place) body.push(f("Piegādāt uz: {place}.", v));
      if (r.day) body.push(f("Kad: {day}.", v));
      if (r.ref) body.push(f("Atsauce: {REF}.", v));
      return [[r.qty ? f("Pasūtījums izlasīts: {qty}", v) : "Pasūtījums izlasīts", "Klients atrasts CRM",
        r.qty ? f("Noliktava pārbaudīta {qty}", v) : "Trūkst daudzuma: jautā klientam",
        r.ref ? f("{REF} reģistrēts ERP", v) : "Pasūtījums reģistrēts ERP", "Apstiprinājums uzrakstīts"], r.qty ? -1 : 2, hi + '\n' + body.join(' ')];
    }
    if (r.intent === 'status') {
      return [["Jautājums izlasīts", r.ref ? f("Pasūtījums {ref} atrasts", v) : "Klienta pēdējais pasūtījums atrasts", "Piegādes statuss pārbaudīts", "Atbilde ar izsekošanu uzrakstīta"], -1,
        hi + '\n' + (r.ref ? f("Jūsu pasūtījums {ref} ir ceļā un atnāks rīt. Šeit ir jūsu izsekošanas saite.", v) : "Jūsu pasūtījums ir ceļā un atnāks rīt. Šeit ir jūsu izsekošanas saite.")];
    }
    if (r.intent === 'quote') {
      return [[r.qty ? f("Pieprasījums izlasīts: {qty}", v) : "Pieprasījums izlasīts", "Jūsu cenrādis iegūts", r.qty ? "Materiāli un darbs aprēķināti" : "Trūkst izmēru: jautā pēc izmēriem", "Piedāvājums gatavs jūsu pārskatīšanai"], r.qty ? -1 : 2,
        r.qty ? f("Jūsu pārskatīšanai:\npiedāvājums {qty} ir gatavs. Apstipriniet to, lai nosūtītu.", v) : hi + "\nLūdzu, piedāvājumu. Vai varat nosūtīt platību m² un adresi?"];
    }
    if (r.intent === 'booking') {
      const when = !r.day ? "Ceturtdien" : re(RX.week).test(r.day) ? f("Otrdien, {day}", v) : r.day;
      return [["Pieprasījums izlasīts", "Saistīts ar sludinājumu vai pakalpojumu", r.day ? f("Kalendārs pārbaudīts {day}", v) : "Kalendārs pārbaudīts brīvajiem laikiem", "Rezervēts un apstiprinājums nosūtīts"], -1,
        hi + '\n' + f("Jūs esat pierakstīts {when} pulksten 11:00. Atbildiet, ja vajag citu laiku.", { when })];
    }
    if (r.intent === 'invoice') {
      return [["Dokuments izlasīts", "Piegādātājs un PVN numurs pārbaudīti", "Saistīts ar pasūtījumu", "Ierakstīts grāmatvedībā"], -1,
        r.ref ? f("Ierakstīts:\nrēķins {REF} piesaistīts pasūtījumam un ierakstīts. Jums nav nekas jādara.", v) : "Ierakstīts:\nrēķins piesaistīts pasūtījumam un ierakstīts. Jums nav nekas jādara."];
    }
    if (r.intent === 'complaint') {
      return [["Ziņojums izlasīts", "Sūdzība identificēta", "Pasūtījuma vēsture iegūta", "Nodots cilvēkam ar kopsavilkumu"], 3,
        f("Jūsu komandai:\n{who} ir neapmierināts un vēlas naudu atpakaļ. Pievienota pasūtījumu vēsture un atbildes melnraksts. Nav atbildēts automātiski.", { who: r.name || "Klients" })];
    }
    return [["Ziņojums izlasīts", "Jūsu atbildes pārmeklētas", "Nav pārliecināts: atbildes melnraksts cilvēkam"], 2,
      "Gaida cilvēku:\naģents ir uzrakstījis atbildes melnrakstu, bet nesūta to, kamēr kāds to nav pārskatījis."];
  }
  let tr = 0;
  async function run() {
    const t = $('#tryIn').value.trim() || EG[0]; if (!$('#tryIn').value.trim()) $('#tryIn').value = t;
    const r = read(t), [steps, warnAt, reply] = plan(r), id = ++tr;
    const chips = [`<span>${LABEL[r.intent]}</span>`];
    if (r.name) chips.push(`<span class="k">${esc(f("vārds: {v}", { v: r.name }))}</span>`);
    if (r.qty) chips.push(`<span class="k">${esc(r.qty)}</span>`);
    if (r.ref) chips.push(`<span class="k">${esc(f("atsauce: {v}", { v: r.ref }))}</span>`);
    if (r.day) chips.push(`<span class="k">${esc(f("kad: {v}", { v: r.day }))}</span>`);
    if (r.place) chips.push(`<span class="k">${esc(f("vieta: {v}", { v: r.place }))}</span>`);
    $('.try-intent').innerHTML = chips.join('');
    const ol = $('.try-steps'), out = $('.try-reply');
    ol.innerHTML = steps.map(s => `<li><span class="tick"></span>${esc(s)}</li>`).join('');
    out.classList.remove('show'); out.textContent = '';
    const lis = $$('li', ol);
    for (let i = 0; i < lis.length; i++) {
      await wait(450); if (id !== tr) return; lis[i].className = 'act';
      await wait(550); if (id !== tr) return; lis[i].className = i === warnAt ? 'done warn' : 'done';
    }
    out.textContent = reply; out.classList.add('show');
  }
  $('#tryGo').addEventListener('click', run);
  $('#tryIn').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run(); });

  /* savings calculator */
  const ins = ['cMsgs', 'cMin', 'cShare', 'cDays'].map(id => $('#' + id));
  const shown = { h: 0 };
  function calc() {
    const [m, mi, sh, d] = ins.map(i => +i.value);
    ins.forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'));
    $('#vMsgs').textContent = m; $('#vMin').textContent = mi; $('#vShare').textContent = sh + '%'; $('#vDays').textContent = d;
    const perDay = m * mi * sh / 100 / 60, month = perDay * d, fte = month / 160;
    $('#oDay').textContent = num(perDay); $('#oFte').textContent = num(fte);
    $('#oBar').style.width = Math.min(100, fte / 3 * 100) + '%';
    $('#oFormula').textContent = f("{m} x {mi} min x {sh} % x {d} dienas / 60 = {h} st. Pilna slodze = 160 st. mēnesī.", { m, mi, sh, d, h: Math.round(month) });
    const from = shown.h, to = Math.round(month), t0 = performance.now();
    const tick = now => { const p = Math.min(1, (now - t0) / 500); shown.h = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); $('#oHours').textContent = shown.h; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  ins.forEach(i => i.addEventListener('input', calc)); calc();
})();
/* needs-a-person card: edit the draft reply, send it, show it again */
(() => {
  const card = document.getElementById('ask'); if (!card) return;
  const q = s => card.querySelector(s);
  const draft = q('.ask-draft'), open = q('.ask-open'), sent = q('.ask-sent');
  const sendB = q('[data-ask=send]'), editB = q('[data-ask=edit]'), head = q('.ask-h'), tag = q('.tag'), dot = q('.dot');
  const orig = { text: draft.textContent, send: sendB.textContent, edit: editB.textContent, head: head.textContent, tag: tag.textContent };
  const L = { save: "Saglabāt", sending: "Sūta…", clear: "Viss kārtībā", none: "0 jautājumu" };
  let editing = false;
  const stopEdit = () => {
    editing = false; draft.contentEditable = 'false'; editB.textContent = orig.edit;
    if (!draft.textContent.trim()) draft.textContent = orig.text;
  };
  const startEdit = () => {
    editing = true; draft.contentEditable = 'true'; editB.textContent = L.save; draft.focus();
    const r = document.createRange(); r.selectNodeContents(draft); r.collapse(false);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  };
  editB.addEventListener('click', () => (editing ? stopEdit() : startEdit()));
  draft.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); stopEdit(); }
    if (e.key === 'Escape') { draft.textContent = orig.text; stopEdit(); }
  });
  // pasted text stays plain
  draft.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  sendB.addEventListener('click', () => {
    if (editing) stopEdit();
    sendB.disabled = editB.disabled = true; sendB.classList.add('busy'); sendB.textContent = L.sending;
    setTimeout(() => {
      q('.ask-sent-txt').textContent = draft.textContent.trim();
      open.hidden = true; sent.hidden = false;
      card.classList.add('sent'); dot.classList.remove('amber'); head.textContent = L.clear; tag.textContent = L.none;
      sendB.classList.remove('busy'); sendB.textContent = orig.send; sendB.disabled = editB.disabled = false;
    }, 900);
  });
  q('[data-ask=reset]').addEventListener('click', () => {
    draft.textContent = orig.text; sent.hidden = true; open.hidden = false;
    card.classList.remove('sent'); dot.classList.add('amber'); head.textContent = orig.head; tag.textContent = orig.tag;
  });
})();

/* ?static shows every section at once (used for screenshots) */
if (/[?&]static\b/.test(location.search)) {
  document.documentElement.style.scrollBehavior = 'auto';
  document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
  if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); if (t) scrollTo(0, t.getBoundingClientRect().top + scrollY - 70); }, 60);
}

/* picking a language sticks: the first-visit redirect only runs while no swx_geo cookie is set */
document.querySelectorAll('.langs a').forEach(a => a.addEventListener('click', () => {
  document.cookie = 'swx_geo=1; max-age=31536000; path=/; SameSite=Lax';
}));
