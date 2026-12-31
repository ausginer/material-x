/**
 * What the snapshot's rows share (`repo:RD-143`): the builds that they read,
 * a page in each of its three states, and the boxes and pixels that they
 * compare.
 */
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { antialiased } from '@blazediff/core';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, BrowserContext, Page, ViewportSize } from 'playwright';
import { PNG } from 'pngjs';
import { serveSite } from './serve.ts';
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
 * - `held`, scripts on and every `customElements.define` held back but those of
 *   the site's own elements, so the page's scripts have run and only the
 *   elements whose names begin with `site-` are defined;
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
    __readAnimations?: typeof readAnimations;
    /** What `recordAnimations` has found so far. */
    __recorded?: Set<string>;
  }
}

/**
 * Holds every definition until `__release`, as an init script, but those of the
 * site's own elements. The site's scripts use such an element right after the
 * import that defines it, so none of them meets one that isn't upgraded.
 */
function holdDefinitions(): void {
  const held: Array<
    [string, CustomElementConstructor, ElementDefinitionOptions | undefined]
  > = [];
  const define = customElements.define.bind(customElements);

  customElements.define = (name, constructor, options) => {
    if (name.startsWith('site-')) {
      define(name, constructor, options);
      return;
    }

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
  // `readAnimations` leaves out a sheet's infinite CSS animation, such as a
  // loading indicator's, which is the page's steady state (`repo:RD-175`
  // property 1), and one on a scroll timeline (`repo:RD-256`). The predicate polls on each frame.
  await page.waitForFunction(`(${readAnimations.toString()})().length === 0`);
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });

    await frame();
    await frame();
  });
}

/**
 * Refuses each request of `context` whose origin isn't `url`'s, as the
 * serialization does, and answers the served build's own. A page then loads
 * none of its remote images, such as the spec copy's.
 */
export async function refuseOtherOrigins(
  context: BrowserContext,
  url: string,
): Promise<void> {
  const { origin } = new URL(url);

  await context.route('**/*', async (route) => {
    await (new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort('blockedbyclient'));
  });
}

export type StateOptions = Readonly<{
  /**
   * A stylesheet that the page gets once loaded, such as one that hides what
   * a row doesn't measure.
   */
  style?: string;
  /** Whether the page runs `recordAnimations` from its start. */
  isRecording?: boolean;
}>;

/** Opens `url` in `state`, in a context of its own that reads no network. */
export async function openState(
  browser: Browser,
  url: string,
  state: LoadState,
  viewport: ViewportSize,
  { style, isRecording = false }: StateOptions = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport,
    javaScriptEnabled: state !== 'off',
  });
  if (state === 'held') {
    await page.addInitScript(holdDefinitions);
  }

  if (isRecording) {
    await page.addInitScript(recordAnimations);
  }

  await page.goto(url);

  // Playwright evaluates in a world of its own, which also runs with the
  // page's scripts off.
  if (style) {
    await page.evaluate((content) => {
      const sheet = document.createElement('style');
      sheet.textContent = content;
      document.head.append(sheet);
    }, style);
  }

  if (state === 'on') {
    await settle(page);
  } else {
    await waitForFonts(page);
  }

  await page.evaluate(
    `window.__readBoxes = ${readBoxes.toString()}; window.__readAnimations = ${readAnimations.toString()}`,
  );

  return page;
}

/**
 * Each animation that runs or is pending in `scope`, the document by default,
 * or in any shadow root below it, but a sheet's infinite CSS animation
 * (`repo:RD-175` property 1) and one on a scroll timeline (`repo:RD-256`), as
 * its host, its target and its property, such
 * as `mx-link-fab > a: box-shadow`. `getAnimations()` alone lists none of a
 * root's.
 */
export function readAnimations(scope: Document | Element = document): string[] {
  const roots: Array<Document | Element | ShadowRoot> = [scope];

  for (const root of roots) {
    for (const element of root.querySelectorAll('*')) {
      if (element.shadowRoot) {
        roots.push(element.shadowRoot);
      }
    }
  }

  return roots
    .flatMap((root) => root.getAnimations({ subtree: true }))
    .filter(
      (animation) =>
        (animation.playState === 'running' || animation.pending) &&
        !(animation.timeline instanceof ScrollTimeline) &&
        !(
          animation instanceof CSSAnimation &&
          animation.effect?.getComputedTiming().iterations === Infinity
        ),
    )
    .map((animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      const root = target?.getRootNode();
      const host = root instanceof ShadowRoot ? root.host : target;
      const property =
        animation instanceof CSSTransition
          ? animation.transitionProperty
          : animation instanceof CSSAnimation
            ? animation.animationName
            : animation.constructor.name;

      return `${host?.localName ?? '?'} > ${target?.localName ?? '?'}: ${property}`;
    });
}

/**
 * Records each animation of the document and of every shadow root in each
 * frame, whatever its play state, as `readAnimations` names it, into
 * `window.__recorded`. As an init script, it reads from the page's first
 * frame. A finished animation that no fill keeps leaves the lists, so the
 * reads each frame find one that runs between two reads of a row.
 */
function recordAnimations(): void {
  const recorded = new Set<string>();
  window.__recorded = recorded;

  const read = () => {
    const roots: Array<Document | ShadowRoot> = [document];

    for (const root of roots) {
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot) {
          roots.push(element.shadowRoot);
        }
      }
    }

    for (const animation of roots.flatMap((root) => root.getAnimations())) {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      const root = target?.getRootNode();
      const host = root instanceof ShadowRoot ? root.host : target;
      const property =
        animation instanceof CSSTransition
          ? animation.transitionProperty
          : animation instanceof CSSAnimation
            ? animation.animationName
            : animation.constructor.name;

      recorded.add(
        `${host?.localName ?? '?'} > ${target?.localName ?? '?'}: ${property}`,
      );
    }

    requestAnimationFrame(read);
  };

  requestAnimationFrame(read);
}

/** `[x, y, width, height]`, in the document's coordinates. */
export type Box = readonly [number, number, number, number];

export type Boxes = Readonly<Record<string, Box>>;

/**
 * The border box of each element of the light DOM that has a root, of each
 * anchor in its root, of an outlined field's notch, the gap in its outline's
 * top edge, and of the box that a carousel's item draws, keyed by the element's
 * name and index. An element that
 * draws no box is left out.
 */
export function readBoxes(): Boxes {
  const CAROUSEL_ITEM = /^mx-carousel-(?:button-|link-)?item$/u;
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

      const notch = host.shadowRoot.querySelector(
        '.notched-outline > :nth-child(2)',
      );

      if (notch && host.hasAttribute('outlined')) {
        read(notch, `${key} notch`);
      }

      // The host is a cell of the carousel's scroll, and the item draws its box
      // elsewhere.
      if (CAROUSEL_ITEM.test(host.localName)) {
        read(host.shadowRoot.querySelector('.host')!, `${key} drawn`);
      }
    }
  }

  return boxes;
}

/**
 * The keys of `readBoxes`'s hosts that hold a sheet's infinite CSS
 * animation, on the host, in its light tree or in a root under it, such as a
 * loading indicator or a card around one. Each draws another frame in each
 * image, so it is compared by its box alone (`repo:RD-175`).
 */
export function readEndless(): string[] {
  const keys: string[] = [];
  const counts = new Map<string, number>();
  const isEndless = (element: Element) =>
    [
      ...element.getAnimations({ subtree: true }),
      ...(element.shadowRoot?.getAnimations() ?? []),
    ].some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.effect?.getComputedTiming().iterations === Infinity,
    );

  for (const host of document.querySelectorAll('*')) {
    if (host.shadowRoot) {
      const index = counts.get(host.localName) ?? 0;
      counts.set(host.localName, index + 1);

      if ([host, ...host.querySelectorAll('*')].some(isEndless)) {
        keys.push(`${host.localName} #${index}`);
      }
    }
  }

  return keys;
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

/**
 * The most that a pixel on an antialiased edge may differ, in levels of a
 * channel, and still count as unchanged. Chromium antialiases one edge in two
 * ways in two documents with the same boxes and styles: the switch's outline
 * by up to 16 levels (#863). A changed color of an area or of an outline two
 * pixels wide changes pixels that aren't on such an edge, which count at any
 * difference.
 */
const ANTIALIASED_CEILING = 32;

/**
 * The keys whose boxes hold a pixel that differs between the two images, which
 * have one size. A pixel that `antialiased` finds on an edge in either image
 * counts only when it differs by more than `ANTIALIASED_CEILING`.
 */
export function compareImages(
  before: Buffer,
  after: Buffer,
  boxes: Boxes,
): string[] {
  const one = PNG.sync.read(before);
  const two = PNG.sync.read(after);
  const { width, height } = one;
  const one32 = new Uint32Array(
    one.data.buffer,
    one.data.byteOffset,
    width * height,
  );
  const two32 = new Uint32Array(
    two.data.buffer,
    two.data.byteOffset,
    width * height,
  );

  return Object.entries(boxes)
    .filter(([, [x, y, boxWidth, boxHeight]]) => {
      const right = Math.min(Math.ceil(x + boxWidth), width);
      const bottom = Math.min(Math.ceil(y + boxHeight), height);

      for (let row = Math.max(Math.floor(y), 0); row < bottom; row += 1) {
        for (
          let column = Math.max(Math.floor(x), 0);
          column < right;
          column += 1
        ) {
          const index = row * width + column;

          if (one32[index] === two32[index]) {
            continue;
          }

          let largest = 0;

          for (let channel = 0; channel < 4; channel += 1) {
            largest = Math.max(
              largest,
              Math.abs(
                one.data[index * 4 + channel]! - two.data[index * 4 + channel]!,
              ),
            );
          }

          if (
            largest > ANTIALIASED_CEILING ||
            !(
              antialiased(one.data, column, row, width, height, one32, two32) ||
              antialiased(two.data, column, row, width, height, two32, one32)
            )
          ) {
            return true;
          }
        }
      }

      return false;
    })
    .map(([key]) => key);
}

type Reads = Readonly<{
  /** The animations that run before the definitions. */
  animations: readonly string[];
  before: Boxes;
  microtasks: Boxes;
  frame: Boxes;
  names: readonly string[];
}>;

/**
 * Defines the held elements of `page` in one task, in `order`, and reads the
 * boxes before, after the definitions' microtasks and in the first frame, once
 * its animation callbacks and its resize observers have run, which is what the
 * frame draws.
 */
export function defineAndRead(page: Page, order: Order): Promise<Reads> {
  return page.evaluate(async (chosen) => {
    const read = window.__readBoxes!;
    const animations = window.__readAnimations!();
    const before = read();
    const names = window.__release!(chosen);
    // Registered after the definitions, so it runs after the elements' own
    // callbacks of that frame. The observer is the newest, so its first delivery
    // comes after theirs.
    const frame = new Promise<Boxes>((resolve) => {
      requestAnimationFrame(() => {
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          resolve(read());
        });
        observer.observe(document.documentElement);
      });
    });

    // A chain of microtasks, still in the task of the definitions, which
    // runs after the microtasks that they queue.
    for (let turn = 0; turn < 100; turn += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one microtask a turn
      await Promise.resolve();
    }

    const microtasks = read();

    return { animations, before, microtasks, frame: await frame, names };
  }, order);
}

/**
 * The time limit of a row that compares a page with its upgraded page. A page
 * that differs takes six images in two pairs, which took up to 27.5 s in
 * WebKit under a load of 30 on 12 cores.
 */
export const COMPARISON_TIMEOUT = 120_000;

export type Difference = Readonly<{
  /** The animations that run on the page in `state`, from `readAnimations`. */
  animations: string[];
  boxes: string[];
  images: string[];
}>;

/**
 * Makes `page` draw itself anew. Chromium now and then draws the edge of a
 * button that has just upgraded with colors that differ by up to 2 of 255
 * from those of every later drawing, and the images are compared exactly.
 */
function redraw(page: Page): Promise<void> {
  return page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });

    document.body.style.display = 'none';
    await frame();
    await frame();
    document.body.style.display = '';
    await frame();
    await frame();
  });
}

/**
 * Compares `state` with the upgraded page: the animations that run before the
 * upgrade, which are none on a page that is at rest, the boxes, and the image
 * inside each box but those of `readEndless`. An image that differs counts only
 * when it differs in three images of a pair, and again in three images of a
 * second pair of pages. The upgraded page waits for its document's animations;
 * the page in `state` waits for none.
 *
 * Both pages open in a window of `viewport`'s width that is as high as the
 * upgraded page, and each image is of that window. Over a page higher than
 * its window, Chromium draws some edges in two ways at different moments, and
 * a full-page image can draw a part away from its layout (#863).
 */
export async function compareWithUpgraded(
  browser: Browser,
  url: string,
  state: Exclude<LoadState, 'on'>,
  viewport: ViewportSize,
  options: StateOptions = {},
): Promise<Difference> {
  const upgraded = await openState(browser, url, 'on', viewport, options);
  const height = await upgraded.evaluate(
    () => document.documentElement.scrollHeight,
  );
  await upgraded.context().close();

  const holding = { width: viewport.width, height };
  /**
   * Compares a pair of pages, the images inside the boxes of `keys` alone if
   * it is given.
   */
  const read = async (keys?: readonly string[]) => {
    const [before, after] = await Promise.all([
      openState(browser, url, state, holding, options),
      openState(browser, url, 'on', holding, options),
    ]);

    try {
      const animations = await before.evaluate(readAnimations, undefined);
      const [boxesBefore, boxesAfter, endless] = await Promise.all([
        before.evaluate(readBoxes),
        after.evaluate(readBoxes),
        after.evaluate(readEndless),
      ]);
      // A key is the host's, or one of the anchors in its root.
      const drawn = Object.entries(boxesAfter).filter(
        ([key]) =>
          !endless.includes(/^\S+ #\d+/u.exec(key)![0]) &&
          (!keys || keys.includes(key)),
      );
      // An image after the first compares only the keys that differed in
      // every image before it.
      const compareShots = async (compared: readonly string[] | null) => {
        await redraw(after);
        const [imageBefore, imageAfter] = await Promise.all([
          before.screenshot(),
          after.screenshot(),
        ]);

        return compareImages(
          imageBefore,
          imageAfter,
          Object.fromEntries(
            compared ? drawn.filter(([key]) => compared.includes(key)) : drawn,
          ),
        );
      };
      let images = await compareShots(null);

      // Under load, Chromium now and then draws a label's glyphs otherwise in
      // one image of a page, and not in the next (#857). A key counts when it
      // differs in each image of the pair.
      for (let shot = 1; shot < 3 && images.length > 0; shot += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one image after another
        images = await compareShots(images);
      }

      return {
        animations,
        boxes: compareBoxes(boxesBefore, boxesAfter),
        images,
      };
    } finally {
      await Promise.all([before.context().close(), after.context().close()]);
    }
  };

  const first = await read();

  if (first.images.length === 0) {
    return first;
  }

  // WebKit draws some text in one of two antialiasing variants, which stays
  // for the page's life, so another pair of pages tells it from a real
  // difference.
  const second = await read(first.images);

  return {
    animations: [...new Set([...first.animations, ...second.animations])],
    boxes: first.boxes,
    images: second.images,
  };
}

type Node5 = DefaultTreeAdapterMap['node'];
type Element5 = DefaultTreeAdapterMap['element'];
type Template5 = DefaultTreeAdapterMap['template'];

/** The pause after each part of a page that arrives in parts, past a frame. */
const PART_PAUSE = 20;

/**
 * Where a page is cut to arrive in parts: after each serialized host's start
 * tag, and after each root's first child, nested roots included.
 */
function splitAtRoots(html: string): number[] {
  const offsets = new Set<number>();
  const walk = (node: Node5) => {
    if (!('childNodes' in node)) {
      return;
    }

    if (
      'tagName' in node &&
      node.tagName === 'template' &&
      node.attrs.some(({ name }) => name === 'shadowrootmode')
    ) {
      const { content, parentNode } = node as Template5;
      const host = (parentNode as Element5).sourceCodeLocation?.startTag;
      const first = content.childNodes[0]?.sourceCodeLocation;

      if (host) {
        offsets.add(host.endOffset);
      }

      if (first) {
        offsets.add(first.endOffset);
      }

      for (const child of content.childNodes) {
        walk(child);
      }
    }

    for (const child of node.childNodes) {
      walk(child);
    }
  };

  walk(parse(html, { sourceCodeLocationInfo: true }));
  return [...offsets].sort((a, b) => a - b);
}

/**
 * Each animation that runs on a host or in a root while the page at `path`
 * of `dir`, served at `base`, arrives in parts, with scripts off, at 1280px: the server pauses
 * after each serialized host's start tag and after each root's first child,
 * so that the engine draws between the parts. It reads every 25 ms until the
 * page has loaded and for 500 ms after, which outlasts material-x's
 * transitions. The page reads no network. It is served without its
 * `<link rel="expect">`, with which an engine that supports it draws none of
 * those frames, so the row reads them as an engine without the link draws
 * them, and as WebKit draws them once a stall passes its limit on the block.
 * The fixture's build has no link, and is served as it is.
 */
export async function readArrivalAnimations(
  browser: Browser,
  dir: string,
  path: string,
  base?: string,
): Promise<string[]> {
  const server = await serveSite(dir, base, {
    isWithoutExpect: true,
    splitPage: splitAtRoots,
    pause: PART_PAUSE,
  });
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 900 },
    javaScriptEnabled: false,
  });
  const found = new Set<string>();

  try {
    await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });

    let loadedAt: number | null = null;

    while (loadedAt === null || performance.now() - loadedAt < 500) {
      // Before the document exists, a read fails, and the next one is made.
      // oxlint-disable-next-line no-await-in-loop -- one read every 25 ms
      const read = await Promise.all([
        page.evaluate(readAnimations, undefined),
        page.evaluate(() => document.readyState),
      ]).catch(() => null);

      if (read) {
        for (const animation of read[0]) {
          found.add(animation);
        }

        if (read[1] === 'complete' && loadedAt === null) {
          loadedAt = performance.now();
        }
      }

      // oxlint-disable-next-line no-await-in-loop -- one read every 25 ms
      await setTimeout(25);
    }
  } finally {
    await Promise.all([page.context().close(), server.close()]);
  }

  return [...found].sort();
}
