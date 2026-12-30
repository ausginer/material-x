/**
 * The rows of the site beside Storybook and the API reference: PB1, PB2 and PB7
 * of `.plan/site-publish-1/site-publish-plan.md` (`repo:RD-235`). PB1 is also
 * A-4 of `.plan/ydinjs-site-1/ydinjs-site-plan.md` (`repo:RD-276`). `docs-smoke`
 * reads the links between the site, Storybook and the API reference, because
 * the site's build holds the site alone.
 */
import { setTimeout } from 'node:timers/promises';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  listPages,
  openPage,
  readBuiltFile,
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

describe('PB1: an old Storybook address', () => {
  const OLD = '?path=/docs/x--docs&globals=theme:dark#y';

  /**
   * A page with a stand-in for Storybook, which the site's build doesn't hold.
   * The stand-in answers after `delay` ms.
   */
  async function openWithStorybook(
    delay = 0,
  ): Promise<Readonly<{ page: Page; requests: readonly string[] }>> {
    const page = await openPage(browser);
    const requests: string[] = [];

    await page.route('**/storybook/**', async (route) => {
      requests.push(route.request().url());
      await setTimeout(delay);
      await route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><title>Storybook</title>',
      });
    });

    return { page, requests };
  }

  /** Goes to `path` from the page's script, as a link of the page does. */
  async function follow(page: Page, path: string): Promise<void> {
    await page.evaluate((address) => {
      location.href = address;
    }, `${server.url}${path}`);
  }

  it('should open the same page of Storybook, with the query and the fragment', async () => {
    const { page } = await openWithStorybook();

    try {
      await page.goto(`${server.url}material-x/components/`);
      await follow(page, OLD);
      await page.waitForURL('**/storybook/**');

      expect(page.url()).toBe(`${server.url}storybook/${OLD}`);
    } finally {
      await page.context().close();
    }
  });

  it('should lead Back to the page before', async () => {
    const { page } = await openWithStorybook();

    try {
      await page.goto(`${server.url}material-x/components/`);
      await follow(page, OLD);
      await page.waitForURL('**/storybook/**');
      await page.goBack();

      expect(page.url()).toBe(`${server.url}material-x/components/`);
    } finally {
      await page.context().close();
    }
  });

  it('should draw nothing of the site while Storybook loads', async () => {
    // Long enough for a page that isn't redirected to draw its body.
    const { page } = await openWithStorybook(1000);

    try {
      // Playwright evaluates nothing in a page that waits for its next one, so
      // the page keeps what it drew in the tab's storage, for the next page.
      await page.addInitScript(() => {
        const read = () => {
          if (document.body as HTMLElement | null) {
            sessionStorage.setItem(`drawn ${location.pathname}`, 'true');
          }

          requestAnimationFrame(read);
        };

        requestAnimationFrame(read);
      });
      await page.goto(`${server.url}material-x/components/`);
      await follow(page, OLD);
      await page.waitForURL('**/storybook/**');
      await page.waitForFunction(() =>
        sessionStorage.getItem(`drawn ${location.pathname}`),
      );

      expect(
        (await page.evaluate(() => Object.keys(sessionStorage))).toSorted(),
      ).toEqual(['drawn /material-x/components/', 'drawn /storybook/']);
    } finally {
      await page.context().close();
    }
  });

  it.each(['', '?path=x', '?path=x#coverage'])(
    'should lead /%s, which is none, to Material X',
    async (path) => {
      const { page, requests } = await openWithStorybook();

      try {
        await page.goto(`${server.url}roadmap/`);
        await follow(page, path);
        await page.waitForURL('**/material-x/**');

        expect([page.url(), requests]).toEqual([
          `${server.url}material-x/${path}`,
          [],
        ]);
      } finally {
        await page.context().close();
      }
    },
  );

  it.each(['material-x/?path=/docs/x--docs', 'roadmap/?path=/docs/x--docs'])(
    'should keep /%s',
    async (path) => {
      const { page, requests } = await openWithStorybook();

      try {
        await page.goto(`${server.url}${path}`);
        await waitForFonts(page);

        expect([page.url(), requests]).toEqual([`${server.url}${path}`, []]);
        await expect(page.locator('body').isVisible()).resolves.toBe(true);
      } finally {
        await page.context().close();
      }
    },
  );
});

describe('PB2: the sitemap', () => {
  it('should list the address of each page of the build but 404.html', async () => {
    const [sitemap, pages] = await Promise.all([
      readBuiltFile('sitemap.xml'),
      listPages(),
    ]);
    const addresses = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/gu)].map(
      ([, address]) => address!,
    );

    expect(addresses.toSorted()).toEqual(
      pages
        .filter((page) => page !== '404.html')
        .map(
          (page) =>
            `https://ydinjs.ausginer.com/${page.replace(/index\.html$/u, '')}`,
        )
        .toSorted(),
    );
  });
});

describe('PB7: two drawings', () => {
  // The chart has its narrowest columns at 1200px.
  it.each([320, 840, 1200, 1280, 1920])(
    'should break no label of the size chart inside a word, and put none over another, at %ipx',
    async (width) => {
      const page = await openPage(browser, {
        viewport: { width, height: 900 },
      });

      try {
        await page.goto(`${server.url}material-x/`);
        await waitForFonts(page);

        const { broken, overlapping } = await page
          .locator('.size-chart code')
          .evaluateAll((labels) => {
            const range = document.createRange();
            // An element's box is its column's, so the text is measured.
            const boxes = labels.map((label) => {
              range.selectNodeContents(label);
              return range.getBoundingClientRect();
            });

            return {
              broken: labels
                .filter((label) => {
                  const text = label.firstChild as Text;
                  const tops = Array.from(text.data, (_, index) => {
                    range.setStart(text, index);
                    range.setEnd(text, index + 1);
                    return range.getBoundingClientRect().top;
                  });

                  return tops.some(
                    (top, index) =>
                      index > 0 &&
                      top > tops[index - 1]! &&
                      text.data[index - 1] !== '-',
                  );
                })
                .map((label) => label.textContent),
              overlapping: labels
                .filter((_, index) => {
                  const box = boxes[index]!;
                  const next = boxes[index + 1];

                  return next && next.top < box.bottom && next.left < box.right;
                })
                .map((label) => label.textContent),
            };
          });

        expect({ broken, overlapping }).toEqual({
          broken: [],
          overlapping: [],
        });
      } finally {
        await page.context().close();
      }
    },
  );

  it.each([320, 840, 1280, 1920])(
    'should give every issue link of the roadmap one height at %ipx',
    async (width) => {
      const page = await openPage(browser, {
        viewport: { width, height: 900 },
      });

      try {
        await page.goto(`${server.url}roadmap/`);
        await waitForFonts(page);

        const heights = await page
          .locator('.card-issue')
          .evaluateAll((links) =>
            links.map((link) => link.getBoundingClientRect().height),
          );

        expect(heights.length).toBeGreaterThan(1);
        expect(new Set(heights).size).toBe(1);
      } finally {
        await page.context().close();
      }
    },
  );
});
