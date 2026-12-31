/**
 * Reads the built `.docs` without a browser: the redirects, the addresses under
 * the site's origin in every page outside Storybook, and the two sitemaps.
 * `node scan-links.mjs <.docs> <the old sitemap>`
 */
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
const d = process.argv[2];
const files = (await readdir(d, { recursive: true })).filter(
  (f) => f.endsWith('.html') && !f.startsWith('storybook/'),
);
const O = 'https://ydinjs.ausginer.com';
const red = [],
  pages = [];
const T = new Map();
for (const f of files) {
  const t = await readFile(join(d, f), 'utf8');
  T.set(f, t);
  (t.includes('This page has moved') ? red : pages).push(f);
}
console.log(
  'html',
  files.length,
  'redirects',
  red.length,
  'pages',
  pages.length,
);
console.log(
  'redirects outside components/spec/get-started:',
  red.filter((f) => !/^(components|spec|get-started)\//.test(f)).sort(),
);
const bad = new Map(),
  dead = new Map();
let n = 0;
const find = async (p) => {
  try {
    const s = await stat(join(d, decodeURI(p)));
    if (s.isFile()) return p;
    const q = p.replace(/\/?$/, '/') + 'index.html';
    return (await stat(join(d, decodeURI(q)))).isFile() ? q : null;
  } catch {
    return null;
  }
};
for (const f of pages) {
  const base = O + '/' + f.replace(/(?<![^/])index\.html$/, '');
  for (const [, a] of T.get(f).matchAll(/\s(?:href|src|content)="([^"]*)"/g)) {
    let u;
    try {
      u = new URL(a.replaceAll('&amp;', '&'), base);
    } catch {
      continue;
    }
    if (u.origin !== O) continue;
    if (!/^(\/|https:|\.|#|[a-z_-]+\/)/i.test(a)) continue;
    n++;
    const r = await find(u.pathname);
    if (!r) {
      dead.set(u.pathname, f);
      continue;
    }
    if (red.includes(r.replace(/^\//, ''))) bad.set(u.pathname, f);
  }
}
console.log(
  'addresses read',
  n,
  'to a redirect',
  [...bad],
  'dead',
  [...dead].slice(0, 20),
);
for (const f of red) {
  const t = T.get(f);
  const m = /\)\("([^"]*)",(null|"[^"]*")\)<\/script>/.exec(t);
  const c = /canonical" href="([^"]*)"/.exec(t)[1],
    l = /<a href="([^"]*)"/.exec(t)[1],
    nr = /url=([^"]*)"/.exec(t)[1];
  if (
    !m ||
    m[1] !== l ||
    l !== nr ||
    c !== O + l ||
    !(await find(l)) ||
    red.includes((await find(l)).replace(/^\//, ''))
  )
    console.log('BAD', f, m && m[1], l, nr, c);
}
const sm = [
  ...(await readFile(join(d, 'sitemap.xml'), 'utf8')).matchAll(/<loc>([^<]*)/g),
].map((x) => x[1].slice(O.length + 1));
console.log(
  'sitemap',
  sm.length,
  'redirect in it',
  sm.filter((p) => red.includes(p + 'index.html')),
);
const old = [
  ...(await readFile(process.argv[3], 'utf8')).matchAll(/<loc>([^<]*)/g),
].map((x) => x[1].split('/material-x/')[1]);
console.log(
  'old',
  old.length,
  'without a file',
  (await Promise.all(old.map(async (p) => [p, await find('/' + p)]))).filter(
    (x) => !x[1],
  ),
);
