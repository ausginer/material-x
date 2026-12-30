/**
 * The time of the first contentful paint of the six pages of row FN3 with
 * scripts disabled and every font held, as the row reads it, in WebKit. It takes
 * turns between two built outputs, each served at a domain's root, so that both
 * meet the same load. `node <file> <main's output> <the head's output> <rounds>`.
 */
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { loadavg } from 'node:os';
import { webkit } from 'playwright';
const [, , mainDir, headDir, rounds] = process.argv;
const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};
const serve = async (dir: string) => {
  const server = createServer(
    (q, s) =>
      void (async () => {
        const { pathname } = new URL(q.url!, 'http://x');
        if (pathname.endsWith('.woff2')) return;
        try {
          let f = join(dir, pathname);
          if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
          s.writeHead(200, {
            'content-type': TYPES[extname(f)] ?? 'application/octet-stream',
            'cache-control': 'max-age=600',
          }).end(await readFile(f));
        } catch {
          s.writeHead(404).end();
        }
      })(),
  );
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
  return 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
};
const PATHS = [
  '',
  'get-started/',
  'components/',
  'roadmap/',
  'spec/',
  'spec/components/navigation-rail/',
];
const sides = [
  ['main', await serve(mainDir!)],
  ['head', await serve(headDir!)],
] as const;
const browser = await webkit.launch();
const all: Record<string, number[]> = {};
for (let round = 0; round < Number(rounds); round += 1)
  for (const path of PATHS)
    for (const [side, origin] of round % 2 ? sides : sides.toReversed()) {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      await page.route(
        (u) => u.origin !== origin,
        () => undefined,
      );
      await page.goto(
        origin +
          '/' +
          (side === 'head' && path === 'roadmap/' ? '' : 'material-x/') +
          path,
        { waitUntil: 'commit' },
      );
      let paint = Infinity;
      for (let i = 0; i < 200 && paint === Infinity; i += 1) {
        paint =
          (await page.evaluate(
            () =>
              performance.getEntriesByName('first-contentful-paint')[0]
                ?.startTime ?? null,
          )) ?? Infinity;
        if (paint === Infinity) await new Promise((r) => setTimeout(r, 50));
      }
      (all[(path || 'Home') + ' ' + side] ??= []).push(Math.round(paint));
      await context.close();
    }
for (const [k, v] of Object.entries(all).sort()) {
  const s = v.toSorted((a, b) => a - b);
  console.log(
    k.padEnd(44),
    'median',
    String(s[s.length >> 1]).padStart(5),
    'min',
    s[0],
    'max',
    s.at(-1),
    'over 1000:',
    s.filter((x) => !(x < 1000)).length + '/' + s.length,
  );
}
for (const side of ['main', 'head']) {
  const s = Object.entries(all)
    .filter(([k]) => k.endsWith(side))
    .flatMap(([, v]) => v)
    .toSorted((a, b) => a - b);
  console.log(
    side,
    'all: median',
    s[s.length >> 1],
    'max',
    s.at(-1),
    'over 1000:',
    s.filter((x) => !(x < 1000)).length + '/' + s.length,
  );
}
console.log(
  'load',
  loadavg()
    .map((x) => x.toFixed(0))
    .join(' '),
);
process.exit(0);
