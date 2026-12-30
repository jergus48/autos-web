// The "tell us the problem" page (/problem and its translations): sends the visitor's answers to the Swiftrix
// inbox. The last line of the email is the same answers as JSON, which the demo starter kit reads
// (outreach: sales/demo-kit/new.mjs). The recipient is fixed and Reply-To is the visitor.
// Uses the same SMTP settings as lead.js and answers 503 without them.
'use strict'

const { send, readBody, guard, clientIp, rateLimiter, clip } = require('./_lib/common.js')

const limited = rateLimiter(3, 60 * 60 * 1000)
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i
const FROM = { email: 'Email', phone: 'Phone call', chat: 'WhatsApp or text', paper: 'PDF or paper', excel: 'Excel', web: 'Website form', system: 'Another system' }
const TO = { excel: 'Excel', accounting: 'Accounting software', system: 'Their own system', reply: 'Reply to the customer', calendar: 'Calendar or schedule', report: 'Report' }
const OFTEN = { many: 'Many times a day', day: 'A few times a day', week: 'A few times a week', month: 'A few times a month' }
const PAGE = { en: '/problem', lt: '/lt/problema', lv: '/lv/problema', pl: '/pl/problem' }

const oneLine = s => s.replace(/[\r\n]+/g, ' ').trim()
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)
const pick = (list, map) => [...new Set((Array.isArray(list) ? list : []).filter(k => has(map, k)))]

module.exports = async function handler(req, res) {
  if (guard(req, res)) return
  const b = (await readBody(req)) || {}
  if (b.website) return send(res, 200, { ok: true }) // a field people cannot see; bots fill it

  const d = {
    lang: has(PAGE, b.lang) ? b.lang : 'en',
    company: oneLine(clip(b.company, 120)), name: oneLine(clip(b.name, 100)), email: oneLine(clip(b.email, 150)), phone: oneLine(clip(b.phone, 40)),
    problem: clip(b.problem, 3000), from: pick(b.from, FROM), to: pick(b.to, TO), often: has(OFTEN, b.often) ? b.often : ''
  }
  if (d.problem.length < 20 || d.name.length < 2 || d.company.length < 2 || !EMAIL_RE.test(d.email) || b.consent !== true) return send(res, 400, { error: 'fields' })

  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return send(res, 503, { error: 'off' })
  if (limited(clientIp(req))) return send(res, 429, { error: 'rate' })

  const names = (ids, map) => ids.map(k => map[k]).join(', ') || '-'
  const text = [
    d.problem, '',
    'Starts in: ' + names(d.from, FROM), 'Ends up in: ' + names(d.to, TO), 'How often: ' + (OFTEN[d.often] || '-'), '',
    `${d.name}, ${d.company}`, d.email, d.phone, '',
    'swiftrix.eu' + PAGE[d.lang], '', 'kit: ' + Buffer.from(JSON.stringify(d)).toString('base64')
  ].join('\n')

  try {
    const nodemailer = require('nodemailer')
    const port = Number(process.env.SMTP_PORT) || 465
    const transport = process.env.LEADS_DRY_RUN
      ? nodemailer.createTransport({ streamTransport: true, buffer: true })
      : nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
    const info = await transport.sendMail({
      from: { name: 'swiftrix.eu', address: SMTP_USER }, to: process.env.LEADS_TO || SMTP_USER,
      replyTo: { name: d.name, address: d.email }, subject: '[swiftrix.eu problem] ' + d.company, text
    })
    if (process.env.LEADS_DRY_RUN) console.log(info.message.toString())
    return send(res, 200, { ok: true })
  } catch (e) {
    return send(res, 502, { error: 'send' })
  }
}
