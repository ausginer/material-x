/**
 * The code card's rows, CC1 to CC5 (`repo:RD-173` property 4,
 * `.plan/site-home-1/site-home-plan.md`) and #1131's (`repo:RD-250`), on Home and
 * Get started.
 */
import { access, readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseFragment, serializeOuter } from 'parse5';
import type { Browser, Locator, Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { HERO_SNIPPETS, snippetText } from '../../src/code/snippets.ts';
import { readDeclaredElements } from '../../src/components/status.ts';
import {
  ASTRO_DIST,
  byClass,
  byTag,
  CONTENT_PAGES,
  plainText,
  readPage,
} from '../support/home.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  CLIPBOARD_PERMISSIONS,
  DIST,
  launchBrowser,
  openPage,
  waitForFonts,
} from '../support/site.ts';
import { type Element, textOf } from '../support/spec.ts';

const MATERIAL_X = resolve(import.meta.dirname, '../../../material-x');

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

async function open(
  path: string,
  { width = 1280, javaScriptEnabled = true } = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
    permissions: CLIPBOARD_PERMISSIONS,
  });
  await page.goto(`${server.url}${path}`);

  if (javaScriptEnabled) {
    await page.waitForFunction(() =>
      ['mx-tabs', 'mx-tab', 'mx-tab-panel', 'mx-icon-button'].every((name) =>
        customElements.get(name),
      ),
    );
  }

  await waitForFonts(page);
  return page;
}

type CardState = Readonly<{
  /** The labels of the tabs with the `selected` attribute. */
  selected: readonly string[];
  /** The indexes of the panels that are displayed. */
  shown: readonly number[];
}>;

/** The state of each card that has tabs. */
function readCards(page: Page): Promise<CardState[]> {
  return page.locator('.code-card:has(mx-tabs)').evaluateAll((cards) =>
    cards.map((card) => ({
      selected: [...card.querySelectorAll('mx-tab[selected]')].map((tab) =>
        tab.textContent.trim(),
      ),
      shown: [...card.querySelectorAll('mx-tab-panel')].flatMap(
        (panel, index) =>
          getComputedStyle(panel).display === 'none' ? [] : [index],
      ),
    })),
  );
}

describe('CC1: tabs', () => {
  for (const [path, labels] of [
    ['material-x/', ['HTML']],
    ['material-x/get-started/', ['From the repository', 'React']],
  ] as const) {
    it(`should have the first tab selected and only its panel displayed on /${path} with scripts disabled`, async () => {
      const page = await open(path, { javaScriptEnabled: false });

      try {
        await expect(readCards(page)).resolves.toEqual(
          labels.map((label) => ({ selected: [label], shown: [0] })),
        );
      } finally {
        await page.context().close();
      }
    });
  }

  it('should select a clicked tab, deselect the other and show its panel only', async () => {
    const page = await open('material-x/');

    try {
      await page.locator('.code-card mx-tab').nth(2).click();

      await expect(readCards(page)).resolves.toEqual([
        { selected: ['Vue'], shown: [2] },
      ]);
    } finally {
      await page.context().close();
    }
  });

  it('should select a tab activated by the keyboard', async () => {
    const page = await open('material-x/');

    try {
      await page.locator('.code-card mx-tab').first().click();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');

      await expect(readCards(page)).resolves.toEqual([
        { selected: ['React'], shown: [1] },
      ]);
    } finally {
      await page.context().close();
    }
  });
});

describe('#1353: the line under the tabs', () => {
  for (const path of CONTENT_PAGES) {
    it(`should draw no line under the tabs of each card on /${path}`, async () => {
      const page = await open(path);

      try {
        const sets = await page.locator('.code-card mx-tabs').all();

        expect(sets).not.toEqual([]);

        for (const tabs of sets) {
          // oxlint-disable-next-line no-await-in-loop -- one page
          const clip = await tabs.evaluate((element) => {
            element.scrollIntoView({ block: 'center', behavior: 'instant' });
            const { left, right, top, bottom } = element
              .shadowRoot!.querySelector('[part="bar"]')!
              .getBoundingClientRect();
            const [x, y] = [Math.round(left), Math.round(top)];

            return {
              x,
              y,
              width: Math.round(right) - x,
              height: Math.round(bottom) - y,
            };
          });
          const { data, width, height } = PNG.sync.read(
            // oxlint-disable-next-line no-await-in-loop -- one page
            await page.screenshot({ clip }),
          );
          const colorAt = (x: number, y: number) =>
            data.readUInt32BE((y * width + x) * 4);

          // The bar is transparent, so its end has the card's color. Its start is
          // above the card's round corner.
          expect(
            new Set(
              Array.from({ length: width }, (_, x) => colorAt(x, height - 1)),
            ),
          ).toEqual(new Set([colorAt(width - 1, 0)]));
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('CC2: copy', () => {
  it('should copy the shown snippet as written, and after a tab change the one then shown, and say so', async () => {
    const page = await open('material-x/');
    const card = page.locator('.code-card');
    const copy = page.getByRole('button', { name: 'Copy code', exact: true });
    const readClipboard = () =>
      page.evaluate(() => navigator.clipboard.readText());

    try {
      await copy.click();
      await expect
        .poll(() => card.getByRole('status').textContent())
        .toBe('Copied HTML');
      await expect(readClipboard()).resolves.toBe(
        snippetText(HERO_SNIPPETS[0]!),
      );

      await card.locator('mx-tab').nth(1).click();
      await copy.click();
      await expect
        .poll(() => card.getByRole('status').textContent())
        .toBe('Copied React');
      await expect(readClipboard()).resolves.toBe(
        snippetText(HERO_SNIPPETS[1]!),
      );
    } finally {
      await page.context().close();
    }
  });

  it('should copy the snippet of a card without tabs', async () => {
    const page = await open('material-x/get-started/');
    const card = page.locator('.code-card:not(:has(mx-tabs))').first();

    try {
      const shown = await card.locator('pre').textContent();

      await card.getByRole('button', { name: 'Copy code' }).click();
      await expect
        .poll(() => card.getByRole('status').textContent())
        .toBe('Copied the code');
      await expect(
        page.evaluate(() => navigator.clipboard.readText()),
      ).resolves.toBe(shown);
    } finally {
      await page.context().close();
    }
  });
});

/** The HTML of each material-x element at the top of `nodes`. */
function elementsHTML(nodes: Element['childNodes']): string[] {
  return nodes.flatMap((node) =>
    node.nodeName.startsWith('mx-') ? [serializeOuter(node as Element)] : [],
  );
}

describe('CC3: what renders', () => {
  for (const path of CONTENT_PAGES) {
    it(`should render the markup of the card's HTML snippet on /${path}`, async () => {
      const cards = byClass(await readPage(path, ASTRO_DIST), 'code-card');
      const wells = cards.filter(
        (card) => byClass(card, 'code-well').length > 0,
      );

      expect(wells).toHaveLength(1);

      const [card] = wells;
      const html = textOf(byTag(card!, 'code')[0]!);
      const rendered = elementsHTML(byClass(card!, 'code-well')[0]!.childNodes);

      expect(rendered).not.toEqual([]);
      expect(rendered).toEqual(elementsHTML(parseFragment(html).childNodes));
    });
  }
});

describe("CC4: the code is the library's", () => {
  let code: string;

  /** Each match of `pattern`'s first group in the code, once. */
  const find = (pattern: RegExp) => [
    ...new Set([...code.matchAll(pattern)].map(([, name]) => name!)),
  ];

  beforeAll(async () => {
    const pages = await Promise.all(
      CONTENT_PAGES.map((path) => readPage(path, ASTRO_DIST)),
    );

    code = pages
      .flatMap((page) => byClass(page, 'code-card'))
      .flatMap((card) => byTag(card, 'code'))
      .map(textOf)
      .join('\n');
  });

  it("should import only what material-x's exports resolve to a built file", async () => {
    const { exports } = JSON.parse(
      await readFile(resolve(MATERIAL_X, 'package.json'), 'utf8'),
    ) as Readonly<{
      exports: Readonly<
        Record<string, string | Readonly<{ types?: string; default?: string }>>
      >;
    }>;
    const missing: string[] = [];
    const specifiers = find(/['"]@ydinjs\/material-x\/([^'"]+)['"]/gu);

    expect(specifiers).not.toEqual([]);
    await Promise.all(
      specifiers.map(async (specifier) => {
        const entry = exports[`./${specifier}`];
        // `react.js` has types alone, which an `import type` names.
        const target =
          typeof entry === 'string' ? entry : (entry?.default ?? entry?.types);

        if (!target) {
          missing.push(specifier);
          return;
        }

        await access(resolve(MATERIAL_X, target)).catch(() => {
          missing.push(specifier);
        });
      }),
    );

    expect(missing).toEqual([]);
  });

  it("should use only tags that material-x's custom elements manifest declares", async () => {
    const declared = await readDeclaredElements(
      resolve(MATERIAL_X, 'custom-elements.json'),
    );
    const tags = find(/<\/?(mx-[\w-]+)/gu);

    expect(tags).not.toEqual([]);
    expect(tags.filter((tag) => !declared.has(tag))).toEqual([]);
  });

  it("should set only custom properties that material-x's built CSS reads", async () => {
    const files = (await readdir(MATERIAL_X, { recursive: true })).filter(
      (file) =>
        file.endsWith('.css.js') &&
        !/(?:^|\/)(?:node_modules|src)\//u.test(file),
    );
    const css = (
      await Promise.all(
        files.map((file) => readFile(resolve(MATERIAL_X, file), 'utf8')),
      )
    ).join('\n');
    const read = new Set(
      [...css.matchAll(/var\(\s*(--md-[\w-]+)/gu)].map(([, name]) => name),
    );
    const properties = find(/(--md-[\w-]+)/gu);

    expect(properties).not.toEqual([]);
    expect(properties.filter((name) => !read.has(name))).toEqual([]);
  });
});

describe('CC5: long lines', () => {
  for (const path of CONTENT_PAGES) {
    it(`should wrap the longest line of each card's snippets inside the card on /${path} at 320px`, async () => {
      const page = await open(path, { width: 320 });

      /** Reads the snippet that `card` shows. */
      const readShown = (card: Locator) =>
        card.evaluate((element) => {
          const snippets = [...element.querySelectorAll('pre')];
          const shown = snippets.filter((pre) => pre.checkVisibility());
          const box = element.getBoundingClientRect();

          return {
            shown: shown.map((pre) => snippets.indexOf(pre)),
            inWindow: box.left >= 0 && box.right <= innerWidth,
            inCard: shown.every((pre) => {
              const range = document.createRange();
              range.selectNodeContents(pre);

              return (
                pre.scrollWidth <= pre.clientWidth &&
                [...range.getClientRects()].every(
                  ({ right }) => right <= box.right,
                )
              );
            }),
          };
        });

      try {
        const cards = await page.locator('.code-card').all();

        expect(cards).not.toEqual([]);

        for (const card of cards) {
          // oxlint-disable-next-line no-await-in-loop -- one page
          const tabs = await card.locator('mx-tab').all();

          // A card without tabs shows its one snippet. A script selects the
          // tab, because the window's fixed navigation bar can cover it where
          // it is, and Playwright doesn't scroll to an element in the window.
          for (const [index, tab] of (tabs.length ? tabs : [null]).entries()) {
            // oxlint-disable-next-line no-await-in-loop -- a press at a time
            await tab?.evaluate((element: HTMLElement) => {
              element.click();
            });
            // oxlint-disable-next-line no-await-in-loop -- the tab just pressed
            await expect(readShown(card)).resolves.toEqual({
              shown: [index],
              inWindow: true,
              inCard: true,
            });
          }
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

type Preview = Readonly<{
  /** The space from the preview's start edge to the label's text. */
  labelStart: number;
  /** The space from the label's text to the example's first line. */
  labelGap: number;
  /** The distance from each line's middle to the preview's, in order. */
  offsets: readonly number[];
  isInside: boolean;
}>;

describe('#1131: the preview', () => {
  /** Reads the boxes of the label's text and of the example's elements. */
  const readPreview = (page: Page): Promise<Preview> =>
    page.locator('.code-preview').evaluate((preview) => {
      const area = preview.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(preview.querySelector('span')!);
      const label = range.getBoundingClientRect();
      // The elements have no box of their own.
      const boxes = [...preview.querySelectorAll('.code-well > *')].map(
        (element) =>
          element
            .shadowRoot!.querySelector('[part="impl"]')!
            .getBoundingClientRect(),
      );
      const lines = Map.groupBy(boxes, ({ top }) => Math.round(top));

      return {
        labelStart: label.left - area.left,
        labelGap: Math.min(...boxes.map(({ top }) => top)) - label.bottom,
        offsets: [...lines.values()].map(
          (line) =>
            (Math.min(...line.map(({ left }) => left)) +
              Math.max(...line.map(({ right }) => right)) -
              area.left -
              area.right) /
            2,
        ),
        isInside: [label, ...boxes].every(
          ({ left, right, top, bottom }) =>
            left >= area.left &&
            right <= area.right &&
            top >= area.top &&
            bottom <= area.bottom,
        ),
      };
    });

  /** Expects `lines` lines in the middle, under a label at the start. */
  const expectPreview = (preview: Preview, lines: number) => {
    expect(preview.offsets).toHaveLength(lines);

    for (const offset of preview.offsets) {
      expect(Math.abs(offset)).toBeLessThanOrEqual(1);
    }

    expect(preview.labelStart).toBeCloseTo(24, 0);
    expect(preview.labelGap).toBeGreaterThan(0);
    expect(preview.isInside).toBe(true);
  };

  for (const path of CONTENT_PAGES) {
    it(`should have the label Preview and no other text beside the example on /${path}`, async () => {
      const previews = byClass(
        await readPage(path, ASTRO_DIST),
        'code-preview',
      );

      expect(previews).toHaveLength(1);

      const [preview] = previews;

      // The markup has no space between the label and the example.
      expect(plainText(preview!)).toBe(
        `Preview${plainText(byClass(preview!, 'code-well')[0]!)}`,
      );
    });

    for (const width of [320, 840, 1280]) {
      it(`should have each line of the example in the middle, under the label, on /${path} at ${width}px`, async () => {
        const page = await open(path, { width });

        try {
          // Get started's three buttons need two lines in the narrow card.
          expectPreview(
            await readPreview(page),
            path === 'material-x/get-started/' && width === 320 ? 2 : 1,
          );
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it("should keep the label above the example with the label's text at 200% at 320px", async () => {
    const page = await open('material-x/get-started/', { width: 320 });

    try {
      await page.locator('.code-preview > span').evaluate((label) => {
        const { fontSize, lineHeight } = getComputedStyle(label);
        label.style.fontSize = `calc(2 * ${fontSize})`;
        label.style.lineHeight = `calc(2 * ${lineHeight})`;
      });

      expectPreview(await readPreview(page), 2);
    } finally {
      await page.context().close();
    }
  });

  it("should draw the playground's grid, inside the card's corners", async () => {
    const readGrid = async (path: string, selector: string) => {
      const page = await open(path);

      try {
        return await page.locator(selector).evaluate((element) => {
          const { backgroundImage, backgroundSize } = getComputedStyle(element);

          return { backgroundImage, backgroundSize };
        });
      } finally {
        await page.context().close();
      }
    };
    const grid = await readGrid(
      'material-x/components/buttons/',
      '.playground-instance',
    );

    expect(grid.backgroundImage).toContain('radial-gradient');

    for (const path of CONTENT_PAGES) {
      // oxlint-disable-next-line no-await-in-loop -- a page at a time
      await expect(readGrid(path, '.code-preview')).resolves.toEqual(grid);
    }

    const page = await open('material-x/');

    try {
      await expect(
        page.locator('.code-card').evaluate((card) => {
          const readCorners = (element: HTMLElement | SVGElement) => {
            const { borderEndStartRadius, borderEndEndRadius } =
              getComputedStyle(element);

            return [borderEndStartRadius, borderEndEndRadius];
          };

          return {
            card: readCorners(card),
            preview: readCorners(
              card.querySelector<HTMLElement>('.code-preview')!,
            ),
          };
        }),
      ).resolves.toEqual({
        card: ['28px', '28px'],
        preview: ['28px', '28px'],
      });
    } finally {
      await page.context().close();
    }
  });
});

describe('the well', () => {
  it('should give a pressed switch button its other value', async () => {
    const page = await open('material-x/get-started/');
    const control = page.locator('.code-well mx-switch-button');
    const isChecked = () =>
      control.evaluate((element) => element.hasAttribute('checked'));

    try {
      await expect(isChecked()).resolves.toBe(true);
      await control.click();
      await expect(isChecked()).resolves.toBe(false);
      await control.click();
      await expect(isChecked()).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });
});
