import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';

const src = pathToFileURL('design/palette.html').href;
const out = process.argv[2] || 'design/palette.png';
const b = await chromium.launch();
const p = await b.newPage({viewport: {width: 1180, height: 900}, deviceScaleFactor: 2});
await p.goto(src, {waitUntil: 'load'});
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
const h = await p.evaluate(() => document.body.scrollHeight);
console.log('alto', h, 'px');
await p.screenshot({path: out, fullPage: true});
await b.close();
