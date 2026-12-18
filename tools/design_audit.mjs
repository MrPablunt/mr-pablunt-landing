import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';

const URL = process.argv[2] || 'https://mr-pablunt.vercel.app/';
const b = await chromium.launch();

const styleOf = (p, sel, props) => p.evaluate(([sel, props]) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const cs = getComputedStyle(el);
  const out = {};
  for (const p2 of props) out[p2] = cs[p2];
  const r = el.getBoundingClientRect();
  return {...out, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y + scrollY)};
}, [sel, props]);

const boxes = (p, sels) => p.evaluate((sels) => {
  const out = {};
  for (const s of sels) {
    const el = document.querySelector(s);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    out[s] = {x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height)};
  }
  return out;
}, sels);

const typography = (p, sels) => p.evaluate((sels) => {
  const out = {};
  for (const s of sels) {
    const el = document.querySelector(s);
    if (!el) continue;
    const cs = getComputedStyle(el);
    out[s] = {size: cs.fontSize, lh: cs.lineHeight, ls: cs.letterSpacing, wt: cs.fontWeight,
              ff: cs.fontFamily.split(',')[0], transform: cs.textTransform, color: cs.color};
  }
  return out;
}, sels);

const sections = (p) => p.evaluate(() => [...document.querySelectorAll('main section, section')].map(s => {
  const cs = getComputedStyle(s);
  const r = s.getBoundingClientRect();
  const head = s.querySelector('.sec-head');
  const hr = head ? head.getBoundingClientRect() : null;
  return {id: s.id, h: Math.round(r.height), padT: cs.paddingTop, padB: cs.paddingBottom,
          headToContent: hr ? Math.round((s.querySelector('.sec-head + *, .wrap > :nth-child(2)')?.getBoundingClientRect().top ?? 0) - hr.bottom) : null};
}));

const report = {};
for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['movil', 390, 844]]) {
  const p = await b.newPage({viewport: {width, height}, deviceScaleFactor: name === 'movil' ? 3 : 2});
  await p.goto(URL, {waitUntil: 'load'});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  const sel = {
    hero: ['.hero-mark', '.hero-chip', '.hero h1', '.hero-alias', '.hero-lead', '.hero-cta'],
    sec: ['.eyebrow', 'h2', '.sec-desc', 'body', '.btn-primary', '.btn-ghost', '.nav-links a'],
    app: ['.app-steps li', '.am', '.app-panel', '.app-meters div', '.app-note']
  };
  const t = {};
  for (const k of [...sel.hero, ...sel.sec, ...sel.app]) t[k] = await styleOf(p, k,
    ['fontSize', 'lineHeight', 'letterSpacing', 'fontWeight', 'fontFamily', 'textTransform', 'color', 'backgroundColor', 'padding', 'borderRadius', 'marginBottom', 'marginTop']);
  const bx = await boxes(p, [...sel.hero, ...sel.app, '.wrap', '.nav', '.nav-links', '.hero']);
  const tap = await p.evaluate(() => [...document.querySelectorAll('a.btn, button, .nav-links a, input, select')]
    .map(e => { const r = e.getBoundingClientRect(); return {t: (e.textContent || e.value || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height)}; })
    .filter(e => e.h > 0 && (e.h < 44 || e.w < 44)));
  report[name] = {width, tipografia: t, cajas: bx, tapPequenos: tap, secciones: await sections(p)};
  await p.screenshot({path: `tools/_out/audit-${name}-hero.png`, clip: {x: 0, y: 0, width, height}});
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(900);
  await p.screenshot({path: `tools/_out/audit-${name}-full.png`, fullPage: true});
  await p.close();
}
writeFileSync('tools/_out/audit.json', JSON.stringify(report, null, 1));
console.log('listo', Object.keys(report).join(', '));
await b.close();
