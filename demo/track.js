// Tracked demo links. A link in our email carries ?k=<code>&c=<company>: the example replies are then signed
// with that company's name, the page says so, and the first time a demo is actually run we get a note
// (api/demo-run). Opening the page alone is not reported, because email scanners open links too.
// Without ?k= in the address this does nothing.
(function () {
  'use strict'
  var q = new URLSearchParams(location.search), who = null
  var clean = function (s) { return String(s || '').replace(/[<>"'&\\\r\n$]/g, '').trim().slice(0, 60) }
  try {
    if (/^[a-z0-9]{8,24}$/i.test(q.get('k') || '')) { who = { k: q.get('k'), c: clean(q.get('c')) }; sessionStorage.setItem('swx-demo', JSON.stringify(who)) }
    else who = JSON.parse(sessionStorage.getItem('swx-demo') || 'null')
  } catch (e) {}
  if (!who || !/^[a-z0-9]{8,24}$/i.test(who.k)) return
  who.c = clean(who.c)
  if (who.c) window.SWX_WHO = who.c          // the demo scripts use this as the company name

  var lang = document.documentElement.lang
  var T = {
    en: { set: 'This example is set up for {c}. ', note: 'We can see when a demo opened from your email link is run.', more: 'Privacy' },
    lt: { set: 'Šis pavyzdys paruoštas įmonei {c}. ', note: 'Matome, kai iš laiško nuorodos atidarytas demo yra paleidžiamas.', more: 'Privatumas' },
    lv: { set: 'Šis piemērs sagatavots uzņēmumam {c}. ', note: 'Mēs redzam, kad no e-pasta saites atvērts demo tiek palaists.', more: 'Privātums' }
  }
  var t = T[lang] || T.en
  document.addEventListener('DOMContentLoaded', function () {
    var p = document.createElement('p'), a = document.createElement('a'), at = document.querySelector('h1')
    p.style.cssText = 'margin:12px 0;font-size:14px;opacity:.75'
    p.textContent = (who.c ? t.set.replace('{c}', who.c) : '') + t.note + ' '
    a.href = '/privacy/#demo-links'; a.textContent = t.more; a.style.color = 'inherit'; p.appendChild(a)
    if (at) at.parentNode.insertBefore(p, at.nextSibling)
  })

  function report(e) {
    if (!e.isTrusted) return
    var key = 'swx-ran ' + who.k + ' ' + location.pathname
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1') } catch (err) {}
    fetch('/api/demo-run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ k: who.k, c: who.c, page: location.pathname }) }).catch(function () {})
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#run, #run-all, #s-run, #d-run, #r-run, #p-run, .chips button')) report(e) }, true)
  document.addEventListener('submit', report, true)
})()
