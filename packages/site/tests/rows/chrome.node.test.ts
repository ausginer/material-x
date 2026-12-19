import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DESTINATIONS, GET_STARTED } from '../../src/site.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  SECTION_PAGES,
  waitForChrome,
  waitForFonts,
} from '../support/site.ts';

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

type Link = Readonly<{ label: string; href: string | null }>;

/** Each element's text, without the icon's ligature, and its `href`. */
function readLinks(page: Page, selector: string): Promise<Link[]> {
  return page.locator(selector).evaluateAll((elements) =>
    elements.map((element) => {
      const label = [...element.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
        .join('')
        .trim();

      return { label, href: element.getAttribute('href') };
    }),
  );
}

const ITEMS = DESTINATIONS.map(({ label, path }) => ({
  label,
  href: `/material-x/${path}`,
}));

async function openWithoutScripts(path: string, width = 1280): Promise<Page> {
  const page = await openPage(browser, {
    javaScriptEnabled: false,
    viewport: { width, height: 800 },
  });
  await page.goto(`${server.url}${path}`);
  await waitForFonts(page);
  return page;
}

async function openWithScripts(path: string, width = 1280): Promise<Page> {
  const page = await openPage(browser, { viewport: { width, height: 800 } });
  await page.goto(`${server.url}${path}`);
  await waitForChrome(page);
  return page;
}

describe('G1: text before script', () => {
  for (const { path, title, heading = title } of [
    ...SECTION_PAGES,
    { path: '404.html', title: 'Page not found' },
  ]) {
    describe(`/${path}`, () => {
      let page: Page;

      beforeAll(async () => {
        page = await openWithoutScripts(path);
      });

      afterAll(async () => {
        await page.context().close();
      });

      it('should have its heading', async () => {
        await expect(
          page.locator('main h1').evaluate((h1) => h1.textContent.trim()),
        ).resolves.toBe(heading);
      });

      it("should have each rail item's label and href", async () => {
        await expect(
          readLinks(page, '.frame > mx-navigation-rail > mx-navigation-item'),
        ).resolves.toEqual(ITEMS);
      });

      it("should have each bar item's label and href", async () => {
        await expect(
          readLinks(page, 'body > mx-navigation-bar > mx-navigation-item'),
        ).resolves.toEqual(ITEMS);
      });

      it("should have the rail's FAB's label and href", async () => {
        await expect(readLinks(page, 'mx-link-fab')).resolves.toEqual([
          { label: GET_STARTED.label, href: '/material-x/get-started/' },
        ]);
      });

      it("should have the top bar's link buttons' labels and hrefs", async () => {
        const links = await readLinks(
          page,
          'body > mx-top-app-bar > mx-link-button',
        );

        expect(
          links.map(({ label }) => label.replace(/ [\d,]+$/u, '')),
        ).toEqual(['Storybook', 'API', 'GitHub']);
        expect(links.map(({ href }) => href)).toEqual([
          '/material-x/storybook/',
          '/material-x/api/',
          'https://github.com/ausginer/material-x',
        ]);
      });

      it("should have the footer's notices", async () => {
        await expect(
          page.locator('footer .notices').textContent(),
        ).resolves.toContain("ydinjs isn't affiliated with");
      });

      it("should have the footer's links as anchors with hrefs", async () => {
        const links = await page
          .locator('footer nav > *')
          .evaluateAll((elements) =>
            elements.map((element) => [
              element.localName,
              element.textContent,
              element.getAttribute('href'),
            ]),
          );

        expect(links).toEqual([
          ['a', 'GitHub', 'https://github.com/ausginer/material-x'],
          ['a', 'Issues', 'https://github.com/ausginer/material-x/issues'],
          ['a', 'Changelog', 'https://github.com/ausginer/material-x/releases'],
          ['a', 'Storybook', '/material-x/storybook/'],
          ['a', 'API', '/material-x/api/'],
        ]);
      });
    });
  }
});

type Navigation = Readonly<{
  rail: boolean;
  bar: boolean;
  /** The rail's width, when it is displayed. */
  railWidth: number | null;
  /** The width of the rail's FAB, when the rail is displayed. */
  fabWidth: number | null;
}>;

/**
 * The width of an element's box, or of the first element of its shadow root
 * after the root's style elements.
 */
function readDrawnWidth(element: Element): number {
  const drawn =
    getComputedStyle(element).display === 'contents'
      ? [...element.shadowRoot!.children].find(
          ({ localName }) => localName !== 'style',
        )!
      : element;

  return Math.round(drawn.getBoundingClientRect().width);
}

async function readNavigation(page: Page): Promise<Navigation> {
  const [rail, bar] = await Promise.all([
    page.locator('.frame > mx-navigation-rail').isVisible(),
    page.locator('body > mx-navigation-bar').isVisible(),
  ]);
  const [railWidth, fabWidth] = rail
    ? await Promise.all([
        page.locator('.frame > mx-navigation-rail').evaluate(readDrawnWidth),
        page
          .locator('.frame > mx-navigation-rail > mx-link-fab')
          .evaluate(readDrawnWidth),
      ])
    : [null, null];

  return { rail, bar, railWidth, fabWidth };
}

/**
 * The rail is collapsed and its FAB isn't extended on every page, at every
 * width that displays the rail (`repo:RD-141`).
 */
const COLLAPSED_RAIL: Navigation = {
  rail: true,
  bar: false,
  railWidth: 96,
  fabWidth: 56,
};
const BAR: Navigation = {
  rail: false,
  bar: true,
  railWidth: null,
  fabWidth: null,
};

describe('G3: navigation by window class', () => {
  for (const scripts of [true, false]) {
    for (const width of [599, 600, 839, 840, 1280]) {
      const expected = width < 600 ? BAR : COLLAPSED_RAIL;

      for (const path of ['', 'components/']) {
        const name = `/${path} at ${width}px, scripts ${scripts ? 'on' : 'off'}`;

        it(`should show ${expected.bar ? 'only the bar' : 'only the collapsed rail'} on ${name}`, async () => {
          const page = scripts
            ? await openWithScripts(path, width)
            : await openWithoutScripts(path, width);

          try {
            await expect(readNavigation(page)).resolves.toEqual(expected);

            // The other navigation isn't rendered, so it isn't in the
            // accessibility tree either.
            await expect(
              page
                .locator(
                  expected.bar
                    ? '.frame > mx-navigation-rail'
                    : 'body > mx-navigation-bar',
                )
                .evaluate((element) => getComputedStyle(element).display),
            ).resolves.toBe('none');
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }
});

describe('G4: selected destination', () => {
  for (const { path, section } of SECTION_PAGES) {
    const selected = DESTINATIONS.find(
      (destination) => destination.section === section,
    );
    const expected = selected ? `/material-x/${selected.path}` : null;

    it(`should select ${expected ?? 'no item'} in the HTML of /${path}`, async () => {
      const page = await openWithoutScripts(path);

      try {
        const selectedHrefs = await Promise.all(
          ['.frame > mx-navigation-rail', 'body > mx-navigation-bar'].map(
            (navigation) =>
              page
                .locator(`${navigation} > mx-navigation-item[selected]`)
                .evaluateAll((items) =>
                  items.map((item) => item.getAttribute('href')),
                ),
          ),
        );

        expect(selectedHrefs).toEqual(
          expected ? [[expected], [expected]] : [[], []],
        );
      } finally {
        await page.context().close();
      }
    });

    it(`should draw ${expected ?? 'no item'} selected on /${path} once defined`, async () => {
      const page = await openWithScripts(path);

      try {
        const current = await page
          .locator('.frame > mx-navigation-rail > mx-navigation-item')
          .evaluateAll((items) =>
            items
              .filter(
                (item) =>
                  item.shadowRoot
                    ?.querySelector('a')
                    ?.getAttribute('aria-current') === 'page',
              )
              .map((item) => item.getAttribute('href')),
          );
        // The selected item's label is bold (`components/navigation-bar`,
        // "Accessibility": "Use a filled icon with a bold label").
        const weights = await page
          .locator('.frame > mx-navigation-rail > mx-navigation-item')
          .evaluateAll((items) =>
            items.map((item) =>
              Number(
                getComputedStyle(item.shadowRoot!.querySelector('.label')!)
                  .fontWeight,
              ),
            ),
          );
        const regular = Math.min(...weights);

        expect(current).toEqual(expected ? [expected] : []);
        expect(weights.filter((weight) => weight > regular)).toHaveLength(
          expected ? 1 : 0,
        );
      } finally {
        await page.context().close();
      }
    });
  }

  it('should select no item on 404.html', async () => {
    const page = await openWithoutScripts('404.html');

    try {
      await expect(
        page.locator('mx-navigation-item[selected]').count(),
      ).resolves.toBe(0);
    } finally {
      await page.context().close();
    }
  });
});

/**
 * `<main>`, the chrome's containers, and each element that the page's HTML
 * puts in them (`repo:RD-139` property 4, as ruled on 2026-12-06).
 */
const CHROME_PARTS = [
  'main',
  'body > mx-top-app-bar',
  'body > mx-top-app-bar > .logo',
  'body > mx-top-app-bar > [slot="trail"]',
  '.frame > mx-navigation-rail',
  '.frame > mx-navigation-rail > *',
  'body > mx-navigation-bar',
  'body > mx-navigation-bar > *',
];

/** `[left, top, right, bottom]`, or null for an element with no box. */
type Edges = readonly [number, number, number, number] | null;

/**
 * Each chrome part's edges, keyed by its selector and index. A host that is
 * `display: contents` is measured by its shadow root's first element after the
 * root's style elements, which draws it.
 */
function readChromeBoxes(page: Page): Promise<Record<string, Edges>> {
  return page.evaluate((selectors) => {
    const boxes: Record<string, Edges> = {};

    for (const selector of selectors) {
      for (const [index, element] of document
        .querySelectorAll(selector)
        .entries()) {
        const { display } = getComputedStyle(element);
        const drawn =
          display === 'contents'
            ? [...element.shadowRoot!.children].find(
                ({ localName }) => localName !== 'style',
              )!
            : element;
        const { left, top, right, bottom } = drawn.getBoundingClientRect();

        boxes[`${selector} #${index}`] =
          display === 'none' ? null : [left, top, right, bottom];
      }
    }

    return boxes;
  }, CHROME_PARTS);
}

describe('G5: no shift on upgrade', () => {
  for (const [path, width] of [
    ['components/', 599],
    ['components/', 700],
    ['components/', 1280],
  ] as const) {
    it(`should keep each chrome part's box on /${path} at ${width}px`, async () => {
      const [before, after] = await Promise.all([
        openWithoutScripts(path, width),
        openWithScripts(path, width),
      ]);

      try {
        const [boxesBefore, boxesAfter] = await Promise.all([
          readChromeBoxes(before),
          readChromeBoxes(after),
        ]);
        // Each part displayed once defined, whose edges move by over 1px.
        const shifts = Object.entries(boxesAfter)
          .filter(
            ([part, edges]) =>
              edges &&
              !boxesBefore[part]?.every(
                (edge, index) => Math.abs(edge - edges[index]!) <= 1,
              ),
          )
          .map(([part, edges]) => ({
            part,
            before: boxesBefore[part],
            after: edges,
          }));

        expect(shifts).toEqual([]);
      } finally {
        await Promise.all([before.context().close(), after.context().close()]);
      }
    });
  }
});
