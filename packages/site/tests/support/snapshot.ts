/**
 * What the snapshot's rows share (`repo:RD-143`): the builds that they read,
 * a page in each of its three states, and the boxes and pixels that they
 * compare.
 */
import { resolve } from 'node:path';
import type { Browser, Page, ViewportSize } from 'playwright';
import { PNG } from 'pngjs';
import { openPage, waitForFonts } from './site.ts';

/** The builds that the global setup writes beside the site's `dist`. */
export const BUILDS: string = resolve(import.meta.dirname, '../fixture/dist');

/** The site's pages as Astro writes them, without the snapshot. */
export const SITE_ASTRO: string = resolve(BUILDS, 'site-astro');

/** The fixture's base path. */
export const FIXTURE_BASE = '/fixture/';

/**
 * A page's state:
 * - `off`, scripts disabled;
 * - `held`, scripts on and every `customElements.define` held back, so the
 *   page's scripts have run and no element is defined;
 * - `on`, every element upgraded and the page settled.
 */
export type LoadState = 'off' | 'held' | 'on';

/** The order in which `release` defines the held elements. */
export type Order = 'containers' | 'items';

declare global {
  interface Window {
    /** Defines the held elements in one task. Returns their names. */
    __release?: (order: Order) => string[];
    __readBoxes?: () => Boxes;
  }
}

/** Holds every definition until `__release`, as an init script. */
function holdDefinitions(): void {
  const held: Array<
    [string, CustomElementConstructor, ElementDefinitionOptions | undefined]
  > = [];
  const define = customElements.define.bind(customElements);

  customElements.define = (name, constructor, options) => {
    held.push([name, constructor, options]);
  };

  window.__release = (order) => {
    // An element's depth in the document, so that a container comes before
    // the items in its slots or after them.
    const depth = (name: string): number => {
      let count = 0;

      for (
        let element = document.querySelector(name);
        element;
        element = element.parentElement
      ) {
        count += 1;
      }

      return count;
    };
    const sorted = held.toSorted(([a], [b]) =>
      order === 'containers' ? depth(a) - depth(b) : depth(b) - depth(a),
    );

    for (const [name, constructor, options] of sorted) {
      define(name, constructor, options);
    }

    return sorted.map(([name]) => name);
  };
}

/** Waits for every element to upgrade, the fonts and the animations. */
export async function settle(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const isUndefined = (root: Document | ShadowRoot): boolean =>
      [...root.querySelectorAll('*')].some(
        (element) =>
          (element.localName.includes('-') && !element.matches(':defined')) ||
          (element.shadowRoot !== null && isUndefined(element.shadowRoot)),
      );

    return !isUndefined(document);
  });
  await waitForFonts(page);
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });

    while (
      document.getAnimations().some(({ playState }) => playState === 'running')
    ) {
      // oxlint-disable-next-line no-await-in-loop -- each frame reads again
      await frame();
    }

    await frame();
    await frame();
  });
}

/** Opens `url` in `state`, in a context of its own. */
export async function openState(
  browser: Browser,
  url: string,
  state: LoadState,
  viewport: ViewportSize,
): Promise<Page> {
  const page = await openPage(browser, {
    viewport,
    javaScriptEnabled: state !== 'off',
  });

  if (state === 'held') {
    await page.addInitScript(holdDefinitions);
  }

  await page.goto(url);

  if (state === 'on') {
    await settle(page);
  } else {
    await waitForFonts(page);
  }

  await page.evaluate(`window.__readBoxes = ${readBoxes.toString()}`);

  return page;
}

/** `[x, y, width, height]`, in the document's coordinates. */
export type Box = readonly [number, number, number, number];

export type Boxes = Readonly<Record<string, Box>>;

/**
 * The border box of each element of the light DOM that has a root, and of
 * each anchor in its root, keyed by the element's name and index. An element
 * that draws no box is left out.
 */
export function readBoxes(): Boxes {
  const boxes: Record<string, Box> = {};
  const counts = new Map<string, number>();
  const read = (element: Element, key: string) => {
    const { x, y, width, height } = element.getBoundingClientRect();

    if (width > 0 && height > 0) {
      boxes[key] = [x + scrollX, y + scrollY, width, height];
    }
  };

  for (const host of document.querySelectorAll('*')) {
    if (host.shadowRoot) {
      const index = counts.get(host.localName) ?? 0;
      const key = `${host.localName} #${index}`;
      counts.set(host.localName, index + 1);
      read(host, key);

      for (const [anchor, link] of host.shadowRoot
        .querySelectorAll('a')
        .entries()) {
        read(link, `${key} a #${anchor}`);
      }
    }
  }

  return boxes;
}

/** The keys whose boxes differ by more than half a pixel, or are in one only. */
export function compareBoxes(before: Boxes, after: Boxes): string[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (key) => {
      const one = before[key];
      const two = after[key];

      return (
        !one ||
        !two ||
        one.some((value, index) => Math.abs(value - two[index]!) > 0.5)
      );
    },
  );
}

/** The keys whose boxes hold a pixel that differs between the two images. */
export function compareImages(
  before: Buffer,
  after: Buffer,
  boxes: Boxes,
): string[] {
  const one = PNG.sync.read(before);
  const two = PNG.sync.read(after);

  return Object.entries(boxes)
    .filter(([, [x, y, width, height]]) => {
      const right = Math.min(Math.ceil(x + width), one.width, two.width);
      const bottom = Math.min(Math.ceil(y + height), one.height, two.height);

      for (let row = Math.max(Math.floor(y), 0); row < bottom; row += 1) {
        for (
          let column = Math.max(Math.floor(x), 0);
          column < right;
          column += 1
        ) {
          const a = (row * one.width + column) * 4;
          const b = (row * two.width + column) * 4;

          for (let channel = 0; channel < 4; channel += 1) {
            if (one.data[a + channel] !== two.data[b + channel]) {
              return true;
            }
          }
        }
      }

      return false;
    })
    .map(([key]) => key);
}

type Reads = Readonly<{
  before: Boxes;
  microtasks: Boxes;
  frame: Boxes;
  names: readonly string[];
}>;

/**
 * Defines the held elements of `page` in one task, in `order`, and reads the
 * boxes before, after the definitions' microtasks and in the first frame.
 */
export function defineAndRead(page: Page, order: Order): Promise<Reads> {
  return page.evaluate(async (chosen) => {
    const read = window.__readBoxes!;
    const before = read();
    const names = window.__release!(chosen);
    // Registered after the definitions, so it runs after the elements' own
    // callbacks of that frame.
    const frame = new Promise<Boxes>((resolve) => {
      requestAnimationFrame(() => resolve(read()));
    });

    // A chain of microtasks, still in the task of the definitions, which
    // runs after the microtasks that they queue.
    for (let turn = 0; turn < 100; turn += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one microtask a turn
      await Promise.resolve();
    }

    const microtasks = read();

    return { before, microtasks, frame: await frame, names };
  }, order);
}

export type Difference = Readonly<{ boxes: string[]; images: string[] }>;

/**
 * Compares `state` with the upgraded page: the boxes, and the image inside
 * each box. An image that differs counts only when it differs again in a
 * second pair of pages.
 */
export async function compareWithUpgraded(
  browser: Browser,
  url: string,
  state: Exclude<LoadState, 'on'>,
  viewport: ViewportSize,
): Promise<Difference> {
  const read = async () => {
    const [before, after] = await Promise.all([
      openState(browser, url, state, viewport),
      openState(browser, url, 'on', viewport),
    ]);

    try {
      const [boxesBefore, boxesAfter, imageBefore, imageAfter] =
        await Promise.all([
          before.evaluate(readBoxes),
          after.evaluate(readBoxes),
          before.screenshot({ fullPage: true }),
          after.screenshot({ fullPage: true }),
        ]);

      return {
        boxes: compareBoxes(boxesBefore, boxesAfter),
        images: compareImages(imageBefore, imageAfter, boxesAfter),
      };
    } finally {
      await Promise.all([before.context().close(), after.context().close()]);
    }
  };

  const first = await read();

  if (first.images.length === 0) {
    return first;
  }

  const second = await read();

  return {
    boxes: first.boxes,
    images: first.images.filter((key) => second.images.includes(key)),
  };
}
