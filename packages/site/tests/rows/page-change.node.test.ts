/*
 * Going from one page of the site to another, PC1 to PC3 (#855,
 * `repo:RD-193`). PC1: an engine that supports `<link rel="expect">` draws
 * nothing of the new page until its whole `<main>` has been parsed. PC2: the
 * whole page cross-fades for at most 250ms, and not under reduced motion. PC3:
 * each page has the cross-fade's rule in its own HTML (#1339).
 */
import type { Browser, BrowserContext, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  listPages,
  readBuiltFile,
} from '../support/site.ts';

let browser: Browser;

beforeAll(async () => {
  browser = await launchBrowser();
});

afterAll(async () => {
  await browser.close();
});

/** Goes to `url`, and returns the time of its first contentful paint. */
async function readFirstPaint(page: Page, url: string): Promise<number> {
  await page.goto(url);
  await page.waitForFunction(
    () => performance.getEntriesByName('first-contentful-paint').length,
  );
  return await page.evaluate(
    () => performance.getEntriesByName('first-contentful-paint')[0]!.startTime,
  );
}

/**
 * How long the server holds the rest of a page from just before `</main>`, in
 * ms. Everything before `</main>` has arrived during the pause, so a block
 * that ends anywhere before it lets a frame be drawn in the pause.
 */
const PAUSE = 700;

// Firefox doesn't support `<link rel="expect">`, and draws a page in parts.
describe.skipIf(ENGINE === 'firefox')('PC1: the first frame', () => {
  let server: SiteServer;

  beforeAll(async () => {
    server = await serveSite(DIST, undefined, {
      splitPage: (html) => {
        const end = html.indexOf('</main>');

        return end === -1 ? [] : [end];
      },
      pause: PAUSE,
    });
  });

  afterAll(async () => {
    await server.close();
  });

  it('should draw a page whose HTML pauses just before </main> only after the pause', async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });

    try {
      const page = await context.newPage();
      const paints: number[] = [];

      // The first page is a load, and the others are steps from a page.
      for (const path of [
        'material-x/spec/',
        'roadmap/',
        'material-x/components/',
      ]) {
        // oxlint-disable-next-line no-await-in-loop -- one page after another
        paints.push(await readFirstPaint(page, `${server.url}${path}`));
      }

      expect(paints.filter((paint) => paint < PAUSE)).toEqual([]);
    } finally {
      await context.close();
    }
    // Three pages one after another, which took up to 22 s in WebKit on a busy
    // machine. A page that never comes ends the row first, because Playwright
    // waits 30 s for it (#1375).
  }, 120_000);
});

/** An animation of the document on a pseudo-element of a view transition. */
type TransitionAnimation = Readonly<{
  /** Whether the animation's target is the root. */
  isOnRoot: boolean;
  pseudoElement: string;
  /** The animation's end, in ms. */
  end: number;
}>;

type Reveal = Readonly<{
  /** Whether the engine has the `pagereveal` event. */
  hasEvent: boolean;
  /** Whether the event has a view transition. */
  hasTransition: boolean;
  animations: readonly TransitionAnimation[];
}>;

declare global {
  interface Window {
    /** What the page read at its `pagereveal` event, or at its load without one. */
    reveal?: Promise<Reveal>;
  }
}

/**
 * A context whose pages read their `pagereveal` event and, once its view
 * transition is ready, the document's animations on a view transition's
 * pseudo-elements.
 */
async function openContext(
  reducedMotion: 'reduce' | 'no-preference',
  isRefusingScripts = false,
): Promise<BrowserContext> {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion,
  });

  if (isRefusingScripts) {
    await context.route('**/*.js', (route) => route.abort('failed'));
  }

  await context.addInitScript(() => {
    const readAnimations = () =>
      document.getAnimations().flatMap(({ effect }) =>
        effect instanceof KeyframeEffect &&
        effect.pseudoElement?.startsWith('::view-transition')
          ? [
              {
                isOnRoot: effect.target === document.documentElement,
                pseudoElement: effect.pseudoElement,
                end: Number(effect.getComputedTiming().endTime),
              },
            ]
          : [],
      );

    window.reveal = new Promise((resolve) => {
      if (!('onpagereveal' in window)) {
        addEventListener(
          'load',
          () => {
            resolve({
              hasEvent: false,
              hasTransition: false,
              animations: readAnimations(),
            });
          },
          { once: true },
        );
        return;
      }

      addEventListener(
        'pagereveal',
        (event) => {
          const transition = (
            event as Event & { viewTransition: ViewTransition | null }
          ).viewTransition;

          if (!transition) {
            resolve({ hasEvent: true, hasTransition: false, animations: [] });
            return;
          }

          void transition.ready
            .catch(() => {})
            .then(() => {
              resolve({
                hasEvent: true,
                hasTransition: true,
                animations: readAnimations(),
              });
            });
        },
        { once: true },
      );
    });
  });

  return context;
}

function readReveal(page: Page): Promise<Reveal> {
  return page.evaluate(() => window.reveal!);
}

/**
 * Goes from Components to Spec by a press on the rail's item, and back by a
 * step back, and returns what each new page read.
 */
async function goAndReturn(
  context: BrowserContext,
  url: string,
): Promise<Reveal[]> {
  const page = await context.newPage();

  await page.goto(`${url}material-x/components/`);
  await page
    .locator('.frame > mx-navigation-rail > mx-navigation-item[href$="/spec/"]')
    .click();
  await page.waitForURL(/\/spec\/$/u);
  const press = await readReveal(page);

  await page.goBack();
  await page.waitForURL(/\/components\/$/u);
  return [press, await readReveal(page)];
}

describe('PC2: the cross-fade', () => {
  let server: SiteServer;

  beforeAll(async () => {
    server = await serveSite(DIST);
  });

  afterAll(async () => {
    await server.close();
  });

  // Firefox has no cross-document view transitions, and changes the page at
  // once.
  describe.skipIf(ENGINE === 'firefox')(
    'with no preference for reduced motion',
    () => {
      /** Reads a press and a step back with the scripts refused or not. */
      const expectFade = async (isRefusingScripts: boolean) => {
        const context = await openContext('no-preference', isRefusingScripts);

        try {
          for (const {
            hasEvent,
            hasTransition,
            animations,
          } of await goAndReturn(context, server.url)) {
            expect([hasEvent, hasTransition]).toEqual([true, true]);
            expect(animations.length).toBeGreaterThan(0);

            for (const { isOnRoot, pseudoElement, end } of animations) {
              expect([isOnRoot, pseudoElement]).toEqual([
                true,
                expect.stringMatching(/^::view-transition-[a-z-]+\(root\)$/u),
              ]);
              expect(end).toBeLessThanOrEqual(250);
            }
          }
        } finally {
          await context.close();
        }
      };

      it('should fade the root alone for at most 250ms on a press and a step back', async () => {
        await expectFade(false);
      });

      it('should fade the root alone for at most 250ms on a press and a step back, with the scripts refused', async () => {
        await expectFade(true);
      });
    },
  );

  it('should run no transition under reduced motion', async () => {
    const context = await openContext('reduce');

    try {
      for (const { hasTransition, animations } of await goAndReturn(
        context,
        server.url,
      )) {
        expect([hasTransition, animations]).toEqual([false, []]);
      }
    } finally {
      await context.close();
    }
  });
});

// PC2 alone can pass without this, because Chromium loses the cross-fade of a
// rule in a file in only some of the changes.
describe("PC3: the cross-fade's rule", () => {
  it("should be in each page's own HTML", async () => {
    const paths = await listPages();
    const pages = await Promise.all(paths.map(readBuiltFile));

    expect(paths.length).toBeGreaterThan(0);
    expect(
      paths.filter((_, index) => !pages[index]!.includes('@view-transition')),
    ).toEqual([]);
  });
});
