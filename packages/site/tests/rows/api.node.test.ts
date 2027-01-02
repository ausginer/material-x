/**
 * The rows of the API reference's list: AL1 and AL2 of
 * `.plan/site-api-list-1/site-api-list-plan.md` (`repo:RD-242`). The page is
 * one of `SECTION_PAGES`, so the chrome's rows read its heading, its chrome's
 * links and that no navigation item is selected. `docs-smoke` reads the
 * sections that the list links, which the site's build doesn't hold.
 */
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { SEARCH_TIMEOUT } from '../support/search.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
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

async function open(width: number, javaScriptEnabled: boolean): Promise<Page> {
  const page = await openPage(browser, {
    javaScriptEnabled,
    viewport: { width, height: 800 },
  });
  await page.goto(`${server.url}api/`);
  await (javaScriptEnabled ? waitForChrome(page) : waitForFonts(page));

  return page;
}

describe('AL1: the list', () => {
  it('should link each package, with its name, its line and its address, with scripts disabled', async () => {
    const page = await open(1280, false);

    try {
      const links = await page
        .locator('main')
        .getByRole('link')
        .evaluateAll((anchors) =>
          anchors.map((anchor) => {
            const { host } = anchor.getRootNode() as ShadowRoot;

            return [
              host.querySelector('h2')!.textContent,
              host.querySelector('p')!.textContent,
              anchor.getAttribute('href'),
            ];
          }),
        );

      expect(links).toEqual([
        [
          '@ydinjs/material-x',
          'Material 3 Expressive as custom elements. Each component has its own page.',
          '/material-x/components/',
        ],
        [
          '@ydinjs/core',
          'Controllers and traits for custom elements.',
          '/api/core/',
        ],
        [
          '@ydinjs/box-quad',
          'Border-box quads of transformed elements.',
          '/api/box-quad/',
        ],
      ]);
    } finally {
      await page.context().close();
    }
  });

  for (const scripts of [true, false]) {
    for (const width of [320, 840, 1280]) {
      it(`should not scroll sideways at ${width}px, scripts ${scripts ? 'on' : 'off'}`, async () => {
        const page = await open(width, scripts);

        try {
          await expect(
            page.evaluate(() => document.documentElement.scrollWidth),
          ).resolves.toBe(width);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('AL2: the search', () => {
  it('should find the page by a package that it lists, with the label API', async () => {
    const page = await open(1280, true);

    try {
      await page.keyboard.press('Control+K');
      await page.keyboard.type('box-quad');

      const result = page.locator(
        'mx-search-view mx-list-link-item[href="/api/"]',
      );

      await expect
        .poll(() => result.locator('[slot="overline"]').allTextContents(), {
          timeout: SEARCH_TIMEOUT,
        })
        .toEqual(['API']);
      await expect(result.textContent()).resolves.toContain('API reference');
    } finally {
      await page.context().close();
    }
  }, 60_000);
});
