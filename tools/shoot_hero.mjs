import { chromium } from 'playwright';

const url = process.argv[2] || 'http://127.0.0.1:4173/';
const b = await chromium.launch();
for (const [w, h, name] of [[1440, 900, 'hero-1440'], [390, 844, 'hero-390']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load', timeout: 60000 });
  await p.waitForTimeout(1400);
  const vis = await p.evaluate(() => {
    const s = document.querySelector('.hero-title .ht-block');
    const r = s.getBoundingClientRect();
    const cs = getComputedStyle(s);
    return { opacity: cs.opacity, w: Math.round(r.width), h: Math.round(r.height), bg: cs.backgroundColor };
  });
  await p.screenshot({ path: 'tools/_out/' + name + '.png' });
  const rm = await ctx.newPage();
  await rm.emulateMedia({ reducedMotion: 'reduce' });
  await rm.goto(url, { waitUntil: 'load', timeout: 60000 });
  await rm.waitForTimeout(600);
  const rmVis = await rm.evaluate(() => {
    const o = [...document.querySelectorAll('.hero .wrap>[data-rise]')].map(e => getComputedStyle(e).opacity);
    return o;
  });
  await rm.screenshot({ path: 'tools/_out/hero-' + w + '-reducido.png' });
  console.log(JSON.stringify({ name, vis, reducidosoOpacity: rmVis }));
  await ctx.close();
}
await b.close();
