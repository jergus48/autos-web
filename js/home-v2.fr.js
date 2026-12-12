window.HOME_L10N={"locale":"fr-FR","rx":{"angry":"rembours|remboursement|plainte|réclamation|endommag|abîm|déçu|inacceptable|colère|furieux|horrible|encore une fois|deuxième fois|seconde fois","status":"où est|suivi|suivre|pas arrivé|pas encore arrivé|statut|date de livraison|quand arrive","quote":"devis|prix|combien|coût|coûte|estimation|tarif","booking":"réserv|rendez-vous|visite|disponible|reprogramm|déplacer|rdv","invoice":"facture|reçu|paiement|payé|règlement","order":"commande|livr|envoy|envoyer|besoin|palette|palettes|po[- ]?\\d","thanks":"merci|cordialement|bien à vous|bien cordialement|salutations|bonne journée","units":"palette|caisse|carton|pièce|unité|m2|m²|m ²|tonne|kg|article","days":"aujourd|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|semaine prochaine|cette semaine|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre","week":"semaine","prep":"à|a|au|chez|dans|pour","own":"notre|nos"}};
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
      ["Lecture de PO-2291", "Commande PO-2291 saisie dans l’ERP", "Commande"],
      ["Vérifie la commande n° 8812", "Réponse à R. Kowalski avec le suivi", "Réponse"],
      ["Lecture de INV-5530", "Facture INV-5530 enregistrée", "Facture"],
      ["Calcul pour 120 m² de revêtement", "Devis Q-118 prêt à être vérifié", "Devis"],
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
      stat.textContent = "En cours"; sub.textContent = doing;
      box.classList.remove('done'); void box.offsetWidth; box.classList.add('run');
      await wait(1600);
      t += 1; const hh = String(Math.floor(t / 60)).padStart(2, '0'), mm = String(t % 60).padStart(2, '0');
      const row = document.createElement('div'); row.className = KINDS[i % HM.length];
      row.innerHTML = `<time>${hh}:${mm}</time><span>${done}</span><em>${kind}</em>`;
      feed.prepend(row); if (feed.children.length > 4) feed.lastElementChild.remove();
      mailsEl[i % HM.length].classList.add('seen');
      stat.textContent = "Terminé"; sub.textContent = done;
      box.classList.remove('run'); box.classList.add('done');
      await wait(900); i++;
      if (reduced && i > 3) break;
    }
  })();

  /* ---------- story: four chapters driven by scroll ---------- */
  const story = $('.story'), chaps = $$('.chap'), screens = $$('.screen'), bar = $('#storyBar'), title = $('.screen-title');
  const titles = ["Boîte de réception", "ERP · Commande client", "Besoin d’une personne", "Rapport du matin"];
  const pinned = () => matchMedia('(min-width: 981px)').matches;
  let cur = -1;

  const mails = [
    ['09:13:08', 'Baltic Timber', "Commande PO-2291 : 40 palettes", "Commande", ''],
    ['09:13:21', 'R. Kowalski', "Où est ma commande n° 8812 ?", "Question", 'q'],
    ['09:13:40', 'Accounts, Nordline', "Facture INV-5530 jointe", "Facture", 'i'],
    ['09:14:02', 'Jonas, Kaunas', "Devis pour 120 m² de revêtement", "Demande", 'e'],
    ['09:14:19', 'Nordline', "Commande : 12 caisses, urgent", "Commande", ''],
    ['09:14:33', 'M. Petrov', "Puis-je changer le jour de livraison ?", "Question", 'q'],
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
    orders: { kind: "Agent", title: "E-mails et commandes", desc: "Saisit les commandes et les factures de votre boîte de réception directement dans votre ERP.", link: '/fr/demo',
      in: ['Baltic Timber', "Bonjour, merci d’envoyer 40 palettes de pin 1200x800 pour jeudi matin. PO-2291."],
      steps: ["E-mail lu", "Baltic Timber retrouvé dans le CRM", "Stock vérifié : 40 disponibles", "PO-2291 saisi dans l’ERP", "Confirmation rédigée"],
      out: ["À Baltic Timber", "Confirmé : 40 palettes jeudi matin, commande PO-2291. Merci !"] },
    service: { kind: "Agent", title: "Service client", desc: "Répond aux clients à toute heure, à partir de vos propres données de commandes.", link: '/fr/demo',
      in: ['R. Kowalski', "Où est ma commande n° 8812 ? Elle devait arriver cette semaine."],
      steps: ["Question lue", "Commande n° 8812 trouvée", "Statut du transporteur vérifié", "Réponse avec suivi rédigée"],
      out: ["À R. Kowalski", "Votre commande est partie aujourd’hui et arrive demain. Voici votre lien de suivi."] },
    docs: { kind: "Agent", title: "Documents et rapports", desc: "Prépare devis, rapports et documents, prêts pour votre validation.", link: '/fr/demo',
      in: ['Jonas, Kaunas', "Pourriez-vous chiffrer 120 m² de parquet en chêne, posé, pour le mois prochain ?"],
      steps: ["Demande lue", "Votre tarif consulté", "Matériaux et main-d’œuvre calculés", "Q-118.pdf créé"],
      out: ["Pour votre validation", "Q-118.pdf est prêt. Validez-le et il part chez Jonas."] },
    sales: { kind: "Agent", title: "Ventes et CRM", desc: "Suit les demandes et les prospects pour qu’aucun ne refroidisse.", link: '/fr/demo',
      in: ["Nouvelle demande", "Jonas, Kaunas a demandé un revêtement pour un appartement de 3 pièces."],
      steps: ["Jonas ajouté au CRM", "Premier suivi envoyé", "Relancé après 3 jours", "Rendez-vous ajouté à votre agenda"],
      out: ["Votre agenda", "Appel avec Jonas, Kaunas : mardi 10 h. Notes jointes."] },
    construction: { kind: "Démo sectorielle", title: "Devis bâtiment", desc: "Transforme un e-mail de demande en estimation chiffrée, en question ou en visite sur site.", link: '/fr/demo',
      in: ["Propriétaire", "Nous voulons une extension de plain-pied à l’arrière, d’environ 20 m². Pouvez-vous nous donner un prix ?"],
      steps: ["Demande lue", "Ville vérifiée dans votre zone d’intervention", "Les extensions demandent une visite sur site (votre règle)", "Créneaux de visite gratuits proposés"],
      out: ["Au propriétaire", "Merci ! Les extensions demandent une courte visite sur site. Mercredi 9 h ou vendredi 14 h vous conviennent-ils ?"] },
    accounting: { kind: "Démo sectorielle", title: "Clôture comptable mensuelle", desc: "Lit les documents des clients, les vérifie et prépare le journal.", link: '/fr/demo',
      in: ["Dépôt du client", "14 reçus et factures de novembre."],
      steps: ["14 documents lus", "Numéros de TVA et totaux vérifiés", "Un doublon trouvé", "Journal préparé", "Manque : une facture fournisseur"],
      flag: 4,
      out: ["Au client", "Tout est reçu, merci. Il manque une chose : la facture Nordline du 12 novembre."] },
    lettings: { kind: "Démo sectorielle", title: "Agences immobilières", desc: "Réserve les visites et enregistre les réparations à partir des messages des locataires et candidats.", link: '/fr/demo',
      in: ["Candidat", "Le 2 pièces de Elm Road est-il toujours disponible ? Pourrais-je le visiter cette semaine ?"],
      steps: ["Demande lue", "Annonce retrouvée", "Agenda vérifié", "Visite réservée"],
      out: ["Au candidat", "Oui, il est disponible. Vous êtes inscrit jeudi à 17 h 30. À bientôt !"] },
    haulage: { kind: "Démo sectorielle", title: "Devis transport", desc: "Chiffre les chargements à partir des demandes de devis et tient chauffeurs et clients informés.", link: '/fr/demo',
      in: ["Client", "Devis svp : 8 palettes, Leeds vers Bristol, enlèvement lundi."],
      steps: ["Demande lue", "Itinéraire et kilomètres calculés", "Votre grille tarifaire appliquée", "Devis rédigé"],
      out: ["Au client", "Devis : 8 palettes Leeds vers Bristol, enlèvement lundi. Prix et conditions joints."] },
    dental: { kind: "Démo sectorielle", title: "Dentistes et opticiens", desc: "Gère les réservations, modifications et rappels. Les questions cliniques vont au dentiste.", link: '/fr/demo',
      in: ["Patient", "Puis-je décaler mon contrôle de vendredi à la semaine prochaine ? Et ma gencive saigne."],
      steps: ["Message lu", "Contrôle décalé à mardi 11 h 20", "Question clinique : transmise au dentiste", "Confirmation envoyée"],
      flag: 2,
      out: ["Au patient", "Décalé à mardi 11 h 20. Le dentiste vous répondra aujourd’hui au sujet de votre gencive."] },
  };
  const tabs = $$('.ex-tabs [role=tab]');
  let exRun = 0;
  async function playAgent(key) {
    const a = AG[key], run = ++exRun;
    $('.ex-kind').textContent = a.kind; $('.ex-title').textContent = a.title; $('.ex-desc').textContent = a.desc;
    const link = $('.ex-link'); link.href = a.link; link.firstChild.textContent = a.link.endsWith('/demo') ? "Voir toutes les démos " : "Essayer la démo en ligne ";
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
      { from: 'inbox', read: "lit l’e-mail de commande", to: ['erp', 'acc'], write: "saisit commande, facture" },
      { from: 'sheets', read: "vérifie la grille tarifaire", to: ['crm'], write: "met à jour le client" },
      { from: 'inbox', read: "lit la nouvelle demande", to: ['crm', 'erp'], write: "saisit prospect, commande" }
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
      await sleep(500); tell("attend du travail"); await sleep(1300);
    });
  }

  /* rules: each incoming task is checked rule by rule */
  const rules = $('.rules');
  if (rules) {
    const item = $('.r-item', rules), what = $('.r-what', rules), rs = $$('.rule', rules), out = $('.r-out span', rules);
    const cases = [
      { t: "Devis · 4 200 € · Vilnius", stop: -1, o: "Traité seul" },
      { t: "Devis · 22 400 € · Kaunas", stop: 0, o: "Transmis à une personne" },
      { t: "Commande · 1 150 € · Riga", stop: -1, o: "Traité seul" },
      { t: "Nouveau client · 3 900 € · Vilnius", stop: 2, o: "Appel réservé pour vous" }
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
      ['email', "E-mail de Baltic Timber lu"], ['crm', "Client n° 4471 retrouvé", "même adresse que pour les 12 dernières commandes"],
      ['erp', "PO-2291 saisi, 6 articles"], ['check', "Prix conformes à la grille v14"], ['email', "Confirmation envoyée"],
      ['email', "E-mail de Nordline lu"], ['rule', "Devis au-delà de 15 000 €", "transmis à Anna, comme le prévoient vos règles"],
      ['acc', "Facture INV-0832 enregistrée"], ['email', "Réponse : livraison jeudi"]
    ];
    let e = 0, sec = 9 * 3600 + 13 * 60 + 5;
    const fmt = s => [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    // a few earlier lines so the log is never empty
    [['email', "E-mail de Kauno Statyba lu"], ['erp', "PO-2290 saisi, 3 articles"], ['email', "Confirmation envoyée"]].forEach(([tag, txt], i) => {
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
    orders: { alone: ["Saisir les commandes de clients connus", "Vérifier le stock avant de confirmer", "Enregistrer les factures fournisseurs qui correspondent à une commande", "Envoyer l’e-mail de confirmation"], hand: ["Un nouveau client, ou une quantité inhabituelle", "Adresse ou numéro de commande manquant", "Totaux de factures qui ne correspondent pas"], tools: [["Boîte de réception", "Outlook ou Gmail"], ['ERP', "commandes et stock"], ['CRM', "comptes clients"], ["Comptabilité", 'invoices']] },
    service: { alone: ["Répondre aux questions « où est ma commande »", "Envoyer les liens de suivi", "Modifier les jours de livraison dans vos règles"], hand: ["Réclamations et remboursements", "Clients mécontents ou en colère", "Tout ce qu’il ne trouve pas dans vos données"], tools: [["Boîte de réception", "e-mail d’assistance"], ["Commandes", "statut et historique"], ["Transporteur", 'tracking'], ["Centre d’aide", "vos réponses"]] },
    docs: { alone: ["Brouillons de devis à partir de votre tarif", "Remplir les modèles de rapports", "Nommer et classer les documents"], hand: ["Prix hors grille", "Tout envoi à un client", "Chantiers inhabituels ou importants"], tools: [["Tarif", 'spreadsheet'], ["Modèles", "Word ou PDF"], ["Stockage", "Drive ou SharePoint"], ["Boîte de réception", 'requests']] },
    sales: { alone: ["Enregistrer les nouvelles demandes dans le CRM", "Envoyer les relances selon le planning", "Proposer des créneaux libres à l’agenda"], hand: ["Tarification et négociation", "Réponses qui demandent du discernement", "Prospects refroidis"], tools: [['CRM', "prospects et affaires"], ["Boîte de réception", 'enquiries'], ["Agenda", 'meetings'], ["Formulaire du site", "nouveaux prospects"]] },
    construction: { alone: ["Chiffrer les petits chantiers depuis votre grille", "Demander les mesures manquantes", "Réserver les visites sur site"], hand: ["Devis au-delà de 15 000 €", "Villes que vous ne desservez pas", "Extensions et travaux de structure"], tools: [["Boîte de réception", 'enquiries'], ["Tarif", 'rates'], ["Agenda", "visites sur site"], ["Devis", 'PDF']] },
    accounting: { alone: ["Lire factures et reçus", "Vérifier numéros de TVA et totaux", "Préparer le journal", "Demander les documents manquants aux clients"], hand: ["Doublons et montants inhabituels", "Tout ce qui demande un jugement", "Questions de conseil fiscal"], tools: [["Dépôts clients", "e-mail ou portail"], ["Comptabilité", 'journal'], ["Contrôle TVA", 'registry'], ["Rapports", 'month-end']] },
    lettings: { alone: ["Répondre aux questions sur les annonces", "Enregistrer les visites dans l’agenda", "Enregistrer les demandes de réparation"], hand: ["Offres et négociations", "Urgences et problèmes de sécurité", "Litiges locatifs"], tools: [["Boîte de réception", "demandes via le portail"], ["Annonces", "Vos biens"], ["Agenda", 'viewings'], ["Artisans", 'repairs']] },
    haulage: { alone: ["Chiffrer les chargements selon votre grille", "Envoyer les devis", "Informer les clients des délais de livraison"], hand: ["Chargements inhabituels et marchandises dangereuses", "Prix hors grille", "Retards et réclamations"], tools: [["Boîte de réception", "demandes de devis"], ["Grille tarifaire", 'spreadsheet'], ["Itinéraires", "kilomètres et durées"], ["Chauffeurs", 'updates']] },
    dental: { alone: ["Prendre, déplacer et annuler des rendez-vous", "Envoyer rappels et relances", "Répondre aux horaires et aux tarifs"], hand: ["Toute question clinique, toujours", "Douleur ou urgences", "Plaintes"], tools: [["Réservation", "Agenda du cabinet"], ["SMS et e-mail", 'reminders'], ["Tarif", 'treatments'], ["Boîte de réception", 'patients']] },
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
    "Bonjour, pourriez-vous envoyer 25 palettes à notre dépôt de Leeds d’ici vendredi ? PO-4410. Merci, Sarah",
    "Bonjour, où est ma commande n° 9921 ? Elle devait arriver mardi. Mark",
    "Pouvez-vous chiffrer 80 m² de stratifié posé en mars ? Cordialement, Anna",
    "Bonjour, je voudrais visiter le 2 pièces de Elm Road samedi. Tom",
    "Ma livraison est arrivée abîmée pour la deuxième fois. Je veux un remboursement. Très déçu. Lisa",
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
  const LABEL = { order: "Nouvelle commande", status: "Statut de commande", quote: "Demande de devis", booking: "Réservation", invoice: "Facture", complaint: "Réclamation", general: "Question générale" };
  // returns [steps, index of the step that needs a person (-1 = none), reply]
  function plan(r) {
    const v = { ...r, REF: r.ref ? r.ref.toUpperCase() : '' };
    const hi = r.name ? f("Bonjour {name},", v) : "Bonjour,";
    if (r.intent === 'order') {
      const body = ["merci, votre commande est confirmée."];
      if (r.qty) body.push(f("Quantité : {qty}.", v));
      if (r.place) body.push(f("Livrer à : {place}.", v));
      if (r.day) body.push(f("Quand : {day}.", v));
      if (r.ref) body.push(f("Référence : {REF}.", v));
      return [[r.qty ? f("Commande lue : {qty}", v) : "Commande lue", "Client retrouvé dans le CRM",
        r.qty ? f("Stock vérifié pour {qty}", v) : "Quantité manquante : demande au client",
        r.ref ? f("{REF} saisi dans l’ERP", v) : "Commande saisie dans l’ERP", "Confirmation rédigée"], r.qty ? -1 : 2, hi + '\n' + body.join(' ')];
    }
    if (r.intent === 'status') {
      return [["Question lue", r.ref ? f("Commande {ref} trouvée", v) : "Dernière commande du client retrouvée", "Statut du transporteur vérifié", "Réponse avec suivi rédigée"], -1,
        hi + '\n' + (r.ref ? f("Votre commande {ref} est chez le transporteur et arrive demain. Voici votre lien de suivi.", v) : "Votre commande est chez le transporteur et arrive demain. Voici votre lien de suivi.")];
    }
    if (r.intent === 'quote') {
      return [[r.qty ? f("Demande lue : {qty}", v) : "Demande lue", "Votre tarif consulté", r.qty ? "Matériaux et main-d’œuvre calculés" : "Dimension manquante : demande les mesures", "Devis prêt pour votre validation"], r.qty ? -1 : 2,
        r.qty ? f("Pour votre validation :\nle devis pour {qty} est prêt. Validez-le et il partira.", v) : hi + "\nAvec plaisir pour un devis. Pourriez-vous indiquer la surface en m² et l’adresse ?"];
    }
    if (r.intent === 'booking') {
      const when = !r.day ? "Jeudi" : re(RX.week).test(r.day) ? f("Mardi, {day}", v) : r.day;
      return [["Demande lue", "Rattaché à l’annonce ou au service", r.day ? f("Agenda vérifié pour {day}", v) : "Agenda vérifié pour les créneaux libres", "Réservé et confirmation envoyée"], -1,
        hi + '\n' + f("Vous êtes inscrit {when} à 11 h. Répondez si un autre créneau vous convient mieux.", { when })];
    }
    if (r.intent === 'invoice') {
      return [["Document lu", "Fournisseur et numéro de TVA vérifiés", "Rattaché à une commande", "Enregistré dans votre comptabilité"], -1,
        r.ref ? f("Enregistré :\nfacture {REF} rattachée à sa commande et comptabilisée. Rien à faire pour vous.", v) : "Enregistré :\nfacture rattachée à sa commande et comptabilisée. Rien à faire pour vous."];
    }
    if (r.intent === 'complaint') {
      return [["Message lu", "Réclamation identifiée", "Historique des commandes récupéré", "Transmis à une personne avec un résumé"], 3,
        f("Pour votre équipe :\n{who} est mécontent et demande un remboursement. L’historique des commandes et une réponse suggérée sont joints. Pas de réponse automatique.", { who: r.name || "Un client" })];
    }
    return [["Message lu", "Vos réponses consultées", "Incertain : brouillon de réponse pour une personne"], 2,
      "En attente d’une personne :\nl’agent a rédigé une réponse mais ne l’enverra pas avant qu’une personne l’ait vérifiée."];
  }
  let tr = 0;
  async function run() {
    const t = $('#tryIn').value.trim() || EG[0]; if (!$('#tryIn').value.trim()) $('#tryIn').value = t;
    const r = read(t), [steps, warnAt, reply] = plan(r), id = ++tr;
    const chips = [`<span>${LABEL[r.intent]}</span>`];
    if (r.name) chips.push(`<span class="k">${esc(f("nom : {v}", { v: r.name }))}</span>`);
    if (r.qty) chips.push(`<span class="k">${esc(r.qty)}</span>`);
    if (r.ref) chips.push(`<span class="k">${esc(f("réf. : {v}", { v: r.ref }))}</span>`);
    if (r.day) chips.push(`<span class="k">${esc(f("quand : {v}", { v: r.day }))}</span>`);
    if (r.place) chips.push(`<span class="k">${esc(f("lieu : {v}", { v: r.place }))}</span>`);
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
    $('#oFormula').textContent = f("{m} x {mi} min x {sh} % x {d} jours / 60 = {h} h. Temps plein = 160 h par mois.", { m, mi, sh, d, h: Math.round(month) });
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
  const L = { save: "Enregistrer", sending: "Envoi…", clear: "Tout est réglé", none: "0 point" };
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
