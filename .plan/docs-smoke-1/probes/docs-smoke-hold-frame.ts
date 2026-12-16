/**
 * Runs beside `.scripts/docs-smoke.ts`, unchanged, and holds one answer of its
 * server, so that a request is in flight when the check closes the page:
 *
 *   HOLD_MS=2000 node --import ./<this file> .scripts/docs-smoke.ts
 *
 * - `HOLD_MS`: how long the server holds the document of a story's frame that
 *   the docs page `PAGE` embeds. 0, the default, holds nothing.
 * - `CLOSE_MS`: how long the check's `page.close()` on `PAGE` waits before it
 *   closes. 0 is the default.
 * - `BREAK`: a regular expression. The server drops the connection of each
 *   request whose path matches it, so that the request really fails.
 * - `REPEAT`: the check opens `PAGE` this many times, in place of every entry of
 *   `index.json`. Unset, it opens every entry.
 * - `PAGE`: the docs entry, `top-app-bar--docs` by default.
 *
 * It prints the order of the frame's request, its result and the page's close,
 * in ms from the page's creation.
 */
import fs from 'node:fs/promises';
import http, { type RequestListener } from 'node:http';
import { syncBuiltinESMExports } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, type Page } from 'playwright';

const HOLD_MS = Number(process.env['HOLD_MS'] ?? 0);
const CLOSE_MS = Number(process.env['CLOSE_MS'] ?? 0);
const BREAK = process.env['BREAK'];
const REPEAT = process.env['REPEAT'];
const PAGE = process.env['PAGE'] ?? 'top-app-bar--docs';

const createServer = http.createServer.bind(http);
http.createServer = ((listener: RequestListener) =>
  createServer((request, response) => {
    if (BREAK !== undefined && new RegExp(BREAK, 'u').test(request.url ?? '')) {
      request.socket.destroy();
      return;
    }
    const embedded =
      request.headers.referer?.includes(`id=${PAGE}&`) === true &&
      request.url?.includes('/iframe.html?') === true;
    void delay(embedded ? HOLD_MS : 0).then(() => listener(request, response));
  })) as typeof http.createServer;

if (REPEAT !== undefined) {
  const readFile = fs.readFile.bind(fs);
  fs.readFile = (async (path: URL, options: never) => {
    const text = await readFile(path, options);
    if (
      !String(path).endsWith('/.docs/index.json') ||
      typeof text !== 'string'
    ) {
      return text;
    }
    const { entries } = JSON.parse(text) as {
      entries: Record<string, unknown>;
    };
    return JSON.stringify({
      entries: Object.fromEntries(
        Array.from({ length: Number(REPEAT) }, (_, i) => [i, entries[PAGE]]),
      ),
    });
  }) as unknown as typeof fs.readFile;
}
syncBuiltinESMExports();

function trace(page: Page): void {
  const start = performance.now();
  const lines: string[] = [];
  const note = (text: string): void => {
    lines.push(`${(performance.now() - start).toFixed(0).padStart(6)} ${text}`);
  };
  const isFrame = (url: string): boolean =>
    url.includes('/iframe.html?viewMode=story');
  const isPage = (): boolean => page.url().includes(`id=${PAGE}&`);

  page.on('load', () => note('load event of the page'));
  page.on('request', (r) => isFrame(r.url()) && note('frame: request'));
  page.on(
    'requestfinished',
    (r) => isFrame(r.url()) && note('frame: finished'),
  );
  page.on('requestfailed', (r) => {
    note(`failed: ${r.url()} ${r.failure()?.errorText}`);
  });

  const close = page.close.bind(page);
  page.close = async () => {
    const traced = isPage();
    note('check calls page.close()');
    if (traced && CLOSE_MS > 0) {
      await delay(CLOSE_MS);
      note('page.close() starts');
    }
    await close();
    note('page.close() resolved');
    if (traced) {
      process.stdout.write(`TRACE ${PAGE}\n  ${lines.join('\n  ')}\n`);
    }
  };
}

const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const browser = await launch(options);
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (pageOptions) => {
    const page = await newPage(pageOptions);
    trace(page);
    return page;
  };
  return browser;
};
