/**
 * Reads #753's press in WebKit on the built site, `packages/site/dist`, each
 * run in a browser of its own, as the row makes it:
 *
 *   node .plan/spec-copy-row-1/read-press.ts <refuse | load | hidden> <runs>
 *
 * `refuse` refuses every request to another origin, as the row does. `load`
 * lets the images load from the network. `hidden` refuses them and hides the
 * images, as the repaired row does. It prints each run whose status stayed
 * empty, and one line of counts.
 */
import { createRequire } from 'node:module';
import { setTimeout } from 'node:timers/promises';
import { resolve } from 'node:path';
import { serveSite } from '../../packages/site/tests/support/serve.ts';

const SITE = resolve(import.meta.dirname, '../../packages/site');
const { webkit } = createRequire(resolve(SITE, 'package.json'))(
  'playwright',
) as typeof import('playwright');

type Entry = readonly [name: string, time: number, detail?: string];

const [mode, count] = process.argv.slice(2);
const BUTTON = '[data-token="md.comp.nav-rail.collapsed.container.color"]';
const server = await serveSite(resolve(SITE, 'dist'));
const { origin } = new URL(server.url);

/** Logs the press's events, the write and the button's place in the document. */
function record(button: string): void {
  const entries: Entry[] = [];
  Object.assign(window, { __entries: entries });
  const add = (name: string, detail?: string) => {
    entries.push([name, Math.round(performance.now()), detail]);
  };

  for (const type of ['mousedown', 'mouseup', 'click']) {
    addEventListener(
      type,
      ({ target }) => {
        add(type, (target as Element).localName);
      },
      { capture: true },
    );
  }

  const write = navigator.clipboard.writeText.bind(navigator.clipboard);
  navigator.clipboard.writeText = async (text) => {
    add('write');
    await write(text);
    add('settled');
  };

  let last: string | undefined;
  const read = () => {
    const box = document.querySelector(button)?.getBoundingClientRect();
    const place =
      box &&
      `${Math.round(box.top + scrollY)} in the document, ${Math.round(box.top)} in the viewport`;

    if (scrollY > 0 && place !== last) {
      last = place;
      add('place', place);
    }

    requestAnimationFrame(read);
  };
  requestAnimationFrame(read);
}

async function press(): Promise<readonly Entry[]> {
  const browser = await webkit.launch();
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    viewport: { width: 1280, height: 900 },
    permissions: ['clipboard-read'],
  });
  const page = await context.newPage();
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin ||
    (mode === 'load' && route.request().resourceType() === 'image')
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  await page.addInitScript(record, BUTTON);
  await page.goto(`${server.url}spec/components/navigation-rail/`);
  await page.waitForFunction(() => customElements.get('mx-text-field'));

  if (mode === 'hidden') {
    await page.addStyleTag({
      content: '.spec-article img { display: none !important }',
    });
  }

  await page.locator(BUTTON).click();
  await setTimeout(1000);
  const entries = await page.evaluate(() => {
    const status = document.querySelector('.spec-status')!.textContent;

    return [
      ...(window as unknown as { __entries: Entry[] }).__entries,
      ['status', 0, status] as const,
    ];
  });
  await browser.close();

  return entries;
}

const runs: Array<readonly Entry[]> = [];

for (let run = 0; run < Number(count); run += 1) {
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  runs.push(await press());
}

await server.close();

const find = (run: readonly Entry[], name: string) =>
  run.find(([entry]) => entry === name);
const empty = runs.filter((run) => !find(run, 'status')![2]);

for (const run of empty) {
  console.log(JSON.stringify(run));
}

console.log(
  JSON.stringify({
    mode,
    runs: runs.length,
    emptyStatus: empty.length,
    releaseOffTheButton: runs.filter(
      (run) => find(run, 'mouseup')![2] !== 'button',
    ).length,
    movedAfterTheScroll: runs.filter(
      (run) => run.filter(([name]) => name === 'place').length > 1,
    ).length,
    // Of the runs whose status isn't empty: a missed press is counted above.
    movedInTheViewportAfterThePress: runs.filter((run) => {
      const places = run
        .slice(run.findIndex(([name]) => name === 'mousedown') - 1)
        .filter(([name]) => name === 'place')
        .map(([, , place]) =>
          Number(/(-?\d+) in the viewport/u.exec(place!)![1]),
        );

      return (
        !empty.includes(run) && Math.max(...places) - Math.min(...places) > 1
      );
    }).length,
    longestWriteMs: Math.max(
      ...runs.flatMap((run) => {
        const settled = find(run, 'settled');
        return settled ? [settled[1] - find(run, 'write')![1]] : [];
      }),
    ),
  }),
);
