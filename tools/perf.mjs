import { chromium } from 'playwright';

const URL = process.argv[2] || 'https://mr-pablunt.vercel.app/';
const b = await chromium.launch();
const runs = [];

for (let i = 0; i < 3; i++) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  let bytes = 0, reqs = 0;
  page.on('response', r => { reqs++; bytes += +(r.headers()['content-length'] || 0); });
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
  const m = await page.evaluate(() => new Promise(res => {
    let lcp = null;
    new PerformanceObserver(l => { const e = l.getEntries().pop(); if (e) lcp = { ms: Math.round(e.startTime), tag: e.element?.tagName, id: e.element?.id || e.element?.className || '', url: e.url || '' }; }).observe({ type: 'largest-contentful-paint', buffered: true });
    let cls = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    setTimeout(() => {
      const n = performance.getEntriesByType('navigation')[0];
      res({ lcp, cls: +cls.toFixed(3), ttfb: Math.round(n.responseStart), dom: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) });
    }, 2500);
  }));
  runs.push({ ...m, peticiones: reqs, kb: Math.round(bytes / 1024) });
  await ctx.close();
}
console.log(JSON.stringify({ url: URL, runs }, null, 1));
await b.close();
