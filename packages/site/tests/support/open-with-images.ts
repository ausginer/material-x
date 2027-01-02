import type { Browser, Page } from 'playwright';
import { png } from './png.ts';
import type { SiteServer } from './serve.ts';
import { CLIPBOARD_PERMISSIONS, openPage, waitForFonts } from './site.ts';
import { attribute, findAll, PAGES, readSpecPage } from './spec.ts';

export type OpenOptions = Readonly<{
  javaScriptEnabled?: boolean;
  colorScheme?: 'light' | 'dark';
  reducedMotion?: 'reduce';
  /** What happens to each of the page's scripts. */
  scripts?: 'held' | 'failed';
}>;

/**
 * The page at `path` under `material-x/`, in a window of `width` by `height`.
 * Each image of a spec page gets a file of its size, because WebKit collapses an
 * image whose request fails, and the page is then shorter.
 */
export async function openWithImages(
  browser: Browser,
  server: SiteServer,
  path: string,
  width: number,
  height: number,
  {
    javaScriptEnabled = true,
    colorScheme,
    reducedMotion,
    scripts,
  }: OpenOptions = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height },
    javaScriptEnabled,
    permissions: CLIPBOARD_PERMISSIONS,
    ...(colorScheme && { colorScheme }),
    ...(reducedMotion && { reducedMotion }),
  });
  const [route, fragment] = path.split('#');
  const copied = PAGES.find(({ address }) => `spec/${address}` === route);
  const files = new Map(
    copied
      ? findAll(
          await readSpecPage(copied.address),
          ({ tagName }) => tagName === 'img',
        ).map((image) => [
          attribute(image, 'src')!,
          [
            Number(attribute(image, 'width')),
            Number(attribute(image, 'height') ?? 600),
          ] as const,
        ])
      : [],
  );
  await page.context().route(
    ({ href }) => files.has(href),
    (request) =>
      request.fulfill({
        contentType: 'image/png',
        body: png(...files.get(request.request().url())!),
      }),
  );

  if (scripts) {
    await page.context().route('**/*.js', (request) =>
      // A held request is never answered.
      scripts === 'failed' ? request.abort() : undefined,
    );
  }

  await page.goto(
    `${server.url}material-x/${route}/${fragment ? `#${fragment}` : ''}`,
    { waitUntil: scripts === 'held' ? 'commit' : 'load' },
  );

  if (scripts) {
    await page.locator('footer').waitFor({ state: 'attached' });
  } else {
    if (javaScriptEnabled) {
      await page.waitForFunction(() => customElements.get('mx-link-card'));
    }

    await waitForFonts(page);
  }

  return page;
}

/** Scrolls the page to `top`, and waits until the observers have seen it. */
export async function scrollPage(page: Page, top: number): Promise<void> {
  await page.evaluate(async (y) => {
    scrollTo(0, y);
    await new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve);
      });
    });
  }, top);
}

/**
 * Waits until the page has stayed in its place for ten frames, so that no
 * movement to a place on it goes on (`repo:RD-294`).
 */
export async function settlePage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    let still = 0;
    let place = scrollY;

    while (still < 10) {
      // oxlint-disable-next-line no-await-in-loop -- one frame at a time
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
      still = scrollY === place ? still + 1 : 0;
      place = scrollY;
    }
  });
}
