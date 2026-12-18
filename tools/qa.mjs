import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const eq = argv.find(a => a.startsWith('--' + k + '='));
  if (eq) return eq.slice(k.length + 3);
  const i = argv.indexOf('--' + k);
  return i >= 0 ? argv[i + 1] : d;
};
const URL = arg('url', 'http://127.0.0.1:4173/');
const checkLinks = argv.includes('--links');
const WIDTHS = [320, 390, 768, 1024, 1440];

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
let bytes = 0, reqs = 0;

page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 150)); });
page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 150)));
page.on('response', r => { reqs++; bytes += +(r.headers()['content-length'] || 0); });

const out = { url: URL };
await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
out.inicial = { peticiones: reqs, kb: Math.round(bytes / 1024) };

const vitals = await page.evaluate(() => new Promise(res => {
  let lcp = 0, lcpe = '', cls = 0;
  new PerformanceObserver(l => { const e = l.getEntries().pop(); if (e) { lcp = Math.round(e.startTime); lcpe = (e.element?.tagName || '') + '.' + (e.element?.className || e.element?.id || ''); } }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  setTimeout(() => {
    const n = performance.getEntriesByType('navigation')[0];
    res({ lcp, lcpEl: lcpe.slice(0, 40), cls: +cls.toFixed(3), ttfb: Math.round(n.responseStart), load: Math.round(n.loadEventEnd) });
  }, 2000);
}));
out.vitals = vitals;

out.overflow = {};
for (const w of WIDTHS) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.waitForTimeout(320);
  out.overflow[w] = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}
await page.setViewportSize({ width: 1440, height: 900 });

out.catalogo = {
  total: await page.locator('#trackList .track').count(),
  etiqueta: await page.locator('#trackCount').innerText(),
  barra: await page.locator('#catalogTotal').innerText()
};
await page.locator('.chip[data-filter="collab"]').click();
await page.waitForTimeout(250);
out.catalogo.filtrado = await page.locator('#trackList .track:visible').count();
await page.locator('.chip[data-filter="all"]').click();
await page.waitForTimeout(250);
out.catalogo.reabierto = await page.locator('#trackList .track').count();

const faq = page.locator('.faq-item').first();
await faq.locator('.faq-q').click();
await page.waitForTimeout(450);
out.faqAbierto = Math.round(await faq.locator('.faq-a').evaluate(e => e.getBoundingClientRect().height));
await faq.locator('.faq-q').click();
await page.waitForTimeout(450);
out.faqCerrado = Math.round(await faq.locator('.faq-a').evaluate(e => e.getBoundingClientRect().height));

await page.locator('#bookForm button[type=submit]').click();
await page.waitForTimeout(300);
out.submitVacio = {
  campos: await page.locator('.field[data-error]').count(),
  toast: (await page.locator('#toast').innerText()).trim()
};
await page.fill('#fName', 'Prueba QA');
await page.fill('#fContact', '527771112223');
await page.selectOption('#fNeed', { index: 1 });
await page.fill('#fMsg', 'Quiero un verso para un tema de boom bap, para marzo.');
await page.locator('#bookForm button[type=submit]').click();
await page.waitForTimeout(500);
out.submitValido = {
  visible: await page.locator('#result').isVisible(),
  wa: (await page.locator('#resultWa').getAttribute('href') || '').slice(0, 42)
};

out.facade = {
  presente: await page.locator('#ytFacade').count(),
  iframeYT: await page.locator('.player iframe').count()
};
await page.locator('#ytFacade').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
await page.locator('#ytFacade').click();
await page.waitForTimeout(3500);
out.facade.iframeTrasClick = await page.locator('.player iframe[src*="youtube-nocookie"]').count();

await page.evaluate(() => window.scrollTo(0, document.querySelector('#escuchar').offsetTop + 1400));
await page.waitForTimeout(4000);
out.spotify = {
  montados: await page.locator('.embed-slot iframe').count(),
  placeholders: await page.locator('.embed-ph').count()
};

out.app = {
  seccion: await page.locator('#app').count(),
  navEnlace: await page.locator('.nav-links a[href="#app"]').count(),
  pasos: await page.locator('#app .app-steps li').count(),
  modos: await page.locator('#app .am').count(),
  medidores: await page.locator('#app .app-meters div').count(),
  ctas: await page.locator('#app .app-cta a').count(),
  ctaCodigo: await page.locator('#app .app-cta a[href*="github"]').count(),
  svgEtiquetado: await page.locator('#app svg[role="img"][aria-label]').count()
};

out.recursos = await page.evaluate(() => ({
  imgs: [...document.images].length,
  sinAlt: [...document.images].filter(i => !i.hasAttribute('alt')).length,
  sinDecodificar: [...document.images].filter(i => !i.naturalWidth).length,
  inputsSinLabel: [...document.querySelectorAll('input,select,textarea')].filter(i => !document.querySelector(`label[for="${i.id}"]`) && !i.getAttribute('aria-label')).length,
  iframesSinTitle: [...document.querySelectorAll('iframe')].filter(f => !f.title).length,
  h1: document.querySelectorAll('h1').length,
  fuentes: { manrope: document.fonts.check('16px Manrope'), grotesk: document.fonts.check('16px "Space Grotesk"'), mono: document.fonts.check('16px "IBM Plex Mono"') }
}));

out.jsonld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => {
  try { const j = JSON.parse(s.textContent); return j['@graph'] ? j['@graph'].map(g => g['@type']) : [j['@type']]; }
  catch (e) { return ['ERROR PARSE']; }
}).flat());

out.prohibido = await page.evaluate(() => {
  const h = document.documentElement.innerHTML;
  return {
    seccionFlujoLocal: document.querySelectorAll('#flujo-local, [href="#flujo-local"]').length,
    beaconFlujo: (h.match(/flujolocal/gi) || []).length,
    secciones: document.querySelectorAll('main section[id]').length
  };
});

if (checkLinks) {
  const hrefs = [...new Set(await page.evaluate(() => [...document.querySelectorAll('a[href^="http"]')].map(a => a.href)))];
  const dead = [];
  for (const u of hrefs) {
    try {
      const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 Chrome/126' } });
      if (r.status >= 400) dead.push([u, r.status]);
    } catch (e) { dead.push([u, 'ERR ' + e.name]); }
  }
  out.enlaces = { total: hrefs.length, muertos: dead };
}

out.errors = errors;
const red = Object.values(out.overflow).some(v => v !== 0) || errors.length ||
  out.catalogo.total !== out.catalogo.reabierto || out.recursos.sinDecodificar ||
  out.vitals.lcp > 2000 || out.vitals.cls > 0.1 || out.recursos.sinAlt ||
  out.recursos.iframesSinTitle || out.jsonld.includes('ERROR PARSE') ||
  out.prohibido.seccionFlujoLocal || !out.jsonld.includes('SoftwareApplication') ||
  out.app.seccion !== 1 || out.app.navEnlace !== 1 || out.app.pasos !== 3 ||
  out.app.modos !== 3 || out.app.ctas !== 2 || out.app.ctaCodigo !== 0 || !out.app.svgEtiquetado ||
  (out.enlaces && out.enlaces.muertos.length);
out.VERDE = !red;
console.log(JSON.stringify(out, null, 1));
await b.close();
process.exit(red ? 1 : 0);
