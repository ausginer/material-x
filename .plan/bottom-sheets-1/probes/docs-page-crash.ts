/**
 * Opens documentation pages of the built `.docs` in Chromium, each in a browser
 * of its own, opens and closes their sheets and dialogs, and reports for each
 * whether its renderer crashed, how many frames it had, the peak memory of its
 * renderers, and the container's OOM kills. An id such as `frames:dialog` is a
 * page of seven frames of that component's stories, with no Storybook around.
 *
 * `node .plan/bottom-sheets-1/probes/docs-page-crash.ts [runs] [id…]`
 */
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname } from 'node:path';
import { chromium } from 'playwright';

const docs = new URL('../../../.docs/', import.meta.url);
const [runs = '3', ...given] = process.argv.slice(2);
const ids =
  given.length > 0
    ? given
    : [
        'dialog--docs',
        'top-app-bar--docs',
        'bottom-sheet--docs',
        'frames:dialog',
        'frames:bottom-sheet',
      ];
const TYPES: Readonly<Record<string, string>> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
};
const base = /src="([^"]*\/)assets\/iframe-/u.exec(
  await readFile(new URL('iframe.html', docs), 'utf8'),
)![1]!;

/** The body of the page of frames. */
let frames = '';

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url!, 'http://localhost');

  if (pathname === `${base}frames.html`) {
    response.writeHead(200, { 'content-type': 'text/html' }).end(frames);
    return;
  }

  readFile(new URL(`.${pathname.slice(base.length - 1)}`, docs)).then(
    (body) =>
      response
        .writeHead(200, {
          'content-type':
            TYPES[extname(pathname)] ?? 'application/octet-stream',
        })
        .end(body),
    () => response.writeHead(404).end(),
  );
});
await new Promise<void>((resolve) => {
  server.listen(0, '127.0.0.1', resolve);
});
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

/** The private memory in MB of this probe's own renderers, and their number. */
async function readRenderers(): Promise<readonly [number, number]> {
  const parents = new Map<number, number>();
  const renderers = new Map<number, number>();

  for (const entry of await readdir('/proc')) {
    const pid = Number(entry);

    if (pid > 0) {
      try {
        const status = await readFile(`/proc/${pid}/status`, 'utf8');
        parents.set(pid, Number(/PPid:\s+(\d+)/u.exec(status)![1]));

        if (
          (await readFile(`/proc/${pid}/cmdline`, 'utf8')).includes(
            '--type=renderer',
          )
        ) {
          renderers.set(
            pid,
            Number(/RssAnon:\s+(\d+)/u.exec(status)?.[1] ?? 0) / 1024,
          );
        }
      } catch {
        // The process has ended.
      }
    }
  }

  let total = 0;
  let count = 0;

  for (const [pid, memory] of renderers) {
    let ancestor: number | undefined = pid;

    while (ancestor && ancestor !== process.pid) {
      ancestor = parents.get(ancestor);
    }

    if (ancestor) {
      total += memory;
      count += 1;
    }
  }

  return [total, count];
}

async function readKills(): Promise<string> {
  const events = await readFile('/sys/fs/cgroup/memory.events', 'utf8');
  return /oom_kill (\d+)/u.exec(events)![1]!;
}

/** The stories that a page of frames holds, by its name among the arguments. */
const index = JSON.parse(
  await readFile(new URL('index.json', docs), 'utf8'),
) as { entries: Record<string, { id: string; type: string }> };

/** The path of an entry's page, or of seven frames of a component's stories. */
function toPath(id: string): string {
  if (!id.startsWith('frames:')) {
    return `iframe.html?viewMode=docs&id=${id}`;
  }

  const stories = Object.values(index.entries).filter(
    (entry) =>
      entry.type === 'story' && entry.id.startsWith(`${id.slice(7)}--`),
  );
  frames = Array.from(
    { length: 7 },
    (_, place) =>
      `<iframe style="block-size: 560px; inline-size: 100%" src="iframe.html?viewMode=story&id=${stories[place % stories.length]!.id}"></iframe>`,
  ).join('');

  return 'frames.html';
}

for (const id of ids) {
  for (let run = 1; run <= Number(runs); run += 1) {
    const path = toPath(id);
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const { promise: crashed, resolve } = Promise.withResolvers<string>();
    const errors: string[] = [];
    page.on('crash', () => resolve('CRASHED'));
    page.on('pageerror', (error) => errors.push(String(error)));
    let peak = 0;
    let renderers = 0;
    const timer = setInterval(() => {
      void readRenderers().then(([memory, count]) => {
        peak = Math.max(peak, memory);
        renderers = Math.max(renderers, count);
      });
    }, 200);
    const started = performance.now();
    // Every sheet and dialog of the page is opened once and closed.
    const drawn = (async () => {
      await page.goto(`${origin}${base}${path}`);
      await page.waitForTimeout(10_000);
      let opened = 0;

      // A frame loads when it comes near the window.
      for (const frame of await page.locator('iframe').all()) {
        await frame.scrollIntoViewIfNeeded();
        await page.waitForTimeout(1500);
      }

      for (const frame of page.frames()) {
        opened += await frame.evaluate(async () => {
          let count = 0;

          for (const element of document.querySelectorAll<
            HTMLElement & { open: boolean; showModal(): void; close(): void }
          >('mx-bottom-sheet, mx-dialog')) {
            element.close();
            element.showModal();
            await new Promise((resolve) => setTimeout(resolve, 700));
            element.close();
            await new Promise((resolve) => setTimeout(resolve, 700));
            count += 1;
          }

          return count;
        });
      }

      return `drawn, ${opened} opened and closed,`;
    })().catch((error: unknown) => `failed: ${String(error).split('\n')[0]}`);
    const outcome = await Promise.race([crashed, drawn]);
    clearInterval(timer);
    console.log(
      `${id} run ${run}: ${outcome} after ${((performance.now() - started) / 1000).toFixed(1)} s; ${page.frames().length} frames in ${renderers} renderers, peak ${peak.toFixed(0)} MB; ${errors.length} page errors ${errors.slice(0, 2).join(' | ')}; OOM kills ${await readKills()}`,
    );
    await browser.close();
  }
}

server.close();
