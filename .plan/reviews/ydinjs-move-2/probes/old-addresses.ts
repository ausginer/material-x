/**
 * Serves a built `.docs` at a domain's root as GitHub Pages does, and beside it
 * the old address, which answers `/material-x/<path>` with a 301 to `/<path>`
 * at the domain. In the engine that the first argument names, it opens each
 * address of the old sitemap at the old address:
 *
 * - with a query and a fragment, from a page before it, then goes Back;
 * - without its last slash;
 * - with scripts disabled.
 *
 * Every page is the real one. Then it opens every page of the new sitemap, the
 * API's sections, Storybook's manager and every 20th entry, and reports page
 * errors, failed requests, and links that are dead or lead to a redirect.
 *
 * Run it from a checkout with its dependencies: `node <file> chromium|firefox|webkit`.
 * `DOCS` names the built directory, `OLD` the old sitemap.
 */
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

const engine = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const docs = pathToFileURL(process.env['DOCS']! + '/');
const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};
async function find(path: string): Promise<URL | 'slash' | null> {
  const file = new URL('.' + path, docs);
  try {
    if (!(await stat(file)).isDirectory()) return file;
    if (!path.endsWith('/')) return 'slash';
    const page = new URL('index.html', file);
    return (await stat(page)).isFile() ? page : null;
  } catch {
    return null;
  }
}
const listen = (server: ReturnType<typeof createServer>) =>
  new Promise<number>((r) => {
    server.listen(0, '127.0.0.1', () =>
      r((server.address() as AddressInfo).port),
    );
  });
const site = createServer((request, response) => {
  void (async () => {
    const { pathname, search } = new URL(request.url!, 'http://localhost');
    const file = await find(pathname);
    if (file === 'slash')
      return response
        .writeHead(301, { location: pathname + '/' + search })
        .end();
    if (!file)
      return response
        .writeHead(404, { 'content-type': 'text/html' })
        .end(await readFile(new URL('404.html', docs)));
    response
      .writeHead(200, {
        'content-type':
          TYPES[extname(file.pathname)] ?? 'application/octet-stream',
        'cache-control': 'max-age=600',
      })
      .end(await readFile(file));
  })();
});
const origin = 'http://localhost:' + (await listen(site));
const old = createServer((request, response) => {
  if (!request.url!.startsWith('/material-x/'))
    return response.writeHead(404).end();
  response
    .writeHead(301, {
      location: origin + request.url!.slice('/material-x'.length),
    })
    .end();
});
const oldOrigin = 'http://127.0.0.1:' + (await listen(old));
const locs = (xml: string) =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(([, a]) => a!);
const oldPaths = locs(await readFile(process.env['OLD']!, 'utf8'))
  .map((a) => a.slice('https://ausginer.github.io/material-x/'.length))
  .slice(0, Number(process.env['LIMIT'] ?? Infinity));
const newPaths = locs(await readFile(new URL('sitemap.xml', docs), 'utf8')).map(
  (a) => a.slice('https://ydinjs.ausginer.com/'.length),
);
const MOVED = /^(?:$|components\/|spec\/|get-started\/)/u;
const target = (path: string) =>
  '/' + (MOVED.test(path) ? 'material-x/' : '') + path;
const browser = await playwright[engine].launch();
const failures: string[] = [];
const outside = (route: playwright.Route) =>
  route.fulfill({
    status: 200,
    body: '',
    contentType:
      route.request().resourceType() === 'stylesheet'
        ? 'text/css'
        : 'text/plain',
  });
const isOutside = (u: URL) => u.origin !== origin && u.origin !== oldOrigin;
async function pool<T>(items: readonly T[], run: (item: T) => Promise<void>) {
  const work = [...items];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let n = work.shift(); n !== undefined; n = work.shift()) {
        try {
          await run(n);
        } catch (e) {
          failures.push(JSON.stringify(n) + ' ' + String(e).split('\n')[0]);
        }
      }
    }),
  );
}
const counts: Record<string, number> = {};
const count = (k: string) => {
  counts[k] = (counts[k] ?? 0) + 1;
  if (counts[k]! % 20 === 1)
    console.error((performance.now() / 1000).toFixed(0) + ' s', k, counts[k]);
};
const T = { timeout: 60_000 };

await pool(oldPaths, async (path) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route(isOutside, outside);
  try {
    await page.goto(origin + '/llms.txt', T);
    const end = origin + target(path);
    const lead = async (address: string, expected: string) => {
      const answers: number[] = [];
      const listener = (r: playwright.Response) => {
        if (r.request().isNavigationRequest()) answers.push(r.status());
      };
      page.on('response', listener);
      await page.evaluate((a) => {
        location.href = a;
      }, address);
      await page
        .waitForURL((u) => u.href === expected, { ...T, waitUntil: 'load' })
        .catch(() => {});
      page.off('response', listener);
      if (page.url() !== expected)
        failures.push(address + ' ended at ' + page.url());
      else if (answers.at(-1) !== 200)
        failures.push(address + ' answers ' + answers.join());
      if ((await page.locator('main h1').count()) !== 1)
        failures.push(address + ' has no h1');
      await page.goBack(T);
      if (page.url() !== origin + '/llms.txt')
        failures.push(address + ' Back led to ' + page.url());
    };
    await lead(
      oldOrigin + '/material-x/' + path + '?a=b&c=%20d#x-y',
      end + '?a=b&c=%20d#x-y',
    );
    count('query, fragment, Back');
    if (path !== '') {
      await lead(oldOrigin + '/material-x/' + path.slice(0, -1), end);
      count('no last slash, Back');
    }
  } finally {
    await context.close();
  }
});
await pool(oldPaths, async (path) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route(isOutside, outside);
  try {
    await page.goto(oldOrigin + '/material-x/' + path, {
      ...T,
      waitUntil: 'commit',
    });
    await page
      .waitForURL((u) => u.href === origin + target(path), T)
      .catch(() => {});
    if (page.url() !== origin + target(path))
      failures.push('no scripts: ' + path + ' ended at ' + page.url());
    else if ((await page.locator('main h1').count()) !== 1)
      failures.push('no scripts: ' + path + ' has no h1');
    count('scripts disabled');
  } finally {
    await context.close();
  }
});

const index = JSON.parse(
  await readFile(new URL('storybook/index.json', docs), 'utf8'),
) as { entries: Record<string, { id: string; type: string }> };
const entries = Object.values(index.entries);
const links = new Map<string, string>();
const opened = [
  ...newPaths,
  '404.html',
  'api/core/',
  'api/box-quad/',
  'storybook/',
  ...entries
    .filter((_, i) => i % 20 === 0)
    .map((e) => 'storybook/iframe.html?id=' + e.id + '&viewMode=' + e.type),
];
await pool(opened, async (path) => {
  const page = await browser.newPage();
  const found: string[] = [];
  page.on('pageerror', (e) => found.push('uncaught: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('fonts.gstatic.com'))
      found.push('console: ' + m.text());
  });
  page.on('response', (r) => {
    if (r.url().startsWith(origin) && r.status() >= 400)
      found.push(r.status() + ' ' + r.url());
  });
  await page.route(isOutside, outside);
  try {
    await page.goto(origin + '/' + path, { ...T, waitUntil: 'load' });
    await page.waitForTimeout(path.startsWith('storybook/') ? 2500 : 100);
    if (page.url() !== origin + '/' + path && !path.startsWith('storybook/'))
      found.push('ended at ' + page.url());
    if (found.length > 0) failures.push(path + ': ' + found.join(' | '));
    const read = await page.evaluate(() =>
      [...document.querySelectorAll('[href]:not(base, link, use, image)')]
        .map((e) => URL.parse(e.getAttribute('href')!, document.baseURI)?.href)
        .filter((h) => h !== undefined),
    );
    for (const link of read) if (!links.has(link)) links.set(link, path);
    count('pages opened');
  } finally {
    await page.close();
  }
});
for (const [link, from] of links) {
  const u = new URL(link);
  if (u.hostname === 'ausginer.github.io')
    failures.push('old host ' + link + ' on ' + from);
  if (u.origin !== origin && u.hostname !== 'ydinjs.ausginer.com') continue;
  counts['links of the site'] = (counts['links of the site'] ?? 0) + 1;
  const file = await find(u.pathname);
  if (!file) failures.push('dead link ' + link + ' on ' + from);
  if (/^\/(?:$|components|spec|get-started)/u.test(u.pathname))
    failures.push('link to a redirect ' + link + ' on ' + from);
}
const flow = async (
  name: string,
  run: (page: playwright.Page) => Promise<unknown>,
) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route(isOutside, outside);
  try {
    console.log(name + ':', JSON.stringify(await run(page)));
  } catch (e) {
    failures.push(name + ': ' + String(e).split('\n')[0]);
  }
  await context.close();
};
await flow('Storybook at the old root', async (page) => {
  await page
    .goto(
      oldOrigin +
        '/material-x/?path=/docs/' +
        entries[0]!.id +
        '&globals=theme:dark',
      { waitUntil: 'commit' },
    )
    .catch(() => {});
  await page.waitForURL('**/storybook/**', T);
  return page.url().replace(origin, '');
});
await flow('unknown', async (page) => {
  const r = await page.goto(oldOrigin + '/material-x/never-existed/');
  return [r!.status(), page.url().replace(origin, ''), await page.title()];
});
for (const path of [
  '/material-x/roadmap/',
  '/material-x/api/',
  '/material-x/api/box-quad/',
  '/material-x/storybook/',
  '/material-x/llms.txt',
])
  await flow('A1 address ' + path, async (page) =>
    (await page.goto(origin + path))!.status(),
  );
for (const path of [
  '/material-x/spec/components/buttons.md',
  '/material-x/spec/manifest.json',
  '/material-x/llms.txt',
  '/material-x/api/box-quad/',
])
  await flow('old host ' + path, async (page) =>
    (await page.request.get(oldOrigin + path)).status(),
  );
await flow('search from Home, then Enter', async (page) => {
  await page
    .goto(oldOrigin + '/material-x/', { waitUntil: 'commit' })
    .catch(() => {});
  await page.waitForURL(origin + '/material-x/', { ...T, waitUntil: 'load' });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Control+K');
  await page.keyboard.type('button', { delay: 20 });
  await page.waitForSelector('mx-search-view mx-list-link-item');
  const hrefs = await page.$$eval('mx-search-view mx-list-link-item', (l) =>
    l.map((e) => e.getAttribute('href')),
  );
  await page.keyboard.press('Enter');
  await page.waitForURL((u) => u.pathname !== '/material-x/');
  return [
    hrefs.length,
    hrefs[0],
    hrefs.filter(
      (h) =>
        !h!.startsWith('/material-x/') &&
        !h!.startsWith('/roadmap/') &&
        !h!.startsWith('/api/'),
    ),
    page.url().replace(origin, ''),
    await page.title(),
  ];
});
await browser.close();
site.close();
old.close();
site.closeAllConnections();
old.closeAllConnections();
console.log(engine, JSON.stringify(counts), failures.length + ' failures');
for (const f of failures.slice(0, 40)) console.log('  ' + f);
process.exitCode = failures.length > 0 ? 1 : 0;
