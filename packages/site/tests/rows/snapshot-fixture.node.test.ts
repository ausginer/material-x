/**
 * `repo:RD-143`'s rows on the snapshot's fixture, in the project's engine:
 * the link elements and the contexts that the site's pages don't hold, the
 * popover that an element opens on its connection, the fields, and PL-4's
 * witness.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { ENGINE, launchBrowser, openPage } from '../support/site.ts';
import {
  BUILDS,
  compareBoxes,
  COMPARISON_TIMEOUT,
  compareWithUpgraded,
  defineAndRead,
  FIXTURE_BASE,
  openState,
  readArrivalAnimations,
  refuseOtherOrigins,
  settle,
  type Difference,
  type LoadState,
} from '../support/snapshot.ts';

let browser: Browser;
let server: SiteServer;
let astroServer: SiteServer;

beforeAll(async () => {
  [browser, server, astroServer] = await Promise.all([
    launchBrowser(),
    serveSite(resolve(BUILDS, 'pass'), FIXTURE_BASE),
    serveSite(resolve(BUILDS, 'pass-astro'), FIXTURE_BASE),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close(), astroServer.close()]);
});

const VIEWPORT = { width: 1280, height: 900 } as const;

function compare(
  path: string,
  state: Exclude<LoadState, 'on'>,
): Promise<Difference> {
  return compareWithUpgraded(browser, `${server.url}${path}`, state, VIEWPORT);
}

/** Opens the fixture's page at `path`, or the page without the snapshot. */
function open(
  path: string,
  state: LoadState,
  { isAstro = false }: Readonly<{ isAstro?: boolean }> = {},
): Promise<Page> {
  return openState(
    browser,
    `${(isAstro ? astroServer : server).url}${path}`,
    state,
    VIEWPORT,
  );
}

/** The pages that PL-2 and PL-3 read. */
const PATHS = [
  'links/',
  'contexts/',
  'edge/',
  'fields/',
  'values/',
  'typed/',
] as const;

const LINKS = ['mx-link-icon-button', 'mx-link-card', 'mx-list-link-item'];

type Link = Readonly<{
  tree: string;
  attributes: Readonly<Record<string, string>>;
}>;

async function readLinks(page: Page, name: string): Promise<Link[]> {
  return await Promise.all(
    (await page.locator(name).all()).map(async (host) => ({
      tree: await host.ariaSnapshot(),
      attributes: await host.evaluate((element) =>
        Object.fromEntries(
          [...element.shadowRoot!.querySelector('a')!.attributes]
            .filter(
              ({ name: attribute }) => !['class', 'part'].includes(attribute),
            )
            .map(({ name: attribute, value }) => [attribute, value]),
        ),
      ),
    })),
  );
}

async function readTabOrder(page: Page): Promise<string[]> {
  const order: string[] = [];

  for (let step = 0; step < 10; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each Tab moves the focus
    await page.keyboard.press('Tab');
    // oxlint-disable-next-line no-await-in-loop -- read after that Tab
    const focused = await page.evaluate(() => {
      const element = document.activeElement;

      return element && element !== document.body
        ? `${element.localName} #${[...document.querySelectorAll(element.localName)].indexOf(element)}`
        : null;
    });

    if (!focused || order.includes(focused)) {
      break;
    }

    order.push(focused);
  }

  return order;
}

type Element5 = DefaultTreeAdapterMap['element'];

/**
 * The bytes of each declarative root of `html` on a field in the page's light
 * DOM, with the field's kind: its name, and whether it is outlined.
 */
function fieldRootsOf(
  html: string,
): ReadonlyArray<Readonly<{ kind: string; root: string }>> {
  const walk = (
    element: Element5,
  ): ReadonlyArray<Readonly<{ kind: string; root: string }>> =>
    element.childNodes.flatMap((node) => {
      if (!('tagName' in node)) {
        return [];
      }

      // A template's content isn't among its child nodes, so the walk stays in
      // the light DOM.
      const root = node.childNodes.find(
        (child) => 'tagName' in child && child.tagName === 'template',
      )?.sourceCodeLocation;

      return [
        ...(root && /^mx-(?:.*text-field|select)$/u.test(node.tagName)
          ? [
              {
                kind: node.attrs.some(({ name }) => name === 'outlined')
                  ? `${node.tagName} outlined`
                  : node.tagName,
                root: html.slice(root.startOffset, root.endOffset),
              },
            ]
          : []),
        ...walk(node),
      ];
    });

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the parsed document is a parent
  return walk(
    parse(html, { sourceCodeLocationInfo: true }) as unknown as Element5,
  );
}

describe('PL-1: a link before the upgrade, on the fixture', () => {
  for (const state of ['off', 'held'] as const) {
    describe(state, () => {
      // A constant binding, which the rows of the loop below read.
      const pages: Partial<Record<'before' | 'after', Page>> = {};

      beforeAll(async () => {
        [pages.before, pages.after] = await Promise.all([
          open('links/', state),
          open('links/', 'on'),
        ]);
      });

      afterAll(async () => {
        await Promise.all([
          pages.before!.context().close(),
          pages.after!.context().close(),
        ]);
      });

      for (const name of LINKS) {
        it(`should give each ${name} the link and the anchor that it has once upgraded`, async () => {
          const links = await readLinks(pages.before!, name);

          expect(links.length).toBeGreaterThan(0);
          expect(links.every(({ tree }) => tree.startsWith('- link'))).toBe(
            true,
          );
          await expect(readLinks(pages.after!, name)).resolves.toEqual(links);
        });
      }

      it("should give the anchors the host's download, target, aria-label and aria-current", async () => {
        await expect(
          pages.before!.evaluate(() =>
            [
              ['mx-link-icon-button', 'download'],
              ['mx-link-icon-button', 'target'],
              ['mx-link-icon-button', 'aria-label'],
              ['mx-list-link-item[selected]', 'aria-current'],
              ['mx-list-link-item[target]', 'target'],
            ].map(([selector, attribute]) =>
              document
                .querySelector(selector!)!
                .shadowRoot!.querySelector('a')!
                .getAttribute(attribute!),
            ),
          ),
        ).resolves.toEqual([
          'report.txt',
          '_blank',
          'Download the report',
          'page',
          '_self',
        ]);
      });

      it('should reach each link once with Tab, in the upgraded order', async () => {
        const order = await readTabOrder(pages.before!);

        expect(order).toEqual([
          'mx-link-icon-button #0',
          'mx-link-card #0',
          'mx-list-link-item #0',
          'mx-list-link-item #1',
        ]);
        await expect(readTabOrder(pages.after!)).resolves.toEqual(order);
      });
    });

    for (const selector of ['mx-link-card', 'mx-list-link-item[target]']) {
      for (const how of ['click', 'Enter'] as const) {
        it(`should follow the href of ${selector} on ${how}, ${state}`, async () => {
          const page = await open('links/', state);

          try {
            const host = page.locator(selector);
            const href = await host.evaluate(
              (element) => element.shadowRoot!.querySelector('a')!.href,
            );

            if (how === 'click') {
              await host.click();
            } else {
              await host.evaluate((element) => {
                element.shadowRoot!.querySelector('a')!.focus();
              });
              await page.keyboard.press('Enter');
            }

            await page.waitForURL(href);
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }
});

describe('PL-2: one tree, on the fixture', () => {
  for (const path of PATHS) {
    it(`should upgrade each root of /${path} to the root of the page without the snapshot`, async () => {
      const read = (page: Page) =>
        page.evaluate(() =>
          [...document.querySelectorAll('*')]
            .filter((element) => element.shadowRoot)
            .map((element) => element.shadowRoot!.getHTML()),
        );
      const [serialized, astro] = await Promise.all([
        open(path, 'on'),
        open(path, 'on', { isAstro: true }),
      ]);

      try {
        const roots = await read(serialized);

        expect(roots.length).toBeGreaterThan(0);
        await expect(read(astro)).resolves.toEqual(roots);
      } finally {
        await Promise.all([
          serialized.context().close(),
          astro.context().close(),
        ]);
      }
    });
  }
});

describe('PL-3: no jump and no flash, on the fixture', () => {
  for (const path of PATHS) {
    for (const state of ['off', 'held'] as const) {
      it(
        `should draw /${path}, ${state}, as upgraded`,
        async () => {
          await expect(compare(path, state)).resolves.toEqual({
            animations: [],
            boxes: [],
            images: [],
          });
        },
        COMPARISON_TIMEOUT,
      );
    }
  }

  it('should run no transition on a host or in a root of /contexts/ while it arrives in parts, scripts off', async () => {
    await expect(
      readArrivalAnimations(
        browser,
        resolve(BUILDS, 'pass'),
        'contexts/',
        FIXTURE_BASE,
      ),
    ).resolves.toEqual([]);
  });

  it("should draw the elevated link button's shadow before the upgrade", async () => {
    const read = (page: Page) =>
      page
        .locator('mx-link-button[color="elevated"]')
        .evaluate(
          (element) =>
            getComputedStyle(element.shadowRoot!.querySelector('a')!).boxShadow,
        );
    const [before, after] = await Promise.all([
      open('edge/', 'off'),
      open('edge/', 'on'),
    ]);

    try {
      const shadow = await read(before);

      expect(shadow).not.toBe('none');
      await expect(read(after)).resolves.toBe(shadow);
    } finally {
      await Promise.all([before.context().close(), after.context().close()]);
    }
  });
});

describe('PL-4: the upgrade, on the fixture', () => {
  for (const order of ['containers', 'items'] as const) {
    for (const path of ['contexts/', 'fields/']) {
      it(`should keep the layout of /${path} with the ${order} defined first`, async () => {
        const page = await open(path, 'held');

        try {
          const { animations, before, microtasks, frame } = await defineAndRead(
            page,
            order,
          );

          expect({
            animations,
            microtasks: compareBoxes(before, microtasks),
            frame: compareBoxes(before, frame),
          }).toEqual({ animations: [], microtasks: [], frame: [] });
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it('should find the element that writes its state in a later task, and only it', async () => {
    const page = await open('edge/', 'held');

    try {
      const { before, microtasks } = await defineAndRead(page, 'containers');

      expect(compareBoxes(before, microtasks)).toEqual(['x-late #0']);
    } finally {
      await page.context().close();
    }
  });
});

describe('#748: the notch of an outlined field, on the fixture', () => {
  for (const state of ['off', 'held', 'on'] as const) {
    it(`should give each outlined field a notch, ${state}`, async () => {
      const page = await open('fields/', state);

      try {
        const [boxes, count] = await page.evaluate(
          () =>
            [
              window.__readBoxes!(),
              document.querySelectorAll('[outlined]').length,
            ] as const,
        );

        expect(count).toBeGreaterThan(0);
        expect(
          Object.keys(boxes).filter((key) => key.endsWith(' notch')),
        ).toHaveLength(count);
      } finally {
        await page.context().close();
      }
    });
  }

  it("should serialize the same root for two fields that differ in their label's length", async () => {
    const html = await readFile(
      resolve(BUILDS, 'pass/fields/index.html'),
      'utf8',
    );
    const roots = new Map<string, string[]>();

    for (const { kind, root } of fieldRootsOf(html)) {
      roots.set(kind, [...(roots.get(kind) ?? []), root]);
    }

    expect(
      [...roots].map(([kind, [first, ...rest]]) => ({
        kind,
        others: rest.length,
        isSame: rest.every((root) => root === first),
      })),
    ).toEqual([
      { kind: 'mx-text-field outlined', others: 3, isSame: true },
      { kind: 'mx-multiline-text-field outlined', others: 3, isSame: true },
      { kind: 'mx-select outlined', others: 3, isSame: true },
      { kind: 'mx-text-field', others: 1, isSame: true },
    ]);
  });
});

describe('#742: the value of a text field before the upgrade, on the fixture', () => {
  for (const state of ['off', 'held'] as const) {
    it(`should give each inner field its host's value attribute, ${state}`, async () => {
      const page = await open('values/', state);

      try {
        await expect(
          page.evaluate(() =>
            [
              ...document.querySelectorAll(
                'mx-text-field, mx-multiline-text-field',
              ),
            ].map((host) => [
              host.getAttribute('value'),
              host.shadowRoot!.querySelector<
                HTMLInputElement | HTMLTextAreaElement
              >('.input')!.value,
            ]),
          ),
        ).resolves.toEqual([
          ['Ada Lovelace', 'Ada Lovelace'],
          ['First line\nSecond line', 'First line\nSecond line'],
        ]);
      } finally {
        await page.context().close();
      }
    });

    it(`should draw the multiline field's value on two lines, ${state}`, async () => {
      const page = await open('values/', state);

      try {
        await expect(
          page.locator('mx-multiline-text-field').evaluate((host) => {
            const textarea = host.shadowRoot!.querySelector('textarea')!;

            return (
              textarea.scrollHeight /
              Number.parseFloat(getComputedStyle(textarea).lineHeight)
            );
          }),
        ).resolves.toBe(2);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('#819: the label of a text field whose text changed before the upgrade, on the fixture', () => {
  /** What a field draws around its text, in pixels from the host's corner. */
  type Drawing = Readonly<{
    /** `[x, y, width, height]` of the label. */
    label: readonly number[];
    /** `[x, y, width, height]` of the outline's section that has the gap. */
    notch: readonly number[];
    /** How much of the notch's top edge is open. */
    gap: number;
    /** The visibility of the prefix and of the suffix. */
    affixes: readonly string[];
  }>;

  const readDrawing = (field: Locator): Promise<Drawing> =>
    field.evaluate((host) => {
      const root = host.shadowRoot!;
      const origin = host.getBoundingClientRect();
      const boxOf = (element: Element) => {
        const { x, y, width, height } = element.getBoundingClientRect();

        return [x - origin.x, y - origin.y, width, height];
      };
      const notch = root.querySelector('.notched-outline > :nth-child(2)')!;
      const { width } = notch.getBoundingClientRect();

      return {
        label: boxOf(host.querySelector('[slot=label]')!),
        notch: boxOf(notch),
        // Two halves draw the notch's edge, and shrink as the gap opens.
        gap: ['::before', '::after'].reduce((rest, half) => {
          const style = getComputedStyle(notch, half);

          return (
            rest -
            Number.parseFloat(style.width) * new DOMMatrix(style.transform).a
          );
        }, width),
        affixes: ['.prefix', '.suffix'].map(
          (affix) => getComputedStyle(root.querySelector(affix)!).visibility,
        ),
      };
    });

  /**
   * What the field draws at rest: no transition runs, and two reads agree. With
   * the page's scripts off, no function can wait in the page. In WebKit, a
   * style keeps the last frame's value for a frame after its transition ended.
   */
  async function readSettled(page: Page, field: Locator): Promise<Drawing> {
    for (let last = ''; ;) {
      // oxlint-disable-next-line no-await-in-loop -- each read follows the last
      const animations = await page.evaluate(() => window.__readAnimations!());
      // oxlint-disable-next-line no-await-in-loop -- as above
      const drawing = await readDrawing(field);
      const read = animations.length === 0 ? JSON.stringify(drawing) : '';

      if (read !== '' && read === last) {
        return drawing;
      }

      last = read;
      // oxlint-disable-next-line no-await-in-loop -- as above
      await setTimeout(50);
    }
  }

  /** Edits the field's text with `keys`, and moves the focus to the button. */
  async function editAndLeave(
    page: Page,
    field: Locator,
    keys: readonly string[],
  ): Promise<Drawing> {
    await field.locator('.input').click();

    for (const key of keys) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await page.keyboard.press(key);
    }

    await page.locator('button').click();

    return await readSettled(page, field);
  }

  function expectSameDrawing(actual: Drawing, expected: Drawing): void {
    expect(actual.affixes).toEqual(expected.affixes);

    const lengthsOf = ({ label, notch, gap }: Drawing) => [
      ...label,
      ...notch,
      gap,
    ];
    const lengths = lengthsOf(expected);

    for (const [index, length] of lengthsOf(actual).entries()) {
      expect(
        Math.abs(length - lengths[index]!),
        `${JSON.stringify(actual)} beside ${JSON.stringify(expected)}`,
      ).toBeLessThanOrEqual(0.5);
    }
  }

  const FIELDS = ['mx-text-field', 'mx-multiline-text-field'].flatMap(
    (name) => [
      [`a filled ${name}`, `${name}:not([outlined])`] as const,
      [`an outlined ${name}`, `${name}[outlined]`] as const,
    ],
  );

  for (const state of ['off', 'held'] as const) {
    for (const [kind, selector] of FIELDS) {
      it(`should draw ${kind} with a typed text as upgraded, ${state}`, async () => {
        const pages = await Promise.all([
          open('typed/', state),
          open('typed/', 'on'),
        ]);

        try {
          const [before, after] = await Promise.all(
            pages.map((page) =>
              editAndLeave(page, page.locator(`${selector}:not([value])`), [
                '7',
                '5',
              ]),
            ),
          );

          expect(before!.affixes).toEqual(['visible', 'visible']);
          // A filled field's outline has no gap to open.
          expect(before!.gap > 1).toBe(selector.endsWith('[outlined]'));
          expectSameDrawing(before!, after!);
        } finally {
          await Promise.all(pages.map((page) => page.context().close()));
        }
      });

      it(`should draw ${kind} whose value was deleted as an upgraded one without a value, ${state}`, async () => {
        const pages = await Promise.all([
          open('typed/', state),
          open('typed/', 'on'),
        ]);

        try {
          const [before, after] = await Promise.all([
            editAndLeave(pages[0], pages[0].locator(`${selector}[value]`), [
              'ControlOrMeta+a',
              'Backspace',
            ]),
            readSettled(pages[1], pages[1].locator(`${selector}:not([value])`)),
          ]);

          expect(before.affixes).toEqual(['hidden', 'hidden']);
          expectSameDrawing(before, after);
        } finally {
          await Promise.all(pages.map((page) => page.context().close()));
        }
      });
    }
  }
});

describe.runIf(ENGINE === 'chromium')(
  '#778: a pointer on a prerendered slider, on the fixture',
  () => {
    /** The page with scripts off, and room below it to scroll. */
    async function openValues(hasTouch: boolean): Promise<Page> {
      const url = `${server.url}values/`;
      const page = await openPage(browser, {
        viewport: { width: 400, height: 600 },
        isMobile: hasTouch,
        hasTouch,
        javaScriptEnabled: false,
      });
      await refuseOtherOrigins(page.context(), url);
      await page.goto(url);
      await page.evaluate(() => {
        document.body.style.paddingBlockEnd = '3000px';
      });

      return page;
    }

    const readRange = (page: Page) =>
      page
        .locator('mx-slider')
        .evaluate(
          (element) => element.shadowRoot!.querySelector('input')!.value,
        );

    /** The point at 21% of the range, in the viewport. */
    const pointOnRange = (page: Page) =>
      page.locator('mx-slider').evaluate((element) => {
        const { left, top, width, height } = element
          .shadowRoot!.querySelector('input')!
          .getBoundingClientRect();

        return [left + width * 0.21, top + height / 2] as const;
      });

    it('should scroll the page under a finger from the range, keep its value, and take a key', async () => {
      const page = await openValues(true);

      try {
        const [x, y] = await pointOnRange(page);
        const session = await page.context().newCDPSession(page);
        const touch = (
          type: 'touchStart' | 'touchMove' | 'touchEnd',
          points: ReadonlyArray<readonly [number, number]>,
        ) =>
          session.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: points.map(([px, py]) => ({ x: px, y: py })),
          });

        await touch('touchStart', [[x, y]]);

        for (let step = 1; step <= 12; step += 1) {
          // oxlint-disable-next-line no-await-in-loop -- one move a turn
          await touch('touchMove', [[x, y - step * 10]]);
        }

        await touch('touchEnd', []);
        await page.waitForFunction(() => scrollY > 0);
        const scrolled = await readRange(page);

        await page.locator('mx-slider').evaluate((element) => {
          element.shadowRoot!.querySelector('input')!.focus();
        });
        await page.keyboard.press('ArrowRight');

        expect([scrolled, await readRange(page)]).toEqual(['30', '31']);
      } finally {
        await page.context().close();
      }
    });

    it('should take a press of a mouse, where the primary pointer is fine', async () => {
      const page = await openValues(false);

      try {
        const [x, y] = await pointOnRange(page);

        await page.mouse.click(x, y);

        await expect(readRange(page)).resolves.not.toBe('30');
      } finally {
        await page.context().close();
      }
    });
  },
);

describe('#1173: the scroll position of tabs and of a rail before the upgrade, on the fixture', () => {
  type Reading = Readonly<{
    /** The element's scroll position. */
    position: number;
    /** The page's. */
    page: number;
  }>;

  /**
   * Scrolls the page, then the element that `selector` finds by `wheel`, a turn
   * of the mouse's wheel over it. Then it defines the held elements in `order`
   * and reads the element before, in the first frame, once that frame's resize
   * observers have run, and 30 frames later. `cut` is how much of a bar's
   * selected tab is out of view before.
   *
   * With `isInSizeContainer`, a size container is around the element. With
   * `isComposed` too, that container's shadow root holds the element, and a slot
   * passes the items on. With `early`, that element is defined 30 frames before
   * the others, and the readings have the same two frames after it.
   */
  async function scrollAndDefine(
    selector: string,
    wheel: readonly [x: number, y: number],
    order: 'containers' | 'items',
    {
      isInSizeContainer = false,
      isComposed = false,
      early,
    }: Readonly<{
      isInSizeContainer?: boolean;
      isComposed?: boolean;
      early?: string;
    }> = {},
  ): Promise<Readonly<{ cut: number; readings: readonly Reading[] }>> {
    const page = await open('scroll/', 'held');

    try {
      const host = page.locator(selector);

      if (isInSizeContainer) {
        await host.evaluate((element, hasRoot) => {
          const container = document.createElement('div');
          container.style.containerType = 'inline-size';
          // The page's styles don't reach a shadow root.
          const { inlineSize, marginBlock } = getComputedStyle(element);
          element.replaceWith(container);

          if (hasRoot) {
            container.append(...element.childNodes);
            Object.assign((element as HTMLElement).style, {
              inlineSize,
              marginBlock,
            });
            element.append(document.createElement('slot'));
            container.attachShadow({ mode: 'open' }).append(element);
          } else {
            container.append(element);
          }
        }, isComposed);
      }

      await page.evaluate(() => {
        scrollTo(0, 60);
      });
      await host.hover();
      await page.mouse.wheel(...wheel);

      return await host.evaluate(
        async (element, [chosen, earlyName]) => {
          // The rail's host scrolls, and the bar in the tabs' root, which the
          // upgrade replaces.
          const scroller = () =>
            element.shadowRoot!.querySelector('.bar') ?? element;
          const read = () => ({
            position: scroller().scrollLeft || scroller().scrollTop,
            page: scrollY,
          });
          const frame = () =>
            new Promise((resolve) => {
              requestAnimationFrame(resolve);
            });

          // The wheel's scroll has ended once 20 frames read one position.
          for (let still = 0, last = 0; still < 20; still += 1) {
            // oxlint-disable-next-line no-await-in-loop -- one frame a turn
            await frame();
            const { position } = read();

            if (position === 0 || position !== last) {
              still = 0;
              last = position;
            }
          }

          const before = read();
          const tab = (
            element.querySelector('slot')?.assignedElements() ?? [
              ...element.children,
            ]
          )
            .find((child) => child.matches('[selected]'))
            ?.shadowRoot!.querySelector('.host')!
            .getBoundingClientRect();
          const view = scroller().getBoundingClientRect();
          const cut = tab
            ? Math.max(view.left - tab.left, tab.right - view.right)
            : 0;

          const readings = [before];
          // Reads the first frame after a definition, and 30 frames later.
          const readAfter = async () => {
            // The observer is newer than the elements', so its callback comes last
            // in the frame.
            await new Promise<void>((resolve) => {
              requestAnimationFrame(() => {
                const observer = new ResizeObserver(() => {
                  observer.disconnect();
                  readings.push(read());
                  resolve();
                });
                observer.observe(document.documentElement);
              });
            });

            for (let turn = 0; turn < 30; turn += 1) {
              // oxlint-disable-next-line no-await-in-loop -- one frame a turn
              await frame();
            }

            readings.push(read());
          };

          if (earlyName) {
            window.__defineHeld!(earlyName);
            await readAfter();
          }

          window.__release!(chosen);
          await readAfter();

          return { cut, readings };
        },
        [order, early] as const,
      );
    } finally {
      await page.context().close();
    }
  }

  for (const [name, selector, wheel] of [
    ['mx-link-tabs', 'mx-link-tabs', [150, 0]],
    ['mx-tabs in right-to-left text', 'mx-tabs', [-150, 0]],
    ['mx-navigation-rail', 'mx-navigation-rail', [0, 80]],
  ] as const) {
    for (const order of ['containers', 'items'] as const) {
      it(`should keep the position of ${name} and of the page with the ${order} defined first`, async () => {
        const {
          cut,
          readings: [before, ...after],
        } = await scrollAndDefine(selector, wheel, order);

        expect(Math.abs(before!.position)).toBeGreaterThan(40);
        expect(before!.page).toBe(60);
        // A selected tab out of view doesn't bring the bar back (#1174).
        expect(cut > 20).toBe(selector !== 'mx-navigation-rail');

        for (const { position, page } of after) {
          expect(Math.abs(position - before!.position)).toBeLessThanOrEqual(1);
          expect(page).toBe(before!.page);
        }
      });
    }
  }

  for (const [name, selector, item, wheel] of [
    ['mx-link-tabs', 'mx-link-tabs', 'mx-link-tab', [150, 0]],
    ['mx-tabs in right-to-left text', 'mx-tabs', 'mx-tab', [-150, 0]],
  ] as const) {
    for (const [when, order, options = {}] of [
      ['with the containers defined first', 'containers'],
      ['with the items defined first', 'items'],
      ['with the items defined 30 frames before', 'items', { early: item }],
      [
        "with the items defined first and passed on by another element's slot",
        'items',
        { isComposed: true },
      ],
    ] as const) {
      it(`should keep the position of ${name} and of the page in a size container ${when}`, async () => {
        const {
          cut,
          readings: [before, ...after],
        } = await scrollAndDefine(selector, wheel, order, {
          isInSizeContainer: true,
          ...options,
        });

        expect(Math.abs(before!.position)).toBeGreaterThan(40);
        expect(before!.page).toBe(60);
        expect(cut).toBeGreaterThan(20);
        expect(after).toHaveLength('early' in options ? 4 : 2);

        for (const { position, page } of after) {
          expect(Math.abs(position - before!.position)).toBeLessThanOrEqual(1);
          expect(page).toBe(before!.page);
        }
      });
    }

    it(`should leave ${name} at the start when the visitor scrolls back between the items' definition and the container's`, async () => {
      const page = await open('scroll/', 'held');

      try {
        const host = page.locator(selector);
        const readDistance = () =>
          host.evaluate((element) =>
            Math.abs(element.shadowRoot!.querySelector('.bar')!.scrollLeft),
          );
        const [x, y] = wheel;
        await host.hover();
        await page.mouse.wheel(x, y);
        await expect.poll(readDistance).toBeGreaterThan(40);
        // The wheel's scroll has ended.
        await page.waitForTimeout(500);
        await page.evaluate((itemName) => {
          window.__defineHeld!(itemName);
        }, item);
        await page.mouse.wheel(-3 * x, y);
        // Chromium ends up to 1px from the start in right-to-left text.
        await expect.poll(readDistance).toBeLessThanOrEqual(1);
        await page.evaluate(async () => {
          window.__release!('items');

          for (let turn = 0; turn < 30; turn += 1) {
            // oxlint-disable-next-line no-await-in-loop -- one frame a turn
            await new Promise((resolve) => {
              requestAnimationFrame(resolve);
            });
          }
        });

        await expect(readDistance()).resolves.toBeLessThanOrEqual(1);
      } finally {
        await page.context().close();
      }
    });

    it(`should let the visitor's scroll of ${name} reach its end when the items are defined during it`, async () => {
      /**
       * Turns the wheel over the bar, and defines `defined` in the first frame
       * that reads a scrolled bar. `from` is the bar's distance from its start
       * in that frame, and `to` the one at which it stops.
       */
      const scroll = async (defined?: string) => {
        const page = await open('scroll/', 'held');

        try {
          const host = page.locator(selector);
          await host.hover();
          const [distances] = await Promise.all([
            host.evaluate(async (element, itemName) => {
              const bar = element.shadowRoot!.querySelector('.bar')!;
              const readInFrame = () =>
                new Promise<number>((resolve) => {
                  requestAnimationFrame(() => {
                    resolve(Math.abs(bar.scrollLeft));
                  });
                });
              let from = 0;

              while (from === 0) {
                // oxlint-disable-next-line no-await-in-loop -- one frame a turn
                from = await readInFrame();
              }

              if (itemName) {
                window.__defineHeld!(itemName);
              }

              let to = from;

              // The scroll has ended once 20 frames read one position.
              for (let still = 0; still < 20; still += 1) {
                // oxlint-disable-next-line no-await-in-loop -- one frame a turn
                const distance = await readInFrame();

                if (distance !== to) {
                  still = 0;
                  to = distance;
                }
              }

              return { from, to };
            }, defined),
            page.mouse.wheel(wheel[0], wheel[1]),
          ]);

          return distances;
        } finally {
          await page.context().close();
        }
      };

      const { to: end } = await scroll();
      let { from, to } = await scroll(item);

      // Playwright's wheel scrolls in one step in Chromium and Firefox, so only
      // WebKit has a scroll under way when the items are defined. On a busy
      // machine, the first frame that reads it can come at its end.
      if (ENGINE === 'webkit') {
        for (let turn = 0; turn < 4 && from >= end - 1; turn += 1) {
          // oxlint-disable-next-line no-await-in-loop -- one scroll at a time
          ({ from, to } = await scroll(item));
        }
      }

      expect(from).toBeLessThan(ENGINE === 'webkit' ? end - 1 : Infinity);
      expect(Math.abs(to - end)).toBeLessThanOrEqual(1);
    });
  }
});

describe('#741: the marks of a checked and an indeterminate checkbox, on the fixture', () => {
  /** The animations recorded so far, after `frames` more frames. */
  const recordedAfter = (page: Page, frames: number) =>
    page.evaluate(async (count) => {
      for (let frame = 0; frame < count; frame += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one frame a turn
        await new Promise((resolve) => {
          requestAnimationFrame(resolve);
        });
      }

      return [...window.__recorded!].sort();
    }, frames);

  it("should run no animation in either box's root before the definitions load", async () => {
    const page = await openState(
      browser,
      `${server.url}checkbox/`,
      'held',
      VIEWPORT,
      { isRecording: true },
    );

    try {
      // Past the reveal's duration, at 60 frames a second.
      await expect(recordedAfter(page, 30)).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  it("should run no animation in either box's root from the upgrade until the page rests", async () => {
    const page = await openState(
      browser,
      `${server.url}checkbox/`,
      'held',
      VIEWPORT,
      { isRecording: true },
    );

    try {
      await page.evaluate(() => {
        window.__recorded!.clear();
        window.__release!('containers');
      });
      await settle(page);

      await expect(recordedAfter(page, 30)).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});

describe('PL-7: a popover that an element opens on its connection', () => {
  for (const state of ['off', 'on'] as const) {
    it(`should be ${state === 'off' ? 'closed before' : 'open after'} the upgrade`, async () => {
      const page = await open('edge/', state);

      try {
        await expect(
          page.locator('x-pop').evaluate((element) => {
            const tip = element.shadowRoot!.querySelector('.tip')!;
            return {
              isOpen: tip.matches(':popover-open'),
              width: tip.getBoundingClientRect().width,
            };
          }),
        ).resolves.toEqual(
          state === 'off'
            ? { isOpen: false, width: 0 }
            : { isOpen: true, width: 10 },
        );
      } finally {
        await page.context().close();
      }
    });
  }
});
