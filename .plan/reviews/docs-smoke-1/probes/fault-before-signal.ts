/**
 * Runs beside `.scripts/docs-smoke.ts`, unchanged, and makes every page that it
 * opens fail at the last moment of its observed period, so that a failure whose
 * event reaches the check only after the period's end shows itself as a page
 * that passes.
 *
 *   FAULT=<fault> node --import ./<this file> .scripts/docs-smoke.ts
 *
 * The fault is raised in the same task as the page's signal, right before it:
 * before the call that reports the render on a page with Storybook's preview,
 * and on `readystatechange` to `complete`, which the `load` event follows, on an
 * API page.
 *
 * - `FAULT`: `console` (an error on the console), `uncaught` (`reportError`),
 *   `http` (a synchronous request that the server answers with 404), `network`
 *   (a synchronous request whose connection the server drops).
 * - `FILTER`: a regular expression on the ids of `index.json`'s entries. Unset,
 *   the check opens every entry.
 */
import fs from 'node:fs/promises';
import http, { type RequestListener } from 'node:http';
import { syncBuiltinESMExports } from 'node:module';
import { chromium } from 'playwright';

const FAULT = process.env['FAULT'] ?? 'console';
const FILTER = process.env['FILTER'];

const createServer = http.createServer.bind(http);
http.createServer = ((listener: RequestListener) =>
  createServer((request, response) => {
    if (request.url?.includes('fault-network') === true) {
      request.socket.destroy();
      return;
    }
    listener(request, response);
  })) as typeof http.createServer;

if (FILTER !== undefined) {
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
        Object.entries(entries).filter(([id]) =>
          new RegExp(FILTER, 'u').test(id),
        ),
      ),
    });
  }) as unknown as typeof fs.readFile;
}
syncBuiltinESMExports();

function raise(fault: string): void {
  const run = (): void => {
    if (fault === 'console') {
      console.error('fault-console');
    } else if (fault === 'uncaught') {
      reportError(new Error('fault-uncaught'));
    } else {
      const request = new XMLHttpRequest();
      request.open('GET', `/material-x/fault-${fault}`, false);
      try {
        request.send();
      } catch {
        // A dropped connection throws here. The check reads the request itself.
      }
    }
  };
  const global = globalThis as unknown as Record<
    string,
    ((name: string, detail: string) => void) | undefined
  >;
  const report = global['__docsSmokeReport'];
  if (report) {
    let raised = false;
    global['__docsSmokeReport'] = (name, detail) => {
      if (!raised) {
        raised = true;
        run();
      }
      report(name, detail);
    };
  } else if (location.pathname.includes('/api/')) {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'complete') {
        run();
      }
    });
  }
}

const launch = chromium.launch.bind(chromium);
chromium.launch = async (options) => {
  const browser = await launch(options);
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (pageOptions) => {
    const page = await newPage(pageOptions);
    const goto = page.goto.bind(page);
    const addInitScript = page.addInitScript.bind(page);
    let added = false;
    // Before the check's own script, which reads the report function once, and
    // after `exposeFunction` has defined it.
    page.addInitScript = (async (script: never, arg: never) => {
      added = true;
      await addInitScript(raise, FAULT);
      return await addInitScript(script, arg);
    }) as typeof page.addInitScript;
    page.goto = async (url, gotoOptions) => {
      if (!added) {
        await addInitScript(raise, FAULT);
      }
      return await goto(url, gotoOptions);
    };
    return page;
  };
  return browser;
};
