window.HOME_L10N={"locale":"sv-SE","rx":{"angry":"återbetal|pengarna tillbaka|reklamat|klag|skadad|trasig|besviken|oacceptabel|arg|hemsk|igen|andra gången","status":"var är|spår|spårning|inte kommit|har inte kommit|status|leveransdatum|när kommer","quote":"offert|pris|hur mycket|kostar|kostnad|uppskattning|prisförslag","booking":"boka|bokning|tid|visning|ledig|avtala|flytta|ändra tid","invoice":"faktura|kvitto|betalning|betald","order":"beställ|skicka|leverera|leverans|behöver|pall|pallar|palle|po[- ]?\\d","thanks":"tack|vänlig hälsning|med vänliga hälsningar|hälsningar|ha en fin","units":"pall|låda|lådor|st|enheter|m2|m²|ton|kg|artikel|delar","days":"idag|imorgon|måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|nästa vecka|denna vecka|januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december","week":"vecka","prep":"till|i|på|vid|från|hos","own":"vår|vårt|våra"}};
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
      ["Läser PO-2291", "Order PO-2291 inlagd i ERP", "Order"],
      ["Kontrollerar order #8812", "Svarade R. Kowalski med spårning", "Svar"],
      ["Läser INV-5530", "Faktura INV-5530 bokförd", "Faktura"],
      ["Beräknar 120 m² golv", "Offert Q-118 klar för granskning", "Offert"],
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
      stat.textContent = "Kör"; sub.textContent = doing;
      box.classList.remove('done'); void box.offsetWidth; box.classList.add('run');
      await wait(1600);
      t += 1; const hh = String(Math.floor(t / 60)).padStart(2, '0'), mm = String(t % 60).padStart(2, '0');
      const row = document.createElement('div'); row.className = KINDS[i % HM.length];
      row.innerHTML = `<time>${hh}:${mm}</time><span>${done}</span><em>${kind}</em>`;
      feed.prepend(row); if (feed.children.length > 4) feed.lastElementChild.remove();
      mailsEl[i % HM.length].classList.add('seen');
      stat.textContent = "Klart"; sub.textContent = done;
      box.classList.remove('run'); box.classList.add('done');
      await wait(900); i++;
      if (reduced && i > 3) break;
    }
  })();

  /* ---------- story: four chapters driven by scroll ---------- */
  const story = $('.story'), chaps = $$('.chap'), screens = $$('.screen'), bar = $('#storyBar'), title = $('.screen-title');
  const titles = ["Inkorg", "ERP · Försäljningsorder", "Behöver en person", "Morgonrapport"];
  const pinned = () => matchMedia('(min-width: 981px)').matches;
  let cur = -1;

  const mails = [
    ['09:13:08', 'Baltic Timber', "Order PO-2291: 40 pallar", "Order", ''],
    ['09:13:21', 'R. Kowalski', "Var är min order #8812?", "Fråga", 'q'],
    ['09:13:40', 'Accounts, Nordline', "Faktura INV-5530 bifogad", "Faktura", 'i'],
    ['09:14:02', 'Jonas, Kaunas', "Offert för 120 m² golv", "Förfrågan", 'e'],
    ['09:14:19', 'Nordline', "Order: 12 lådor, brådskande", "Order", ''],
    ['09:14:33', 'M. Petrov', "Kan jag ändra leveransdagen?", "Fråga", 'q'],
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
    orders: { kind: "Agent", title: "E-post och order", desc: "Lägger in order och fakturor från er inkorg direkt i ert ERP.", link: '/sv/demo',
      in: ['Baltic Timber', "Hej, skicka 40 furupallar 1200x800 till torsdag morgon. PO-2291."],
      steps: ["E-post läst", "Baltic Timber hittad i CRM", "Lager kontrollerat: 40 finns", "PO-2291 inlagd i ERP", "Bekräftelse skriven"],
      out: ["Till Baltic Timber", "Bekräftat: 40 pallar torsdag morgon, order PO-2291. Tack!"] },
    service: { kind: "Agent", title: "Kundservice", desc: "Svarar kunder dygnet runt utifrån era egna orderdata.", link: '/sv/demo',
      in: ['R. Kowalski', "Var är min order #8812? Den skulle komma den här veckan."],
      steps: ["Fråga läst", "Order #8812 hittad", "Budstatus kontrollerad", "Svar med spårning skrivet"],
      out: ["Till R. Kowalski", "Din order skickades i dag och kommer i morgon. Här är din spårningslänk."] },
    docs: { kind: "Agent", title: "Dokument och rapporter", desc: "Förbereder offerter, rapporter och papper, klara för din granskning.", link: '/sv/demo',
      in: ['Jonas, Kaunas', "Kan ni offerera 120 m² ekgolv, lagt, till nästa månad?"],
      steps: ["Förfrågan läst", "Er prislista hämtad", "Material och arbete beräknat", "Q-118.pdf skapad"],
      out: ["För din granskning", "Q-118.pdf är klar. Godkänn den så går den till Jonas."] },
    sales: { kind: "Agent", title: "Försäljning och CRM", desc: "Följer upp förfrågningar och leads så att ingen kallnar.", link: '/sv/demo',
      in: ["Ny förfrågan", "Jonas, Kaunas frågade efter golv till en 3-rumslägenhet."],
      steps: ["Jonas tillagd i CRM", "Första uppföljningen skickad", "Följde upp efter 3 dagar", "Samtal inlagt i din kalender"],
      out: ["Din kalender", "Samtal med Jonas, Kaunas: tisdag 10:00. Anteckningar bifogade."] },
    construction: { kind: "Branschdemo", title: "Byggoffert", desc: "Gör ett förfrågningsmejl till en prisuppskattning, en fråga eller ett platsbesök.", link: '/sv/demo',
      in: ["Husägare", "Vi vill ha en envånings tillbyggnad på baksidan, ca 20 m². Kan ni ge ett pris?"],
      steps: ["Förfrågan läst", "Orten kontrollerad: en ni betjänar", "Tillbyggnader kräver platsbesök (er regel)", "Lediga besökstider föreslagna"],
      out: ["Till husägaren", "Tack! Tillbyggnader kräver ett kort platsbesök. Passar onsdag 9:00 eller fredag 14:00?"] },
    accounting: { kind: "Branschdemo", title: "Månadsbokslut", desc: "Läser kunddokument, kontrollerar dem och förbereder journalen.", link: '/sv/demo',
      in: ["Kundinlämning", "14 kvitton och fakturor för november."],
      steps: ["14 dokument lästa", "Momsnummer och summor kontrollerade", "En dubblett hittad", "Journal förberedd", "Saknas: en leverantörsfaktura"],
      flag: 4,
      out: ["Till kunden", "Allt är mottaget, tack. En sak saknas: Nordlines faktura från 12 nov."] },
    lettings: { kind: "Branschdemo", title: "Fastighetsförmedling", desc: "Bokar visningar och registrerar reparationer från meddelanden från hyresgäster och sökande.", link: '/sv/demo',
      in: ["Sökande", "Är 2:an på Elm Road fortfarande ledig? Kan jag titta på den den här veckan?"],
      steps: ["Förfrågan läst", "Annons hittad", "Kalender kontrollerad", "Visning bokad"],
      out: ["Till den sökande", "Ja, den är ledig. Du är bokad torsdag 17:30. Vi ses!"] },
    haulage: { kind: "Branschdemo", title: "Transportoffert", desc: "Prissätter laster från offertförfrågningar och håller förare och kunder uppdaterade.", link: '/sv/demo',
      in: ["Kund", "Offert tack: 8 pallar, Leeds till Bristol, upphämtning måndag."],
      steps: ["Förfrågan läst", "Rutt och kilometer beräknade", "Din taxa tillämpad", "Offert skriven"],
      out: ["Till kunden", "Offert: 8 pallar Leeds till Bristol, upphämtning måndag. Pris och villkor bifogade."] },
    dental: { kind: "Branschdemo", title: "Tandläkare och optiker", desc: "Hanterar bokningar, ändringar och påminnelser. Kliniska frågor går till tandläkaren.", link: '/sv/demo',
      in: ["Patient", "Kan jag flytta min kontroll från fredag till nästa vecka? Och mitt tandkött blöder."],
      steps: ["Meddelande läst", "Kontroll flyttad till tisdag 11:20", "Klinisk fråga: vidarebefordrad till tandläkaren", "Bekräftelse skickad"],
      flag: 2,
      out: ["Till patienten", "Flyttad till tisdag 11:20. Tandläkaren svarar dig om ditt tandkött i dag."] },
  };
  const tabs = $$('.ex-tabs [role=tab]');
  let exRun = 0;
  async function playAgent(key) {
    const a = AG[key], run = ++exRun;
    $('.ex-kind').textContent = a.kind; $('.ex-title').textContent = a.title; $('.ex-desc').textContent = a.desc;
    const link = $('.ex-link'); link.href = a.link; link.firstChild.textContent = a.link.endsWith('/demo') ? "Se alla demon " : "Prova live-demon ";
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
      { from: 'inbox', read: "läser orderbrevet", to: ['erp', 'acc'], write: "lägger in order, faktura" },
      { from: 'sheets', read: "kontrollerar prislistan", to: ['crm'], write: "uppdaterar kunden" },
      { from: 'inbox', read: "läser ny förfrågan", to: ['crm', 'erp'], write: "lägger in lead, order" }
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
      await sleep(500); tell("väntar på arbete"); await sleep(1300);
    });
  }

  /* rules: each incoming task is checked rule by rule */
  const rules = $('.rules');
  if (rules) {
    const item = $('.r-item', rules), what = $('.r-what', rules), rs = $$('.rule', rules), out = $('.r-out span', rules);
    const cases = [
      { t: "Offert · 4 200 € · Vilnius", stop: -1, o: "Hanterat själv" },
      { t: "Offert · 22 400 € · Kaunas", stop: 0, o: "Överlämnat till en person" },
      { t: "Order · 1 150 € · Riga", stop: -1, o: "Hanterat själv" },
      { t: "Ny kund · 3 900 € · Vilnius", stop: 2, o: "Samtal bokat åt dig" }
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
      ['email', "E-post från Baltic Timber läst"], ['crm', "Kund #4471 hittad", "samma adress som de senaste 12 ordrarna"],
      ['erp', "PO-2291 inlagd, 6 rader"], ['check', "Priserna stämmer med lista v14"], ['email', "Bekräftelse skickad"],
      ['email', "E-post från Nordline läst"], ['rule', "Offert över 15 000 €", "överlämnad till Anna, som era regler anger"],
      ['acc', "Faktura INV-0832 bokförd"], ['email', "Svarat: leverans torsdag"]
    ];
    let e = 0, sec = 9 * 3600 + 13 * 60 + 5;
    const fmt = s => [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    // a few earlier lines so the log is never empty
    [['email', "E-post från Kauno Statyba läst"], ['erp', "PO-2290 inlagd, 3 rader"], ['email', "Bekräftelse skickad"]].forEach(([tag, txt], i) => {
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
    orders: { alone: ["Lägga in order från kända kunder", "Kontrollera lagret innan bekräftelse", "Bokföra leverantörsfakturor som stämmer med en order", "Skicka bekräftelsemejlet"], hand: ["En ny kund eller en ovanlig mängd", "Saknad adress eller ordernummer", "Fakturasummor som inte stämmer"], tools: [["Inkorg", "Outlook eller Gmail"], ['ERP', "order och lager"], ['CRM', "kundkonton"], ["Bokföring", 'invoices']] },
    service: { alone: ["Svara på frågor om var ordern är", "Skicka spårningslänkar", "Ändra leveransdagar inom era regler"], hand: ["Klagomål och återbetalningar", "Arga eller upprörda kunder", "Allt som den inte hittar i era uppgifter"], tools: [["Inkorg", "supportmejl"], ["Order", "status och historik"], ["Bud", 'tracking'], ["Hjälpcenter", "era svar"]] },
    docs: { alone: ["Skapa offertutkast från er prislista", "Fylla i rapportmallar", "Namnge och arkivera dokument"], hand: ["Priser utanför listan", "Allt som skickas till en kund", "Ovanliga eller stora uppdrag"], tools: [["Prislista", 'spreadsheet'], ["Mallar", "Word eller PDF"], ["Lagring", "Drive eller SharePoint"], ["Inkorg", 'requests']] },
    sales: { alone: ["Registrera nya förfrågningar i CRM", "Skicka uppföljningar enligt schema", "Erbjuda lediga kalendertider"], hand: ["Prissättning och förhandling", "Svar som kräver omdöme", "Leads som har kallnat"], tools: [['CRM', "leads och affärer"], ["Inkorg", 'enquiries'], ["Kalender", 'meetings'], ["Formulär på webbplatsen", "nya leads"]] },
    construction: { alone: ["Prissätta små jobb från listan", "Be om saknade mått", "Boka platsbesök"], hand: ["Offerter över 15 000 €", "Orter ni inte betjänar", "Tillbyggnader och konstruktionsarbeten"], tools: [["Inkorg", 'enquiries'], ["Prislista", 'rates'], ["Kalender", "platsbesök"], ["Offerter", 'PDF']] },
    accounting: { alone: ["Läsa fakturor och kvitton", "Kontrollera momsnummer och summor", "Förbereda journalen", "Be kunder om saknade dokument"], hand: ["Dubbletter och ovanliga belopp", "Allt som kräver omdöme", "Frågor om skatterådgivning"], tools: [["Kundinlämningar", "mejl eller portal"], ["Bokföring", 'journal'], ["Momskontroll", 'registry'], ["Rapporter", 'month-end']] },
    lettings: { alone: ["Svara på frågor om annonser", "Registrera visningar i kalendern", "Registrera reparationsanmälningar"], hand: ["Offerter och förhandlingar", "Akuta lägen och säkerhetsproblem", "Hyrestvister"], tools: [["Inkorg", "portalförfrågningar"], ["Annonser", "Era fastigheter"], ["Kalender", 'viewings'], ["Hantverkare", 'repairs']] },
    haulage: { alone: ["Prissätt laster efter er taxa", "Skicka offerter", "Informera kunder om leveranstider"], hand: ["Ovanliga laster och farligt gods", "Priser utanför taxan", "Förseningar och reklamationer"], tools: [["Inkorg", "offertförfrågningar"], ["Taxa", 'spreadsheet'], ["Rutter", "kilometer och tider"], ["Förare", 'updates']] },
    dental: { alone: ["Boka, flytta och avboka tider", "Skicka påminnelser och kallelser", "Svara på öppettider och priser"], hand: ["Alla kliniska frågor, alltid", "Smärta eller akuta fall", "Klagomål"], tools: [["Bokning", "Mottagningens kalender"], ["SMS och e-post", 'reminders'], ["Prislista", 'treatments'], ["Inkorg", 'patients']] },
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
    "Hej, kan ni skicka 25 pallar till vårt lager i Leeds före fredag? PO-4410. Tack, Sarah",
    "Hej, var är order #9921? Den skulle komma på tisdag. Mark",
    "Kan ni offerera 80 m² laminatgolv, lagt, till mars? Vänliga hälsningar, Anna",
    "Hej, jag skulle vilja boka en visning av 2:an på Elm Road på lördag. Tom",
    "Det här är andra gången min leverans kommer skadad. Jag vill ha pengarna tillbaka. Mycket besviken. Lisa",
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
  const LABEL = { order: "Ny order", status: "Orderstatus", quote: "Offertförfrågan", booking: "Bokning", invoice: "Faktura", complaint: "Klagomål", general: "Allmän fråga" };
  // returns [steps, index of the step that needs a person (-1 = none), reply]
  function plan(r) {
    const v = { ...r, REF: r.ref ? r.ref.toUpperCase() : '' };
    const hi = r.name ? f("Hej {name},", v) : "Hej,";
    if (r.intent === 'order') {
      const body = ["tack, er order är bekräftad."];
      if (r.qty) body.push(f("Antal: {qty}.", v));
      if (r.place) body.push(f("Leverera till: {place}.", v));
      if (r.day) body.push(f("När: {day}.", v));
      if (r.ref) body.push(f("Referens: {REF}.", v));
      return [[r.qty ? f("Order läst: {qty}", v) : "Order läst", "Kund hittad i CRM",
        r.qty ? f("Lager kontrollerat för {qty}", v) : "Antal saknas: frågar kunden",
        r.ref ? f("{REF} inlagd i ERP", v) : "Order inlagd i ERP", "Bekräftelse skriven"], r.qty ? -1 : 2, hi + '\n' + body.join(' ')];
    }
    if (r.intent === 'status') {
      return [["Fråga läst", r.ref ? f("Order {ref} hittad", v) : "Kundens senaste order hittad", "Budstatus kontrollerad", "Svar med spårning skrivet"], -1,
        hi + '\n' + (r.ref ? f("Din order {ref} är på väg och kommer i morgon. Här är din spårningslänk.", v) : "Din order är på väg och kommer i morgon. Här är din spårningslänk.")];
    }
    if (r.intent === 'quote') {
      return [[r.qty ? f("Förfrågan läst: {qty}", v) : "Förfrågan läst", "Er prislista hämtad", r.qty ? "Material och arbete beräknat" : "Mått saknas: frågar efter dimensioner", "Offert klar för din granskning"], r.qty ? -1 : 2,
        r.qty ? f("För din granskning:\noffert för {qty} är klar. Godkänn den så går den iväg.", v) : hi + "\nGärna en offert. Kan ni skicka storleken i m² och adressen?"];
    }
    if (r.intent === 'booking') {
      const when = !r.day ? "Torsdag" : re(RX.week).test(r.day) ? f("Tisdag, {day}", v) : r.day;
      return [["Förfrågan läst", "Kopplad till annons eller tjänst", r.day ? f("Kalender kontrollerad för {day}", v) : "Kalender kontrollerad för lediga tider", "Bokad och bekräftelse skickad"], -1,
        hi + '\n' + f("Du är bokad {when} kl. 11:00. Svara om du behöver en annan tid.", { when })];
    }
    if (r.intent === 'invoice') {
      return [["Dokument läst", "Leverantör och momsnummer kontrollerade", "Kopplad till en order", "Bokförd i er bokföring"], -1,
        r.ref ? f("Bokfört:\nfaktura {REF} kopplad till ordern och bokförd. Inget att göra för dig.", v) : "Bokfört:\nfaktura kopplad till ordern och bokförd. Inget att göra för dig."];
    }
    if (r.intent === 'complaint') {
      return [["Meddelande läst", "Klagomål identifierat", "Orderhistorik hämtad", "Överlämnad till en person med sammanfattning"], 3,
        f("Till ert team:\n{who} är missnöjd och vill ha pengarna tillbaka. Orderhistorik och ett förslag på svar är bifogade. Inte besvarad automatiskt.", { who: r.name || "En kund" })];
    }
    return [["Meddelande läst", "Era svar genomsökta", "Osäker: svarsutkast till en person"], 2,
      "Väntar på en person:\nagenten har skrivit ett svarsutkast men skickar det inte förrän någon har granskat det."];
  }
  let tr = 0;
  async function run() {
    const t = $('#tryIn').value.trim() || EG[0]; if (!$('#tryIn').value.trim()) $('#tryIn').value = t;
    const r = read(t), [steps, warnAt, reply] = plan(r), id = ++tr;
    const chips = [`<span>${LABEL[r.intent]}</span>`];
    if (r.name) chips.push(`<span class="k">${esc(f("namn: {v}", { v: r.name }))}</span>`);
    if (r.qty) chips.push(`<span class="k">${esc(r.qty)}</span>`);
    if (r.ref) chips.push(`<span class="k">${esc(f("ref.: {v}", { v: r.ref }))}</span>`);
    if (r.day) chips.push(`<span class="k">${esc(f("när: {v}", { v: r.day }))}</span>`);
    if (r.place) chips.push(`<span class="k">${esc(f("plats: {v}", { v: r.place }))}</span>`);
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
    $('#oFormula').textContent = f("{m} x {mi} min x {sh} % x {d} dagar / 60 = {h} tim. Heltid = 160 tim. per månad.", { m, mi, sh, d, h: Math.round(month) });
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
  const L = { save: "Spara", sending: "Skickar…", clear: "Allt klart", none: "0 ärenden" };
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
