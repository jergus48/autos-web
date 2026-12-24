// /problem and its /lt and /lv versions. The window beside the form draws the visitor's process from their
// answers (no AI, nothing leaves the page). Sending goes to api/problem.js, which emails info@swiftrix.eu.
(function () {
  'use strict'
  var $ = function (s, el) { return (el || document).querySelector(s) }, $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)) }
  var T = window.PB, form = $('#pb-form'), NS = 'http://www.w3.org/2000/svg'
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches

  var nav = $('.nav'), onScroll = function () { nav.classList.toggle('scrolled', scrollY > 24) }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()

  // our emails can link here with ?c=<company>, so the company is already filled in
  try { var c = (new URLSearchParams(location.search).get('c') || '').replace(/[<>"\r\n]/g, '').trim().slice(0, 60); if (c) form.company.value = c } catch (e) {}

  var picked = function (name) { return $$('input[name=' + name + ']:checked', form) }
  var label = function (i) { return $('span', i.parentNode).textContent }

  function nodes(box, list, empty) {
    var want = list.map(function (i) { return i.value }).join()
    if (box.dataset.v === want && box.firstChild) return
    box.dataset.v = want; box.textContent = ''
    if (!list.length) { var p = document.createElement('span'); p.className = 'pb-node ph'; p.textContent = empty; box.appendChild(p); return }
    list.forEach(function (i) {
      var n = document.createElement('span'); n.className = 'pb-node'
      n.appendChild($('svg', i.parentNode).cloneNode(true)); n.appendChild(document.createTextNode(label(i))); box.appendChild(n)
    })
  }

  function wires() {
    var svg = $('.pb-wires'), body = $('.pb-body'), o = body.getBoundingClientRect(), core = $('.pb-core').getBoundingClientRect()
    if (!o.width) return
    svg.setAttribute('viewBox', '0 0 ' + o.width + ' ' + o.height); svg.textContent = ''
    var often = picked('often')[0], dur = { many: 1.5, day: 2.6, week: 4.5, month: 7 }[often && often.value] || 3.6
    var draw = function (box, down) {
      var list = $$('.pb-node', box), low = Math.max.apply(0, list.map(function (n) { return n.getBoundingClientRect().bottom })), high = Math.min.apply(0, list.map(function (n) { return n.getBoundingClientRect().top }))
      list.forEach(function (n, k) {
        var r = n.getBoundingClientRect()
        // only the row next to the agent gets a line, so lines never cross other labels
        if (down ? r.bottom < low - 4 : r.top > high + 4) return
        var x = r.left + r.width / 2 - o.left, mid = core.left + core.width / 2 - o.left, cx = Math.max(core.left - o.left + 30, Math.min(core.right - o.left - 30, mid + (x - mid) * .45))
        var a = down ? r.bottom - o.top : core.bottom - o.top, b = down ? core.top - o.top : r.top - o.top, h = (b - a) / 2
        var d = down ? 'M' + x + ' ' + a + 'C' + x + ' ' + (a + h) + ' ' + cx + ' ' + (b - h) + ' ' + cx + ' ' + b : 'M' + cx + ' ' + a + 'C' + cx + ' ' + (a + h) + ' ' + x + ' ' + (b - h) + ' ' + x + ' ' + b
        var p = document.createElementNS(NS, 'path'), on = !n.classList.contains('ph')
        p.setAttribute('d', d); if (on) p.setAttribute('class', 'on'); svg.appendChild(p)
        if (!on || calm) return
        var dot = document.createElementNS(NS, 'circle'), m = document.createElementNS(NS, 'animateMotion')
        dot.setAttribute('r', 3); m.setAttribute('dur', dur + 's'); m.setAttribute('repeatCount', 'indefinite'); m.setAttribute('begin', (-k * dur / 3 - (down ? 0 : dur / 2)) + 's'); m.setAttribute('path', d)
        dot.appendChild(m); svg.appendChild(dot)
      })
    }
    draw($('#sk-in'), true); draw($('#sk-out'), false)
  }

  function sketch() {
    nodes($('#sk-in'), picked('from'), T.phIn); nodes($('#sk-out'), picked('to'), T.phOut)
    var text = form.problem.value.trim(), say = $('.pb-say')
    say.textContent = text || T.phSay; say.classList.toggle('ph', !text)
    var often = picked('often')[0]; $('#sk-often').textContent = often ? label(often) : ''
    $('#sk-who').textContent = form.company.value.trim() || T.yours
    wires()
  }
  form.addEventListener('input', sketch); form.addEventListener('change', sketch)
  if (window.ResizeObserver) new ResizeObserver(wires).observe($('.pb-body'))
  if (document.fonts) document.fonts.ready.then(wires)
  $('.pb-body').addEventListener('animationend', wires)
  sketch()

  var err = $('.pb-err'), btn = $('.pb-send .btn')
  function fail(el, msg) { err.textContent = msg; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus() } }
  function collect() {
    var ids = function (n) { return picked(n).map(function (i) { return i.value }) }
    return { lang: document.documentElement.lang, problem: form.problem.value.trim(), from: ids('from'), to: ids('to'), often: ids('often')[0] || '', name: form.pname.value.trim(), email: form.email.value.trim(), company: form.company.value.trim(), phone: form.phone.value.trim(), consent: form.consent.checked, website: form.website.value }
  }
  // sending failed: offer the same answers as an ordinary email, so nothing typed is lost
  function mailto(d) {
    var pick = function (n) { return picked(n).map(label).join(', ') }
    var body = [d.problem, '', pick('from') + ' > ' + pick('to'), pick('often'), '', d.name, d.company, d.phone].join('\n')
    return 'mailto:info@swiftrix.eu?subject=' + encodeURIComponent(d.company) + '&body=' + encodeURIComponent(body.slice(0, 1700))
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = ''
    $$('[aria-invalid]', form).forEach(function (x) { x.removeAttribute('aria-invalid') })
    var d = collect()
    if (d.problem.length < 20) return fail(form.problem, T.eProblem)
    if (d.name.length < 2) return fail(form.pname, T.eName)
    if (d.company.length < 2) return fail(form.company, T.eCompany)
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(d.email)) return fail(form.email, T.eEmail)
    if (!d.consent) return fail(form.consent, T.eConsent)
    var was = btn.innerHTML; btn.disabled = true; btn.textContent = T.sending
    fetch('/api/problem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw r.status })
      .then(function () {
        var done = $('.pb-done'); $('#pb-to').textContent = d.email
        form.hidden = true; done.hidden = false; done.focus(); done.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
      })
      .catch(function () {
        btn.disabled = false; btn.innerHTML = was
        err.textContent = T.eSend + ' '
        var a = document.createElement('a'); a.href = mailto(d); a.textContent = 'info@swiftrix.eu'; err.appendChild(a)
      })
  })
})()
