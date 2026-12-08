// P2-e and P2-f, over a site built with the snapshot, in Chromium, Firefox and
// WebKit, at 412, 800 and 1280px.
//
// Three states of each page:
// - off: scripts disabled. The declarative roots draw, and nothing upgrades.
// - held: scripts on, and every `customElements.define` held back, so the
//   site's scripts have run and no element is defined: the page before its
//   definitions load.
// - on: scripts on, once every element has upgraded and the page has settled.
//
// P2-e compares off and held with on: each element of the light DOM that has a
// root, its border box and the boxes of its root's `part` elements, and the
// pixels inside those boxes. A box that differs is listed.
//
// P2-f defines the held elements in one task, in two orders: the containers
// first (by depth in the tree, shallowest first) and the items first (deepest
// first). It reads the boxes before the first definition, then in the same
// task right after the last, once the microtasks that the definitions queued
// have run, in the first frame's animation callbacks, and once settled.
//
//   node .plan/prerender-links-1/probes/p2-drawing.ts <dist> [label]
import type { Browser, Page } from 'playwright';
import { differingPixels, ENGINES, serve } from './support.ts';

const [dist, label = 'build'] = process.argv.slice(2) as [string, string?];
// `P2_ONLY=e` or `f` runs one probe; `P2_PAGES` and `P2_WIDTHS`, comma lists,
// narrow the run.
const ONLY = process.env['P2_ONLY'];
const PAGES = process.env['P2_PAGES']?.split(',') ?? ['', 'components/'];
const WIDTHS = process.env['P2_WIDTHS']?.split(',').map(Number) ?? [
  412, 800, 1280,
];
const HEIGHT = 900;

type Box = Readonly<{ x: number; y: number; width: number; height: number }>;
type Boxes = Readonly<Record<string, Box>>;

/** Each light-DOM host's box and its root's parts' boxes, by a stable key. */
function readBoxes(): Record<
  string,
  { x: number; y: number; width: number; height: number }
> {
  const boxes: Record<
    string,
    { x: number; y: number; width: number; height: number }
  > = {};
  const round = (rect: DOMRect) => ({
    x: Math.round(rect.x * 100) / 100,
    y: Math.round(rect.y * 100) / 100,
    width: Math.round(rect.width * 100) / 100,
    height: Math.round(rect.height * 100) / 100,
  });
  const counts = new Map<string, number>();

  for (const host of document.querySelectorAll('*')) {
    if (!host.shadowRoot) {
      continue;
    }
    const n = counts.get(host.localName) ?? 0;
    counts.set(host.localName, n + 1);
    const key = `${host.localName}#${n}`;
    const rect = host.getBoundingClientRect();
    // A `display: contents` host has no box of its own.
    if (rect.width > 0 || rect.height > 0) {
      boxes[key] = round(rect);
    }
    for (const part of host.shadowRoot.querySelectorAll('[part]')) {
      const partRect = part.getBoundingClientRect();
      if (partRect.width > 0 || partRect.height > 0) {
        boxes[`${key}::part(${part.getAttribute('part')})`] = round(partRect);
      }
    }
  }

  return boxes;
}

function holdDefinitions(): void {
  const held: Array<
    [string, CustomElementConstructor, ElementDefinitionOptions | undefined]
  > = [];
  const define = customElements.define.bind(customElements);
  customElements.define = (name, constructor, options) => {
    held.push([name, constructor, options]);
  };
  Object.defineProperty(window, '__held', {
    value: {
      held,
      release(order: 'containers' | 'items') {
        const depth = (name: string) => {
          const element = document.querySelector(name);
          let d = 0;
          for (let e = element; e; e = e.parentElement) {
            d += 1;
          }
          return element ? d : Infinity;
        };
        const sorted = [...held].sort((a, b) =>
          order === 'containers'
            ? depth(a[0]) - depth(b[0])
            : depth(b[0]) - depth(a[0]),
        );
        for (const [name, constructor, options] of sorted) {
          define(name, constructor, options);
        }
        return sorted.map(([name]) => name);
      },
    },
  });
}

async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    await document.fonts.ready;
    const deadline = performance.now() + 5000;
    while (
      document.getAnimations().some((a) => a.playState === 'running') &&
      performance.now() < deadline
    ) {
      await frame();
    }
    await frame();
    await frame();
  });
}

function compare(a: Boxes, b: Boxes): string[] {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const moved: string[] = [];
  for (const key of keys) {
    const one = a[key];
    const two = b[key];
    if (!one || !two) {
      moved.push(`${key}: ${one ? 'only before' : 'only after'}`);
    } else if (
      Math.abs(one.x - two.x) > 0.5 ||
      Math.abs(one.y - two.y) > 0.5 ||
      Math.abs(one.width - two.width) > 0.5 ||
      Math.abs(one.height - two.height) > 0.5
    ) {
      moved.push(
        `${key}: ${one.x},${one.y} ${one.width}×${one.height} → ${two.x},${two.y} ${two.width}×${two.height}`,
      );
    }
  }
  return moved;
}

async function open(
  browser: Browser,
  url: string,
  width: number,
  state: 'off' | 'held' | 'on',
): Promise<{ page: Page; close: () => Promise<void> }> {
  const context = await browser.newContext({
    viewport: { width, height: HEIGHT },
    javaScriptEnabled: state !== 'off',
  });
  if (state === 'held') {
    await context.addInitScript(holdDefinitions);
  }
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  // Without scripts, a frame callback never runs in the page, and there is
  // nothing to settle but the fonts and the first paint.
  if (state === 'off') {
    await page.waitForTimeout(1000);
  } else {
    await settle(page);
  }
  return { page, close: () => context.close() };
}

const server = await serve(dist);
console.log(`# ${label}: ${dist}`);

try {
  for (const [engine, type] of Object.entries(ENGINES)) {
    const browser = await type.launch();
    try {
      for (const path of PAGES) {
        for (const width of WIDTHS) {
          const url = `${server.url}${path}`;
          const on = await open(browser, url, width, 'on');
          const onBoxes = await on.page.evaluate(readBoxes);
          const onShot = await on.page.screenshot();
          const within = Object.values(onBoxes);

          console.log(
            `\n## ${engine}, /${path}, ${width}px: ${Object.keys(onBoxes).length} boxes`,
          );

          for (const state of ONLY === 'f' ? [] : (['off', 'held'] as const)) {
            const other = await open(browser, url, width, state);
            const boxes = await other.page.evaluate(readBoxes);
            const moved = compare(boxes, onBoxes);
            const pixels = differingPixels(
              await other.page.screenshot(),
              onShot,
              within,
            );
            console.log(
              `- ${state} against on: ${moved.length} boxes differ, pixels inside the boxes: ${pixels}`,
            );
            for (const line of moved) {
              console.log(`    ${line}`);
            }
            await other.close();
          }

          // P2-f at 800px, the snapshot's width, and at 1280px.
          if (width !== 412 && ONLY !== 'e') {
            for (const order of ['containers', 'items'] as const) {
              const held = await open(browser, url, width, 'held');
              const result = await held.page.evaluate(
                async ({ order: chosen, read }) => {
                  // oxlint-disable-next-line no-new-func -- the probe's own function
                  const readIn = new Function(
                    `return (${read})()`,
                  ) as () => Boxes;
                  const before = readIn();
                  const names = (
                    window as unknown as {
                      __held: { release(o: string): string[] };
                    }
                  ).__held.release(chosen);
                  const sync = readIn();
                  // Registered after the definitions, so it runs after the
                  // elements' own callbacks of that frame.
                  const frame = new Promise<Boxes>((resolve) => {
                    requestAnimationFrame(() => resolve(readIn()));
                  });
                  // A chain of microtasks, still in the task of the definitions.
                  for (let i = 0; i < 20; i += 1) {
                    await Promise.resolve();
                  }
                  const microtasks = readIn();
                  return {
                    before,
                    sync,
                    microtasks,
                    frame: await frame,
                    names,
                  };
                },
                { order, read: readBoxes.toString() },
              );
              await settle(held.page);
              const settled = await held.page.evaluate(readBoxes);
              const reads = {
                'same task': compare(result.before, result.sync),
                'after the microtasks': compare(
                  result.before,
                  result.microtasks,
                ),
                'first frame': compare(result.before, result.frame),
                settled: compare(result.before, settled),
              };
              console.log(
                `- P2-f, ${order} first (${result.names.join(', ')}): ${Object.entries(
                  reads,
                )
                  .map(([name, moved]) => `${name} ${moved.length}`)
                  .join(', ')} boxes differ`,
              );
              for (const [name, moved] of Object.entries(reads)) {
                if (name !== 'same task') {
                  for (const line of moved) {
                    console.log(`    ${name}: ${line}`);
                  }
                }
              }
              await held.close();
            }
          }

          await on.close();
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
