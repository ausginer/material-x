/**
 * Serves a built `.docs` as GitHub Pages does, with a 301 to a directory's
 * address with its last slash, and opens the real page of each of the five
 * addresses of `RD-276` property 8: with a query and a fragment and then Back,
 * without the last slash, and with scripts disabled. It also opens an entry of
 * Storybook by the redirect's query, every tenth old address, and addresses that
 * property 8 gives up.
 *
 * Run it from a checkout with its dependencies, with `DOCS` as the built
 * directory and `OLD` as the old sitemap: `node <file> chromium|firefox|webkit`.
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
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.woff2': 'font/woff2',
};
const server = createServer((request, response) => {
  void (async () => {
    const { pathname, search } = new URL(request.url!, 'http://localhost');
    let file = new URL('.' + pathname, docs);
    try {
      if ((await stat(file)).isDirectory()) {
        if (!pathname.endsWith('/'))
          return response
            .writeHead(301, { location: pathname + '/' + search })
            .end();
        file = new URL('index.html', file);
      }
      const body = await readFile(file);
      response
        .writeHead(200, {
          'content-type':
            TYPES[extname(file.pathname)] ?? 'application/octet-stream',
          'cache-control': 'max-age=600',
        })
        .end(body);
    } catch {
      response
        .writeHead(404, { 'content-type': 'text/html' })
        .end(await readFile(new URL('404.html', docs)));
    }
  })();
});
await new Promise<void>((r) => server.listen(0, '127.0.0.1', () => r()));
const origin = 'http://localhost:' + (server.address() as AddressInfo).port;
const T = { timeout: 60_000 };
const browser = await playwright[engine].launch();
const failures: string[] = [];
let checks = 0;
const check = (name: string, actual: unknown, expected: unknown) => {
  checks += 1;
  if (JSON.stringify(actual) !== JSON.stringify(expected))
    failures.push(
      name +
        ': ' +
        JSON.stringify(actual) +
        ', not ' +
        JSON.stringify(expected),
    );
};
const open = async (options: playwright.BrowserContextOptions = {}) => {
  const page = await (await browser.newContext(options)).newPage();
  await page.route(
    (u) => u.origin !== origin,
    (route) => route.fulfill({ status: 200, body: '' }),
  );
  return page;
};
const PAGES: Record<string, string> = {
  'roadmap/': 'Roadmap',
  'api/': 'API reference',
  'api/box-quad/': 'box-quad',
  'api/core/': 'core',
  'storybook/': '',
};
/** Follows a link's address from `/roadmap/` or `/api/`, then goes Back. */
const lead = async (from: string, to: string, title: string) => {
  const page = await open();
  const start = origin + (to.startsWith('/roadmap/') ? '/api/' : '/roadmap/');
  await page.goto(start, T);
  await page.evaluate((a) => {
    location.href = a;
  }, origin + from);
  await page
    .waitForURL((u) => u.href.startsWith(origin + to), {
      ...T,
      waitUntil: 'load',
    })
    .catch(() => {});
  const end = page.url().slice(origin.length);
  check(
    from,
    to.includes('?path=') ? end.startsWith(to) : end,
    to.includes('?path=') ? true : to,
  );
  if (title) check(from + ' title', (await page.title()).includes(title), true);
  if (!to.startsWith('/storybook/')) {
    await page.goBack(T);
    check(from + ' Back', page.url(), start);
  }
  return page;
};
for (const [path, title] of Object.entries(PAGES)) {
  // Storybook rewrites its own address, so its query is one that it keeps.
  const query = path === 'storybook/' ? '' : '?a=b&c=%20d#x-y';
  await (
    await lead('/material-x/' + path + query, '/' + path + query, title)
  )
    .context()
    .close();
  await (
    await lead('/material-x/' + path.slice(0, -1), '/' + path, title)
  )
    .context()
    .close();
  const page = await open({ javaScriptEnabled: false });
  await page.goto(origin + '/material-x/' + path, {
    ...T,
    waitUntil: 'commit',
  });
  await page
    .waitForURL(origin + '/' + path, { ...T, waitUntil: 'commit' })
    .catch(() => {});
  check('no scripts ' + path, page.url(), origin + '/' + path);
  await page.context().close();
}
const story = await lead(
  '/material-x/storybook/?path=/docs/actions-button-icon--docs',
  '/storybook/?path=/docs/actions-button-icon--docs',
  '',
);
const preview = story.frameLocator('#storybook-preview-iframe');
await preview.locator('#storybook-docs h1').first().waitFor(T);
console.log(
  'Storybook shows:',
  await preview.locator('#storybook-docs h1').first().textContent(),
  '|',
  await story.title(),
);
await story.context().close();
const old = [
  ...(await readFile(process.env['OLD']!, 'utf8')).matchAll(
    /<loc>https:\/\/ausginer\.github\.io\/material-x\/([^<]*)<\/loc>/gu,
  ),
].map(([, a]) => a!);
for (const path of old.filter((_, i) => i % 10 === 0)) {
  const end =
    '/' +
    (/^(?:$|components|spec|get-started)/u.test(path) ? 'material-x/' : '') +
    path;
  if (end === '/roadmap/') continue;
  const page = await lead('/' + path + '?a=b#x', end + '?a=b#x', '');
  await page.context().close();
}
const page = await open();
for (const path of [
  'llms.txt',
  'theme.css',
  'storybook/iframe.html',
  'api/core/modules.html',
  'never-existed/',
])
  check(
    'given up: ' + path,
    (await page.request.get(origin + '/material-x/' + path)).status(),
    404,
  );
await browser.close();
server.close();
server.closeAllConnections();
console.log(engine, checks + ' checks,', failures.length + ' failures');
for (const f of failures) console.log('  ' + f);
process.exitCode = failures.length > 0 ? 1 : 0;
