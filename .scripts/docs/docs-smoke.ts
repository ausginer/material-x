/**
 * Loads the built docs in Chromium and fails if any page of them breaks, or
 * links a page that they don't hold (`repo:RD-235` property 5). It reads
 * `.docs` as `just docs-build` leaves it and builds nothing.
 *
 * It serves `.docs` at a host's root, then opens:
 *
 * - every page of the site that `sitemap.xml` lists, and `404.html`;
 * - Storybook's manager, at `storybook/`, and its `iframe.html` for every
 *   entry of its `index.json`;
 * - every section under `api/` that the site's page `api/` links.
 *
 * Before that, it fails on a file that has the site's address from before it had
 * a domain of its own (`repo:RD-276` property 6).
 *
 * A Storybook entry passes when Storybook's preview reports it rendered, and
 * the manager when the preview it embeds reports that; every other page passes
 * on its `load` event. Any uncaught exception, console error, failed or 4xx/5xx
 * request under the server's origin, render error that Storybook reports, or
 * timeout fails the run.
 *
 * Once a page has passed or failed, the check reads its links. A link to the
 * host that serves the docs, or to the site's domain, fails the run:
 *
 * - when `.docs` holds no file for it;
 * - when it names an entry that Storybook's index doesn't have;
 * - when only a redirect of the site brings it to its page, from an old address
 *   of the site or of Storybook;
 * - when a page of Storybook links `/`, as a `LinkTo` without a `story` does
 *   (`repo:RD-258` property 5).
 *
 * A section of the API reference also fails when its page has no link to
 * `api/`, which only the option `navigationLinks` of its `typedoc.json` gives
 * it.
 *
 * The result depends only on the build and the pinned browser: every request
 * outside the server's origin is answered by the check with an empty `200`
 * and never reaches the network, so a third-party host's availability or
 * latency neither fails nor passes a page.
 *
 * A page is observed from navigation until its `load` event or its completion
 * signal, whichever is later, and not after. An error the page raises only
 * after that is outside the check.
 *
 * The docs are opened from an origin that isn't a secure context, and the first
 * page fails the run unless it reports `isSecureContext === false`. The deployed
 * site is served over HTTPS, but a Storybook that someone serves from another
 * machine over plain HTTP is not a secure context, and an API that needs one is
 * missing there. A browser treats loopback as secure, so the server stays on
 * `127.0.0.1` and Chromium resolves the reserved name `mx-docs.test` to it.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright';
import { root } from '../shared/utils.ts';

const docs = new URL('.docs/', root);
const storybook = new URL('storybook/', docs);
/** The host of the site before it had a domain of its own. */
const OLD_HOST = 'ausginer.github.io';
/**
 * The site's old addresses, which are redirects (`repo:RD-276` properties 4
 * and 8). The second part has the five under `material-x/` and no address below
 * them, because those have no redirect.
 */
const OLD_PATHS =
  /^(?:(?:components|spec|get-started)(?:\/|$)|material-x\/(?:roadmap|api(?:\/(?:box-quad|core))?|storybook)\/?(?:index\.html)?$)/u;
const PAGE_TIMEOUT = 30_000;
const CONCURRENCY = 4;

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.map': 'application/json',
  '.md': 'text/markdown',
  '.mjs': 'text/javascript',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.wasm': 'application/wasm',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

// The preview's terminal events. One that names an error fails the entry.
const RENDERED_EVENTS = ['storyRendered', 'docsRendered'];
const ERROR_EVENTS = [
  'configError',
  'playFunctionThrewException',
  'storyErrored',
  'storyMissing',
  'storyThrewException',
];

type IndexEntry = Readonly<{
  id: string;
  type: 'story' | 'docs';
}>;

type Target = Readonly<{
  name: string;
  path: string;
  // Whether the page runs Storybook's preview, itself or embedded in the
  // manager, which reports its render.
  preview: boolean;
  // The path of a page that this one must link.
  parent?: string;
}>;

const started = performance.now();

/** The path of each file of `.docs` that has the old host in it. */
async function findOldHost(): Promise<string[]> {
  const directory = fileURLToPath(docs);
  const files = (
    await readdir(directory, { recursive: true, withFileTypes: true })
  ).filter((entry) => entry.isFile());
  const found: string[] = [];
  for (const { parentPath, name } of files) {
    const path = join(parentPath, name);
    // oxlint-disable-next-line no-await-in-loop -- holds one file at a time
    if ((await readFile(path)).includes(OLD_HOST)) {
      found.push(relative(directory, path));
    }
  }
  return found;
}

const oldHostFiles = await findOldHost();
if (oldHostFiles.length > 0) {
  throw new Error(
    `${oldHostFiles.length} files of .docs have ${OLD_HOST} in them:\n  ${oldHostFiles.slice(0, 20).join('\n  ')}`,
  );
}

const sitemap = await readFile(new URL('sitemap.xml', docs), 'utf8');
const addresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/gu)].map(
  ([, address]) => address!,
);
if (addresses.length === 0) {
  throw new Error('.docs/sitemap.xml lists no pages');
}

const { origin: deployed } = new URL(addresses[0]!);

const index = JSON.parse(
  await readFile(new URL('index.json', storybook), 'utf8'),
) as Readonly<{ entries: Readonly<Record<string, IndexEntry>> }>;
const entries = Object.values(index.entries);
if (entries.length === 0) {
  throw new Error('.docs/storybook/index.json lists no entries');
}

// Every section that the page `api/` links within `api/`. Reading them from the
// built page, rather than from a list kept here, makes a package's section
// that the page links and the build lacks fail the check, without anyone
// adding a target for it. The page holds each address twice: on a card, and on
// the link of the card's shadow root.
const apiList = await readFile(new URL('api/index.html', docs), 'utf8');
const apiSections = [
  ...new Set(
    [...apiList.matchAll(/ href="([^"?#]+)"/gu)]
      .map(([, address]) => address!)
      .filter((address) => address.startsWith('/api/'))
      .map((address) => address.slice(1)),
  ),
].filter((path) => path !== 'api/');
if (apiSections.length === 0) {
  throw new Error('.docs/api/index.html links no section of the API reference');
}
process.stdout.write(
  `API sections linked from api/index.html: ${apiSections.join(', ')}\n`,
);

const targets: readonly Target[] = [
  ...addresses.map((address) => {
    const path = new URL(address).pathname.slice(1);
    return { name: path, path, preview: false };
  }),
  { name: '404.html', path: '404.html', preview: false },
  { name: 'storybook/', path: 'storybook/', preview: true },
  ...entries.map((entry) => ({
    name: `${entry.type} ${entry.id}`,
    path: `storybook/iframe.html?id=${encodeURIComponent(entry.id)}&viewMode=${entry.type}`,
    preview: true,
  })),
  ...apiSections.map((path) => ({
    name: path,
    path,
    preview: false,
    parent: 'api/',
  })),
];

/**
 * The file that answers `path`, a percent-encoded path under the root, or
 * `null`. A directory answers with its `index.html`, as on GitHub Pages.
 */
async function findFile(path: string): Promise<URL | null> {
  const file = new URL(`./${path}`, docs);
  try {
    if (!(await stat(file)).isDirectory()) {
      return file;
    }
    const page = new URL('index.html', `${file.href.replace(/\/$/u, '')}/`);
    return (await stat(page)).isFile() ? page : null;
  } catch {
    return null;
  }
}

async function serve(
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const file = await findFile(pathname.slice(1));
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  response
    .writeHead(200, {
      'content-type':
        CONTENT_TYPES[extname(file.pathname)] ?? 'application/octet-stream',
    })
    .end(await readFile(file));
}

const server = createServer((request, response) => {
  void serve(request, response);
});

await new Promise<void>((resolve) => {
  server.listen(0, '127.0.0.1', resolve);
});
const HOST = 'mx-docs.test';
const origin = `http://${HOST}:${(server.address() as AddressInfo).port}`;

// Runs in each preview page before its scripts. Storybook publishes its channel
// by assigning `globalThis.__STORYBOOK_ADDONS_CHANNEL__`, so an accessor there
// subscribes to the channel before the preview can render anything.
function observePreview(events: readonly string[]): void {
  const report = (
    globalThis as unknown as Record<
      string,
      (name: string, detail: string) => void
    >
  )['__docsSmokeReport']!;
  let current: unknown;
  Object.defineProperty(globalThis, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => current,
    set: (
      channel: {
        on(name: string, listener: (...args: unknown[]) => void): void;
      } | null,
    ) => {
      if (channel && channel !== current) {
        for (const name of events) {
          channel.on(name, (...args: unknown[]) => {
            let detail: string;
            try {
              detail = JSON.stringify(args);
            } catch {
              detail = String(args);
            }
            report(name, detail);
          });
        }
      }
      current = channel;
    },
  });
}

// Runs in a page, and returns the absolute address of each of its links without
// the fragment. An element of material-x that is a link has its `href` on the
// host. Storybook's `LinkTo` gets its address just after its page has rendered,
// so the links are read once the page is idle.
async function readLinks(): Promise<string[]> {
  await new Promise((resolve) => {
    requestIdleCallback(resolve, { timeout: 1000 });
  });
  const links = new Set<string>();
  for (const element of document.querySelectorAll(
    '[href]:not(base, link, use, image)',
  )) {
    const link = URL.parse(element.getAttribute('href')!, document.baseURI);
    if (link) {
      link.hash = '';
      links.add(link.href);
    }
  }
  return [...links];
}

/**
 * Why a link of `page` doesn't lead to its page, or `null` when it does or
 * leaves the site.
 */
async function findLinkFailure(
  link: string,
  page: Target,
): Promise<string | null> {
  const { origin: target, pathname, searchParams } = new URL(link);
  if (target !== origin && target !== deployed) {
    return null;
  }

  const path = pathname.slice(1);
  const entry = searchParams.get('path');
  if (OLD_PATHS.test(path)) {
    return 'only the redirect of an old address leads to its page';
  }
  if (/^(?:index\.html)?$/u.test(path)) {
    if (entry?.startsWith('/')) {
      return "only the root's redirect leads to its page";
    }
    if (page.preview) {
      return "it leaves Storybook for the docs' root";
    }
  }
  if (!(await findFile(path))) {
    return '.docs holds no file for it';
  }
  if (/^storybook\/?(?:index\.html)?$/u.test(path) && entry !== null) {
    const id = /^\/(?:docs|story)\/(.+)$/u.exec(entry)?.[1];
    if (id === undefined || !(id in index.entries)) {
      return "Storybook's index has no such entry";
    }
  }
  return null;
}

async function check(browser: Browser, target: Target): Promise<string[]> {
  const failures: string[] = [];
  const page: Page = await browser.newPage();
  const { promise: settled, resolve } = Promise.withResolvers<undefined>();
  const settle = (): void => {
    resolve(undefined);
  };

  page.on('pageerror', (error) => {
    // A parse error has an empty stack.
    failures.push(
      `uncaught: ${error.stack === undefined || error.stack === '' ? String(error) : error.stack}`,
    );
    settle();
  });
  page.on('console', (message) => {
    if (message.type() === 'error') {
      const { url, lineNumber } = message.location();
      failures.push(`console error: ${message.text()} (${url}:${lineNumber})`);
    }
  });
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(origin)) {
      failures.push(
        `request failed: ${request.url()} (${request.failure()?.errorText})`,
      );
    }
  });
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      failures.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });

  await page.route(
    (url) => url.origin !== origin,
    (route) => route.fulfill({ status: 200, body: '' }),
  );

  // Both reach every frame of the page, so the manager's embedded preview
  // reports through them as an entry's page does.
  if (target.preview) {
    await page.exposeFunction(
      '__docsSmokeReport',
      (name: string, detail: string) => {
        if (ERROR_EVENTS.includes(name)) {
          failures.push(`${name}: ${detail}`);
        }
        settle();
      },
    );
    await page.addInitScript(observePreview, [
      ...RENDERED_EVENTS,
      ...ERROR_EVENTS,
    ]);
  }

  const timer = setTimeout(() => {
    failures.push(`timeout: no result in ${PAGE_TIMEOUT} ms`);
    settle();
  }, PAGE_TIMEOUT);

  try {
    await page.goto(`${origin}/${target.path}`, {
      timeout: PAGE_TIMEOUT,
      waitUntil: 'load',
    });
    if (!target.preview) {
      settle();
    }
  } catch (error) {
    failures.push(`navigation: ${(error as Error).message}`);
    settle();
  }

  await settled;
  clearTimeout(timer);

  // The observed period ends here, but the listeners stay active until the page
  // has closed, and closing it cancels its requests that are still in flight.
  const observed = [...failures];

  if (target === targets[0]) {
    const secure = await page
      .evaluate(() => globalThis.isSecureContext)
      .catch(() => null);

    if (secure !== false) {
      observed.push(
        `secure context: isSecureContext is ${secure} at ${origin}, where it must be false`,
      );
    }
  }

  try {
    const links = await page.evaluate(readLinks);
    if (
      target.parent !== undefined &&
      !links.includes(`${origin}/${target.parent}`)
    ) {
      observed.push(`no link to /${target.parent}`);
    }
    for (const link of links) {
      // oxlint-disable-next-line no-await-in-loop -- keeps the page's order
      const failure = await findLinkFailure(link, target);
      if (failure !== null) {
        observed.push(`dead link: ${link} (${failure})`);
      }
    }
  } catch (error) {
    observed.push(`links not read: ${(error as Error).message}`);
  }

  await page.close();
  return observed;
}

const browser = await chromium.launch({
  args: [`--host-resolver-rules=MAP ${HOST} 127.0.0.1`],
});
let failed = 0;
try {
  let next = 0;
  // Each worker checks the next unclaimed target until none is left.
  const work = async (): Promise<void> => {
    const target = targets[next];
    if (!target) {
      return;
    }
    next += 1;
    const failures = await check(browser, target);
    if (failures.length > 0) {
      failed += 1;
      console.error(`FAIL ${target.name}\n  ${failures.join('\n  ')}`);
    }
    await work();
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, work));
} finally {
  await browser.close();
  server.close();
}

const seconds = ((performance.now() - started) / 1000).toFixed(1);
process.stdout.write(
  `${targets.length - failed} of ${targets.length} pages passed at ${origin} in ${seconds} s\n`,
);
if (failed > 0) {
  process.exitCode = 1;
}
