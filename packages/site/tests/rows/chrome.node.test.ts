import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DESTINATIONS, GET_STARTED } from '../../src/site.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  STUB_PAGES,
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
  for (const { path, title } of [
    ...STUB_PAGES,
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

      it('should have its title', async () => {
        await expect(page.locator('main h1').textContent()).resolves.toBe(
          title,
        );
      });

      it("should have each rail item's label and href", async () => {
        await expect(
          readLinks(page, 'mx-navigation-rail > mx-navigation-item'),
        ).resolves.toEqual(ITEMS);
      });

      it("should have each bar item's label and href", async () => {
        await expect(
          readLinks(page, 'mx-navigation-bar > mx-navigation-item'),
        ).resolves.toEqual(ITEMS);
      });

      it("should have the rail's FAB's label and href", async () => {
        await expect(readLinks(page, 'mx-link-fab')).resolves.toEqual([
          { label: GET_STARTED.label, href: '/material-x/get-started/' },
        ]);
      });

      it("should have the top bar's link buttons' labels and hrefs", async () => {
        const links = await readLinks(page, 'mx-top-app-bar > mx-link-button');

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
}>;

async function readNavigation(page: Page): Promise<Navigation> {
  const [rail, bar] = await Promise.all([
    page.locator('mx-navigation-rail').isVisible(),
    page.locator('mx-navigation-bar').isVisible(),
  ]);
  const box = rail
    ? await page.locator('mx-navigation-rail').boundingBox()
    : null;

  return { rail, bar, railWidth: box && Math.round(box.width) };
}

const WINDOW_CLASSES = [
  { width: 599, home: 'bar', components: 'bar' },
  { width: 600, home: 96, components: 96 },
  { width: 839, home: 96, components: 96 },
  { width: 840, home: 96, components: 220 },
] as const;

describe('G3: navigation by window class', () => {
  for (const scripts of [true, false]) {
    for (const { width, ...pages } of WINDOW_CLASSES) {
      for (const [path, expected] of [
        ['', pages.home],
        ['components/', pages.components],
      ] as const) {
        const name = `/${path} at ${width}px, scripts ${scripts ? 'on' : 'off'}`;

        it(`should show ${expected === 'bar' ? 'only the bar' : `only the ${expected}px rail`} on ${name}`, async () => {
          const page = scripts
            ? await openWithScripts(path, width)
            : await openWithoutScripts(path, width);

          try {
            await expect(readNavigation(page)).resolves.toEqual(
              expected === 'bar'
                ? { rail: false, bar: true, railWidth: null }
                : { rail: true, bar: false, railWidth: expected },
            );

            // The other navigation isn't rendered, so it isn't in the
            // accessibility tree either.
            await expect(
              page
                .locator(
                  expected === 'bar'
                    ? 'mx-navigation-rail'
                    : 'mx-navigation-bar',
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
  for (const { path, section } of STUB_PAGES) {
    const selected = DESTINATIONS.find(
      (destination) => destination.section === section,
    );
    const expected = selected ? `/material-x/${selected.path}` : null;

    it(`should select ${expected ?? 'no item'} in the HTML of /${path}`, async () => {
      const page = await openWithoutScripts(path);

      try {
        const selectedHrefs = await Promise.all(
          ['mx-navigation-rail', 'mx-navigation-bar'].map((navigation) =>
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
          .locator('mx-navigation-rail > mx-navigation-item')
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
          .locator('mx-navigation-rail > mx-navigation-item')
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

describe('G5: no shift on upgrade', () => {
  for (const width of [599, 1280]) {
    for (const path of ['', 'components/']) {
      it(`should keep main's box on /${path} at ${width}px`, async () => {
        const [before, after] = await Promise.all([
          openWithoutScripts(path, width),
          openWithScripts(path, width),
        ]);

        try {
          const [boxBefore, boxAfter] = await Promise.all(
            [before, after].map((page) => page.locator('main').boundingBox()),
          );

          expect(boxAfter).toEqual(boxBefore);
        } finally {
          await Promise.all([
            before.context().close(),
            after.context().close(),
          ]);
        }
      });
    }
  }
});
