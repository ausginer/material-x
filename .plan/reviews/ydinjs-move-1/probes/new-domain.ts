/**
 * Serves the built `.docs` as GitHub Pages does once the custom domain is set:
 * the output at the domain's root, and a second server for the old address that
 * answers `/material-x/<path>` with a 301 to `/<path>` at the domain. Then, in
 * the engine that the first argument names:
 *
 * - opens each page of `sitemap.xml` and each API section at its old address,
 *   and again in the copy, where the pages' links lead;
 * - opens Storybook's manager and every 20th entry in both places;
 * - fails on a page error, a console error, a failed or 4xx/5xx request, a page
 *   that ends at an unexpected address, and a link that leads to no file;
 * - walks four flows: the search, a stored scheme, a Storybook address of the
 *   old Home, and an address that never existed.
 *
 * A request to another host gets an empty answer, so a message on a font of
 * `fonts.gstatic.com`, which is then no font, isn't a failure.
 *
 * Run from the repository root: `node <this file> chromium|firefox|webkit`, and
 * a number after it to open only that many paths. `DOCS` names another directory
 * than `.docs`, such as the files of CI's artifact.
 */
import { readFile, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as playwright from 'playwright';

const engine = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const limit = Number(process.argv[3] ?? Infinity);
const docs = process.env['DOCS']
  ? pathToFileURL(process.env['DOCS'] + '/')
  : new URL('../../../../.docs/', import.meta.url);
const OLD = 'https://ausginer.github.io';
const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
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
const listen = (server: Server) =>
  new Promise<number>((resolve) => {
    server.listen(0, '127.0.0.1', () =>
      resolve((server.address() as AddressInfo).port),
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

const sitemap = await readFile(new URL('sitemap.xml', docs), 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(([, a]) =>
  a!.slice((OLD + '/material-x/').length),
);
const index = JSON.parse(
  await readFile(new URL('storybook/index.json', docs), 'utf8'),
) as { entries: Record<string, { id: string; type: string }> };
const stories = Object.values(index.entries)
  .filter((_, i) => i % 20 === 0)
  .map((e) => 'storybook/iframe.html?id=' + e.id + '&viewMode=' + e.type);
const paths = [
  ...pages,
  'api/core/',
  'api/box-quad/',
  'storybook/',
  ...stories,
].slice(0, limit);

const outside = (route: playwright.Route) =>
  route.fulfill({
    status: 200,
    body: '',
    contentType:
      route.request().resourceType() === 'stylesheet'
        ? 'text/css'
        : 'text/plain',
  });

const browser = await playwright[engine].launch();
const failures: string[] = [];
const links = new Map<string, string>();
let opened = 0;

async function open(start: string, end: string): Promise<void> {
  const page = await browser.newPage();
  const found: string[] = [];
  page.on('pageerror', (e) => found.push('uncaught: ' + e.message));
  page.on('console', (m) => {
    if (
      m.type() === 'error' &&
      !m.text().includes('https://fonts.gstatic.com/')
    )
      found.push('console: ' + m.text() + ' ' + m.location().url);
  });
  page.on('requestfailed', (r) => {
    if (r.url().startsWith(origin))
      found.push('failed: ' + r.url() + ' ' + r.failure()?.errorText);
  });
  page.on('response', (r) => {
    if (r.url().startsWith(origin) && r.status() >= 400)
      found.push(r.status() + ': ' + r.url());
  });
  await page.route(
    (u) => u.origin !== origin && u.origin !== oldOrigin,
    outside,
  );
  try {
    await page.goto(start, { waitUntil: 'load' });
    await page.waitForTimeout(start.includes('storybook/') ? 1500 : 100);
    if (!page.url().startsWith(end)) found.push('ended at ' + page.url());
    const observed = found.length;
    const read = await page.evaluate(() =>
      [...document.querySelectorAll('[href]:not(base, link, use, image)')]
        .map((e) => URL.parse(e.getAttribute('href')!, document.baseURI)?.href)
        .filter((h) => h !== undefined),
    );
    for (const link of read) if (!links.has(link)) links.set(link, start);
    if (observed > 0)
      failures.push(start + '\n    ' + found.slice(0, observed).join('\n    '));
  } catch (error) {
    failures.push(start + '\n    ' + String(error));
  }
  opened += 1;
  await page.close();
}

const work = paths.flatMap((path) => [
  [oldOrigin + '/material-x/' + path, origin + '/' + path] as const,
  [origin + '/material-x/' + path, origin + '/material-x/' + path] as const,
]);
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let next = work.shift(); next; next = work.shift())
      await open(...next);
  }),
);

// Where each link leads, with GitHub's redirect applied to an old address.
const kinds = { copy: 0, root: 0, old: 0, outside: 0 };
for (const [link, from] of links) {
  const target = new URL(link);
  let path = target.pathname;
  if (target.origin === OLD) {
    kinds.old += 1;
    path = path.startsWith('/material-x/')
      ? path.slice('/material-x'.length)
      : '/none';
  } else if (target.origin === origin)
    kinds[path.startsWith('/material-x/') ? 'copy' : 'root'] += 1;
  else {
    kinds.outside += 1;
    continue;
  }
  if (!(await find(path))) failures.push('dead link ' + link + ' on ' + from);
}
console.log(
  engine,
  opened,
  'pages opened;',
  links.size,
  'links',
  JSON.stringify(kinds),
);

const flow = async (
  name: string,
  run: (page: playwright.Page) => Promise<unknown>,
) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.route(
    (u) => u.origin !== origin && u.origin !== oldOrigin,
    outside,
  );
  try {
    console.log(name + ':', JSON.stringify(await run(page)));
  } catch (error) {
    failures.push(name + ': ' + String(error));
  }
  await context.close();
};
await flow('storybook address', async (page) => {
  await page.goto(
    oldOrigin +
      '/material-x/?path=/docs/' +
      Object.values(index.entries)[0]!.id,
    { waitUntil: 'load' },
  );
  await page.waitForURL('**/storybook/**');
  return page.url().replace(origin, '');
});
await flow('unknown address', async (page) => {
  const response = await page.goto(oldOrigin + '/material-x/never-existed/');
  return [
    response!.status(),
    page.url().replace(origin, ''),
    await page.title(),
  ];
});
await flow('stored scheme, root then copy', async (page) => {
  await page.goto(oldOrigin + '/material-x/');
  await page.evaluate(() => localStorage.setItem('mx-site-scheme', 'dark'));
  const seen = [];
  for (const path of [
    '/',
    '/material-x/',
    '/components/buttons/',
    '/material-x/components/buttons/',
  ]) {
    const response = await page.goto(origin + path);
    seen.push([
      path,
      response!.status(),
      await page.evaluate(() => document.documentElement.dataset['scheme']),
    ]);
  }
  return seen;
});
await flow('search from the root Home, then Enter', async (page) => {
  await page.goto(oldOrigin + '/material-x/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  await page.keyboard.press('Control+K');
  await page.keyboard.type('button', { delay: 20 });
  await page.waitForSelector('mx-search-view mx-list-link-item');
  const first = await page.getAttribute(
    'mx-search-view mx-list-link-item',
    'href',
  );
  const count = await page.textContent('mx-search-view [role=status]');
  await page.keyboard.press('Enter');
  await page.waitForURL((u) => u.pathname !== '/');
  return [count, first, page.url().replace(origin, ''), await page.title()];
});

await browser.close();
site.close();
old.close();
console.log(failures.length + ' failures');
for (const failure of failures.slice(0, 40)) console.log('  ' + failure);
process.exitCode = failures.length > 0 ? 1 : 0;
