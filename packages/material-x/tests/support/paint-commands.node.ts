/**
 * The first contentful paint of a page of its own, which only Playwright
 * opens. Node side; `tests/support/browser-commands.ts` declares it for the
 * browser.
 */
import { defineBrowserCommand } from '@vitest/browser';
import type { BrowserCommand } from 'vitest/node';

type Route = Readonly<{
  fulfill(
    response: Readonly<{ contentType: string; body: string }>,
  ): Promise<void>;
}>;

type Page = Readonly<{
  url(): string;
  context(): Readonly<{ newPage(): Promise<Page> }>;
  route(url: string, handler: (route: Route) => unknown): Promise<void>;
  goto(
    url: string,
    options: Readonly<{ waitUntil: 'commit' }>,
  ): Promise<unknown>;
  waitForFunction(
    test: () => boolean,
    argument: undefined,
    options: Readonly<{ timeout: number; polling: number }>,
  ): Promise<unknown>;
  waitForTimeout(ms: number): Promise<void>;
  evaluate<T>(read: () => T): Promise<T>;
  close(): Promise<void>;
}>;

type Context = Readonly<{
  provider: Readonly<{ name: string }>;
  page: Page;
}>;

/** Where the page is served, on the tests' own origin. */
const PATH = '/__first-paint__/';

/**
 * The time a page waits for its first contentful paint after its content is
 * in the document.
 */
const WAIT = 1500;

export const paintBrowserCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  readFirstContentfulPaint: defineBrowserCommand<[string]>(
    async (context, html): Promise<number | null> => {
      const { provider, page } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error('readFirstContentfulPaint needs Playwright');
      }

      const url = new URL(PATH, page.url()).href;
      const opened = await page.context().newPage();

      try {
        await opened.route(url, async (route) => {
          await route.fulfill({
            contentType: 'text/html; charset=utf-8',
            body: html,
          });
        });
        // The image is never answered, so the page never finishes loading.
        await opened.route(`${url}never.png`, () => {});
        // A page's `hold.js` is answered once the page has requested `resume`,
        // so a parser-blocking script holds the parse until then.
        const resumed = Promise.withResolvers<null>();
        await opened.route(`${url}resume`, async (route) => {
          resumed.resolve(null);
          await route.fulfill({ contentType: 'text/plain', body: '' });
        });
        await opened.route(`${url}hold.js`, async (route) => {
          await resumed.promise;
          await route.fulfill({ contentType: 'text/javascript', body: '' });
        });
        await opened.goto(url, { waitUntil: 'commit' });
        await opened.waitForFunction(
          () => performance.getEntriesByName('content').length > 0,
          undefined,
          // A page whose frame is held runs no animation frame, so the test polls
          // by time.
          { timeout: 10_000, polling: 100 },
        );
        await opened.waitForTimeout(WAIT);

        return await opened.evaluate(() => {
          const [paint] = performance.getEntriesByName(
            'first-contentful-paint',
          );
          const [content] = performance.getEntriesByName('content');

          return paint ? paint.startTime - content!.startTime : null;
        });
      } finally {
        await opened.close();
      }
    },
  ),
};
