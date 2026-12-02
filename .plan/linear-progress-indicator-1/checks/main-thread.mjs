// The main thread's time per frame while one wavy indeterminate
// mx-linear-progress-indicator runs, 240px wide, from a
// five-second Chromium trace. Build material-x and core first, then run from
// the repository root: node .plan/linear-progress-indicator-1/checks/main-thread.mjs
// A control page, the same with no indicator, gives what the probe's own frame
// loop and the trace cost.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../../..');
const require = createRequire(
  resolve(root, 'packages/material-x/package.json'),
);
const { chromium } = require('playwright');

const MOUNTS = {
  '/mx/': resolve(root, 'packages/material-x'),
  '/core/': resolve(root, 'packages/core'),
};
const TYPES = { '.js': 'text/javascript', '.html': 'text/html' };

async function measure(withIndicator) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route('http://probe.test/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') {
      return route.fulfill({
        contentType: 'text/html',
        body: `<script type="importmap">{"imports":{"@ydinjs/core/":"/core/"}}</script>
<script type="module" src="/mx/progress-indicator/linear-progress-indicator.js"></script>
${withIndicator ? '<mx-linear-progress-indicator wavy aria-label="Loading" style="inline-size: 240px"></mx-linear-progress-indicator>' : ''}`,
      });
    }
    const [mount, dir] =
      Object.entries(MOUNTS).find(([m]) => pathname.startsWith(m)) ?? [];
    if (!mount) return route.fulfill({ status: 404 });
    const file = resolve(dir, pathname.slice(mount.length));
    try {
      return route.fulfill({
        contentType: TYPES[extname(file)] ?? 'text/plain',
        body: await readFile(file),
      });
    } catch {
      return route.fulfill({ status: 404 });
    }
  });
  await page.goto('http://probe.test/');
  await page.waitForFunction(
    (withIndicator) =>
      customElements.get('mx-linear-progress-indicator') &&
      (!withIndicator ||
        document
          .querySelector('mx-linear-progress-indicator')
          .shadowRoot.getAnimations().length === 5),
    withIndicator,
  );
  await page.waitForTimeout(500);

  await browser.startTracing(page, {
    categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'],
  });
  const frames = await page.evaluate(
    () =>
      new Promise((done) => {
        let count = 0;
        const start = performance.now();
        const step = (now) => {
          count++;
          if (now - start < 5000) requestAnimationFrame(step);
          else done(count);
        };
        requestAnimationFrame(step);
      }),
  );
  const trace = JSON.parse((await browser.stopTracing()).toString());
  const version = browser.version();
  await browser.close();

  const events = trace.traceEvents ?? trace;
  const main = events.find(
    (e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain',
  );
  const tasks = events.filter(
    (e) =>
      e.pid === main.pid &&
      e.tid === main.tid &&
      e.ph === 'X' &&
      e.name === 'RunTask',
  );
  const byName = new Map();
  for (const e of events) {
    if (
      e.pid === main.pid &&
      e.tid === main.tid &&
      e.ph === 'X' &&
      e.name !== 'RunTask'
    ) {
      byName.set(e.name, (byName.get(e.name) ?? 0) + e.dur / 1000);
    }
  }
  const top = [...byName]
    .sort((x, y) => y[1] - x[1])
    .slice(0, 6)
    .map(([n, ms]) => `${n} ${ms.toFixed(0)}`)
    .join(', ');
  const busy = tasks.reduce((sum, e) => sum + e.dur, 0) / 1000;
  console.log(
    `Chromium ${version}, ${withIndicator ? 'one indicator' : 'control'}: frames: ${frames}, main-thread tasks: ${busy.toFixed(1)} ms over 5 s, ${(busy / frames).toFixed(3)} ms per frame; inclusive ms by event: ${top}`,
  );
}

await measure(false);
await measure(true);
