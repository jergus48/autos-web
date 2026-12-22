// A company ran a demo from the tracked link in our email (demo/track.js). A short note goes to the Swiftrix
// inbox; nothing is stored here. The code is matched to the company on our side (outreach: demo-interest.js).
// Uses the same SMTP settings as lead.js and answers 503 without them.
'use strict'

const { send, readBody, guard, clientIp, rateLimiter, clip } = require('./_lib/common.js')

const limited = rateLimiter(10, 60 * 60 * 1000)

module.exports = async function handler(req, res) {
  if (guard(req, res)) return
  const body = (await readBody(req)) || {}
  const k = clip(body.k, 24), page = clip(body.page, 80)
  const company = clip(body.c, 60).replace(/[\r\n<>]+/g, ' ')
  if (!/^[a-z0-9]{8,24}$/i.test(k) || !/^\/((lt|lv)\/)?demo(\/[a-z-]+)?\/?$/.test(page)) return send(res, 400, { error: 'fields' })

  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return send(res, 503, { error: 'off' })
  if (limited(clientIp(req))) return send(res, 429, { error: 'rate' })

  try {
    const nodemailer = require('nodemailer')
    const transport = process.env.LEADS_DRY_RUN
      ? nodemailer.createTransport({ streamTransport: true, buffer: true })
      : nodemailer.createTransport({ host: SMTP_HOST, port: Number(process.env.SMTP_PORT) || 465, secure: (Number(process.env.SMTP_PORT) || 465) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
    const info = await transport.sendMail({
      from: { name: 'swiftrix.eu', address: SMTP_USER },
      to: process.env.LEADS_TO || SMTP_USER,
      subject: `[swiftrix.eu demo] ${company || k} ran ${page}`,
      text: `code: ${k}\npage: ${page}\ncompany: ${company || '-'}`
    })
    if (process.env.LEADS_DRY_RUN) console.log(info.message.toString())
    return send(res, 200, { ok: true })
  } catch (e) {
    return send(res, 502, { error: 'send' })
  }
}
