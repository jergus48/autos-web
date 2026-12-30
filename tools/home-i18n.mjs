// Builds the translated home pages from the English home page.
//
//   node tools/home-i18n.mjs extract   update i18n-home/en.json with any new English strings
//   node tools/home-i18n.mjs build     write /<lang>/index.html and js/home-v2.<lang>.js
//   node tools/home-i18n.mjs check     list missing or inconsistent translations
//
// Sources of truth: /index.html and /js/home-v2.js (English) plus one dictionary
// per language in i18n-home/<lang>.json:
//   { "locale": "lt-LT", "rx": { ...keyword patterns for "Try your own" }, "t": { "<id>": "translation" } }
// i18n-home/en.json maps every id to its English string. A string with no translation
// falls back to English. Do not edit the generated /<lang>/index.html by hand.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => path.join(ROOT, ...a);
const SITE = 'https://www.swiftrix.eu';

export const LANGS = {
  lt: { name: 'Lietuvių', html: 'lt', og: 'lt_LT' },
  de: { name: 'Deutsch', html: 'de', og: 'de_DE' },
  fr: { name: 'Français', html: 'fr', og: 'fr_FR' },
  es: { name: 'Español', html: 'es', og: 'es_ES' },
  no: { name: 'Norsk', html: 'no', og: 'nb_NO' },
  da: { name: 'Dansk', html: 'da', og: 'da_DK' },
  fi: { name: 'Suomi', html: 'fi', og: 'fi_FI' },
  sv: { name: 'Svenska', html: 'sv', og: 'sv_SE' },
  pt: { name: 'Português', html: 'pt', og: 'pt_PT' },
  lv: { name: 'Latviešu', html: 'lv', og: 'lv_LV' },
  pl: { name: 'Polski', html: 'pl', og: 'pl_PL' },
};
// languages that have their own /projects page
const HAS_PROJECTS = new Set(['lt', 'de']);
// languages that have their own "describe your problem" page; the others leave that section out
const PROBLEM = { lt: '/lt/problema', lv: '/lv/problema', pl: '/pl/problem' };
// strings needed only by the languages above
const PROBLEM_IDS = new Set(['512', '513', '514']);

const read = f => fs.readFileSync(P(f), 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(P(f)), { recursive: true }); fs.writeFileSync(P(f), s); };
const readJson = f => (fs.existsSync(P(f)) ? JSON.parse(read(f)) : null);

/* ---------- which strings are text for people ---------- */
const NEVER = new Set(['Swiftrix', 'ERP', 'CRM', 'PDF', 'Enter', 'NL', 'Hakom', 'Aluprint', 'Gaya', 'Geosoul', 'Upshift',
  'Escape', 'Baltic Timber', 'Baltic Timber UAB', 'Nordline', 'Nordline Logistics UAB', 'R. Kowalski', 'Jonas, Kaunas', 'Laura Vaitkė',
  'Accounts, Nordline', 'M. Petrov', 'done warn', 'now typing', 'English', 'Lietuvių', 'Deutsch', 'Français', 'Español', 'Norsk', 'Dansk', 'Suomi', 'Svenska', 'Português', 'Latviešu', 'Polski']);
const ENT = { amp: '&', middot: '·', euro: '€', times: '×', rsaquo: '›', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
const decode = s => s.replace(/&(\w+);/g, (m, k) => (k in ENT ? ENT[k] : m));
const encode = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const encAttr = s => encode(s).replace(/"/g, '&quot;');

function isText(s) {
  if (!/\p{L}{2,}/u.test(s)) return false;
  if (NEVER.has(s)) return false;
  if (/@|\.(sk|com|lt|eu)\b/.test(s)) return false;
  if (/^[A-Z]{1,3}-?\d+$/.test(s)) return false;
  return true;
}
function isJsText(v) {
  if (!isText(v)) return false;
  if (/^[.#\[(]|^https?:|\||\\|=>|<|\bvar\(|^\w+=|^[a-z]{2}-[A-Z]{2}$/.test(v)) return false;
  if (!/\s/.test(v) && v === v.toLowerCase()) return false; // identifiers, event names, css words
  if (!/\s/.test(v) && /[a-z][A-Z]/.test(v)) return false; // ArrowDown, viewBox, cMsgs
  return true;
}

/* ---------- HTML ---------- */
const ATTRS = ['aria-label', 'alt', 'placeholder', 'data-v'];
// The hero headline is animated word by word, so each of its two lines is translated
// as a whole and then split back into word spans (first word plain, the rest "sheen").
const H1 = /(<h1 class="hero-h kin">)([\s\S]*?)(<\/h1>)/;
function mapH1(inner, tr) {
  const LINE = /<span class="line">((?:<span class="w[^"]*">[^<]*<\/span>\s*)+)<\/span>\s*/g;
  const lines = [...inner.matchAll(LINE)];
  return inner.replace(LINE, (m, body, offset) => {
    const words = [...body.matchAll(/<span class="w[^"]*">([^<]*)<\/span>/g)].map(x => x[1]);
    const t = tr(words.join(' '));
    if (t == null) return m;
    const idx = lines.findIndex(x => x.index === offset);
    const spans = t.trim().split(/\s+/).map((w, i) => `<span class="w${idx === 0 && i === 0 ? '' : ' sheen'}">${encode(w)}</span>`);
    return `<span class="line">${spans.join(' ')}</span>\n    `;
  });
}
function mapHtml(html, tr) {
  const hold = [];
  html = html.replace(H1, (m, a, inner, c) => { hold.push(a + mapH1(inner, tr) + c); return '\u0000H1\u0000'; });
  const parts = html.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>)/g);
  return parts.map(chunk => {
    if (!chunk) return chunk;
    if (chunk[0] === '<') {
      if (/^<(!--|script|style|svg)/.test(chunk)) return chunk;
      let out = chunk;
      for (const a of ATTRS) {
        if (a === 'data-v' && !/class="fill"/.test(chunk)) continue; // elsewhere it is a view key
        out = out.replace(new RegExp(`(\\s${a}=")([^"]*)(")`, 'g'), (m, a1, v, a3) => {
          const d = decode(v); if (!isText(d)) return m;
          const t = tr(d); return t == null ? m : a1 + encAttr(t) + a3;
        });
      }
      if (/^<meta\s[^>]*name="description"/.test(out)) {
        out = out.replace(/(content=")([^"]*)(")/, (m, a1, v, a3) => { const t = tr(decode(v)); return t == null ? m : a1 + encAttr(t) + a3; });
      }
      return out;
    }
    if (!/\S/.test(chunk)) return chunk;
    const lead = chunk.match(/^\s*/)[0], trail = chunk.match(/\s*$/)[0], core = decode(chunk.trim());
    if (!isText(core)) return chunk;
    const t = tr(core);
    return t == null ? chunk : lead + encode(t) + trail;
  }).join('').replace('\u0000H1\u0000', () => hold[0]);
}

/* ---------- JS: find string literals (skips comments and regex literals) ---------- */
function scanJs(src) {
  const toks = [], st = [{ t: 'code', depth: 0 }];
  let i = 0, prev = '', word = '';
  const n = src.length;
  const regexOk = () => prev === '' || '(,=:[!&|?{};+-*%<>~^'.includes(prev) || ['return', 'typeof', 'case', 'in', 'of', 'void'].includes(word);
  while (i < n) {
    const top = st[st.length - 1], c = src[i], d = src[i + 1];
    if (top.t === 'tpl') {
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { if (!top.expr) toks.push({ start: top.start, end: i + 1, kind: 'tpl' }); st.pop(); i++; prev = '"'; word = ''; continue; }
      if (c === '$' && d === '{') { top.expr = true; st.push({ t: 'code', depth: 0 }); i += 2; prev = '{'; continue; }
      i++; continue;
    }
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === "'" || c === '"') {
      const s = i; i++;
      while (i < n && src[i] !== c) i += src[i] === '\\' ? 2 : 1;
      i++; toks.push({ start: s, end: i, kind: 'str' }); prev = '"'; word = ''; continue;
    }
    if (c === '`') { st.push({ t: 'tpl', start: i, expr: false }); i++; continue; }
    if (c === '/' && regexOk()) {
      i++; let cls = false;
      while (i < n) { const x = src[i]; if (x === '\\') { i += 2; continue; } if (x === '[') cls = true; else if (x === ']') cls = false; else if (x === '/' && !cls) break; i++; }
      i++; while (/[a-z]/i.test(src[i] || '')) i++;
      prev = '/'; word = ''; continue;
    }
    if (c === '{') top.depth++;
    if (c === '}') {
      if (top.depth === 0 && st.length > 1 && st[st.length - 2].t === 'tpl') { st.pop(); i++; continue; }
      top.depth--;
    }
    if (/[A-Za-z_$]/.test(c)) { let j = i; while (/[\w$]/.test(src[j] || '')) j++; word = src.slice(i, j); prev = 'a'; i = j; continue; }
    if (/\d/.test(c)) { let j = i; while (/[\w.]/.test(src[j] || '')) j++; prev = '0'; word = ''; i = j; continue; }
    if (!/\s/.test(c)) { prev = c; word = ''; }
    i++;
  }
  return toks;
}
const literalValue = lit => new Function('return ' + lit)();
function mapJs(src, tr) {
  const toks = scanJs(src).map(t => ({ ...t, value: literalValue(src.slice(t.start, t.end)) })).filter(t => isJsText(t.value.trim()));
  let out = '', pos = 0;
  for (const t of toks) {
    out += src.slice(pos, t.start); pos = t.end;
    const core = t.value.trim(), tt = tr(core);
    if (tt == null) { out += src.slice(t.start, t.end); continue; }
    out += JSON.stringify(t.value.match(/^\s*/)[0] + tt + t.value.match(/\s*$/)[0]);
  }
  return out + src.slice(pos);
}

/* ---------- english dictionary ---------- */
function collect() {
  const found = [];
  mapHtml(read('index.html'), s => (found.push(s), null));
  mapJs(read('js/home-v2.js'), s => (found.push(s), null));
  return found;
}
function extract() {
  const en = readJson('i18n-home/en.json') || {};
  const have = new Set(Object.values(en));
  let next = Math.max(0, ...Object.keys(en).map(Number)) + 1, added = 0;
  for (const s of collect()) if (!have.has(s)) { en[next++] = s; have.add(s); added++; }
  const live = new Set(collect());
  const stale = Object.entries(en).filter(([, v]) => !live.has(v)).map(([k]) => k);
  write('i18n-home/en.json', JSON.stringify(en, null, 1) + '\n');
  console.log(`en.json: ${Object.keys(en).length} strings (${added} new)` + (stale.length ? `, ${stale.length} no longer used: ${stale.join(',')}` : ''));
}

/* ---------- build ---------- */
const slots = s => (s.match(/\{\w+\}/g) || []).sort().join(',');
function dict(lang) {
  const en = readJson('i18n-home/en.json'), d = readJson(`i18n-home/${lang}.json`);
  if (!d) return null;
  const byEn = new Map();
  for (const [id, text] of Object.entries(en)) if (d.t[id] != null && d.t[id] !== '') byEn.set(text, d.t[id]);
  return { d, byEn };
}
function headBlock(lang) {
  const alt = ['<link rel="alternate" hreflang="en" href="' + SITE + '/">']
    .concat(Object.keys(LANGS).map(l => `<link rel="alternate" hreflang="${LANGS[l].html}" href="${SITE}/${l}/">`))
    .concat(['<link rel="alternate" hreflang="x-default" href="' + SITE + '/">']);
  const self = lang ? `${SITE}/${lang}/` : `${SITE}/`;
  return ['<link rel="canonical" href="' + self + '">', ...alt].join('\n');
}
function build() {
  const tpl = read('index.html'), js = read('js/home-v2.js');
  // refresh the head block in the english page too
  const withHead = (html, lang, title, desc) => html
    .replace(/<!--i18n-head-->[\s\S]*?<!--\/i18n-head-->/, `<!--i18n-head-->\n${headBlock(lang)}\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Swiftrix">\n<meta property="og:title" content="${encAttr(title)}">\n<meta property="og:description" content="${encAttr(desc)}">\n<meta property="og:url" content="${lang ? `${SITE}/${lang}/` : `${SITE}/`}">\n<meta property="og:image" content="${SITE}/assets/favicon-512.png">\n<!--/i18n-head-->`);
  const titleOf = h => decode(h.match(/<title>([^<]*)<\/title>/)[1]);
  const descOf = h => decode(h.match(/name="description" content="([^"]*)"/)[1]);
  fs.writeFileSync(P('index.html'), withHead(tpl, null, titleOf(tpl), descOf(tpl)));

  for (const lang of Object.keys(LANGS)) {
    const x = dict(lang);
    if (!x) { console.log(`${lang}: no dictionary, skipped`); continue; }
    const tr = s => (x.byEn.has(s) ? x.byEn.get(s) : null);
    let html = mapHtml(tpl, tr);
    html = html.replace('<html lang="en">', `<html lang="${LANGS[lang].html}">`);
    html = withHead(html, lang, titleOf(html), descOf(html));
    html = html.replace(/class="brand" href="\/"/g, `class="brand" href="/${lang}/"`);
    html = html.replace('src="/js/home-v2.js"', `src="/js/home-v2.${lang}.js"`);
    html = html.replace(/href="https:\/\/swiftrix\.eu\/demo"/g, `href="/${lang}/demo"`);
    if (HAS_PROJECTS.has(lang)) html = html.replace('href="https://swiftrix.eu/projects"', `href="/${lang}/projects"`);
    html = PROBLEM[lang] ? html.replace('href="/problem"', `href="${PROBLEM[lang]}"`)
      : html.replace(/<!-- PROBLEM LINK -->[\s\S]*?<\/section>\s*/, '');
    html = html.replace(' aria-current="page"', '').replace(`<a href="/${lang}/" `, `<a href="/${lang}/" aria-current="page" `);
    write(`${lang}/index.html`, html);

    let out = mapJs(js, tr);
    out = out.replace(/https:\/\/swiftrix\.eu\/demo(\/\w+)?/g, `/${lang}/demo`);
    const l10n = { locale: x.d.locale, rx: x.d.rx || {} };
    write(`js/home-v2.${lang}.js`, `window.HOME_L10N=${JSON.stringify(l10n)};\n` + out);
    console.log(`${lang}: built`);
  }
}

/* ---------- check ---------- */
function check() {
  const en = readJson('i18n-home/en.json');
  let bad = 0;
  for (const lang of Object.keys(LANGS)) {
    const d = readJson(`i18n-home/${lang}.json`);
    if (!d) { console.log(`${lang}: missing file`); bad++; continue; }
    const missing = [], slotBad = [], extra = [], same = [];
    for (const [id, s] of Object.entries(en)) {
      const t = d.t[id];
      if (PROBLEM_IDS.has(id) && !PROBLEM[lang]) continue;
      if (t == null || t === '') { missing.push(id); continue; }
      if (slots(s) !== slots(t)) slotBad.push(id);
      if (/[<>]/.test(t)) slotBad.push(id);
      if (t === s && /\s/.test(s) && s.length > 12) same.push(id);
    }
    for (const id of Object.keys(d.t)) if (!(id in en)) extra.push(id);
    const rxNeed = ['angry', 'status', 'quote', 'booking', 'invoice', 'order', 'thanks', 'units', 'days', 'week', 'prep'].filter(k => !(d.rx && d.rx[k]));
    const line = [`missing ${missing.length}`, `slot/markup problems ${slotBad.length}`, `unknown ids ${extra.length}`, `identical to English ${same.length}`, `rx missing ${rxNeed.length}`].join(', ');
    console.log(`${lang}: ${line}`);
    if (missing.length) console.log('   missing:', missing.join(','));
    if (slotBad.length) console.log('   slot/markup:', slotBad.join(','));
    if (extra.length) console.log('   unknown:', extra.join(','));
    if (same.length) console.log('   same:', same.join(','));
    if (rxNeed.length) console.log('   rx:', rxNeed.join(','));
    bad += missing.length + slotBad.length + extra.length + rxNeed.length;
  }
  process.exitCode = bad ? 1 : 0;
}

const cmd = process.argv[2];
if (cmd === 'extract') extract();
else if (cmd === 'build') build();
else if (cmd === 'check') check();
else if (!process.argv[1] || !/home-i18n/.test(process.argv[1])) { /* imported */ }
else console.log('usage: node tools/home-i18n.mjs extract|build|check');
