/**
 * The code card's rows, CC1 to CC5 (`repo:RD-173` property 4,
 * `.plan/site-home-1/site-home-plan.md`), on Home and Get started.
 */
import { access, readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseFragment, serializeOuter } from 'parse5';
import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { HERO_SNIPPETS, snippetText } from '../../src/code/snippets.ts';
import { readDeclaredElements } from '../../src/components/status.ts';
import {
  ASTRO_DIST,
  byClass,
  byTag,
  CONTENT_PAGES,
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
    ['', ['HTML']],
    ['get-started/', ['From the repository', 'React']],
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
    const page = await open('');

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
    const page = await open('');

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

describe('CC2: copy', () => {
  it('should copy the shown snippet as written, and after a tab change the one then shown, and say so', async () => {
    const page = await open('');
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
    const page = await open('get-started/');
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

describe('the well', () => {
  it('should give a pressed switch button its other value', async () => {
    const page = await open('get-started/');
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
