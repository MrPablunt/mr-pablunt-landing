import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(ROOT, 'dist');

const PUBLIC = [
  'index.html', 'styles.css', 'app.js', 'favicon.svg', 'robots.txt', 'sitemap.xml',
  '9eb94d31cdd165c766a1c5f75e9d3f0a.txt', 'assets', 'fonts'
];

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
if (existsSync(join(ROOT, '.vercel', 'project.json'))) {
  mkdirSync(join(DIST, '.vercel'), { recursive: true });
  cpSync(join(ROOT, '.vercel', 'project.json'), join(DIST, '.vercel', 'project.json'));
}

const walk = (dir, base = '') =>
  readdirSync(dir, { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? walk(join(dir, d.name), join(base, d.name)) : [join(base, d.name)]
  );

const files = PUBLIC.flatMap(p => {
  const abs = join(ROOT, p);
  return statSync(abs).isDirectory() ? walk(abs, p) : [p];
});

let bytes = 0;
for (const rel of files) {
  mkdirSync(join(DIST, rel, '..'), { recursive: true });
  cpSync(join(ROOT, rel), join(DIST, rel));
  bytes += statSync(join(DIST, rel)).size;
}

const md5 = f => createHash('md5').update(readFileSync(join(DIST, f))).digest('hex');
console.log(JSON.stringify({
  dist: DIST, archivos: files.length, bytes,
  md5: { 'index.html': md5('index.html'), 'styles.css': md5('styles.css'), 'app.js': md5('app.js') }
}, null, 1));
