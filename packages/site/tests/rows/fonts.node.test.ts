/**
 * The rows of the site's own fonts and of a page's wait for them, FN1 to FN11
 * (`repo:RD-183`, `repo:RD-185`, `.plan/site-fonts-1/site-fonts-plan.md`,
 * `.plan/site-heading-font-1/site-heading-font-plan.md`), and
 * the rows of an address with a fragment (#860) and of a wait that ends before
 * the first frame (#895), in the engine of the project.
 */
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import fonts from '../../fonts/fonts.json' with { type: 'json' };
import '../support/require-build.ts';
import {
  serveSite,
  type ServeOptions,
  type SiteServer,
} from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  isRedirect,
  launchBrowser,
  openPage,
  readBuiltFile,
  waitForFonts,
} from '../support/site.ts';
import { BUILDS } from '../support/snapshot.ts';

// A screenshot waits for the page's fonts by default, and these rows take
// images while the fonts are held.
process.env['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1';

/** The pages whose text the rows read, one for each layout of the site. */
const PATHS = [
  'material-x/',
  'material-x/get-started/',
  'material-x/components/',
  'roadmap/',
  'material-x/spec/',
  'material-x/spec/components/navigation-rail/',
];

const isFont = (path: string) => path.endsWith('.woff2');
const isTextFont = (path: string) =>
  /\/roboto(?:-flex|-mono)?-latin\.[^/]+\.woff2$/u.test(path);
const isScript = (path: string) => path.endsWith('.js');

let browser: Browser;

beforeAll(async () => {
  browser = await launchBrowser();
});

afterAll(async () => {
  await browser.close();
});

/** What a frame draws of the page and of the loading indicator. */
type Frame = Readonly<{
  /** The time since the navigation, in ms. */
  at: number;
  /** Whether the page draws its text. */
  isDrawn: boolean;
  indicator: Readonly<{
    isShown: boolean;
    isDefined: boolean;
    /** The time that each animation has reached, by its name. */
    animations: Readonly<Record<string, number>>;
  }> | null;
}>;

declare global {
  interface Window {
    __fontFrames?: readonly Frame[];
    /**
     * The elements of `<main>` in the first 900px of the page that have moved
     * by more than 8px from their place in the first frame that drew them.
     */
    __findMoves?: () => readonly string[];
    /** Where `:target` is in the window in the first frame that draws it. */
    __targetTop?: number;
    /** The time at which the wait for the fonts ended, since the epoch. */
    __waitEnd?: number;
    /** Tells the row that the wait for the fonts has ended. */
    __reportWaitEnd?: () => Promise<void>;
  }
}

/** Records each frame of the page from its first, as an init script. */
function recordFrames(): void {
  const frames: Frame[] = [];
  const places = new Map<Element, number>();
  window.__fontFrames = frames;

  const readPlaces = () => {
    const tops = new Map<Element, number>();

    for (const element of document.querySelectorAll('main, main *')) {
      const { top, width, height } = element.getBoundingClientRect();

      if (width > 0 && height > 0 && top + scrollY < 900) {
        tops.set(element, top + scrollY);
      }
    }

    return tops;
  };

  window.__findMoves = () => {
    const now = readPlaces();

    return [...places].flatMap(([element, before]) => {
      const move = (now.get(element) ?? before) - before;
      return Math.abs(move) > 8
        ? [`${element.localName}.${element.className} by ${Math.round(move)}px`]
        : [];
    });
  };

  const read = () => {
    const isDrawn =
      document.querySelector('main h1') !== null && !window.__isWaiting!();
    const element = document.querySelector('mx-loading-indicator.page-loader');

    if (isDrawn) {
      for (const [drawn, top] of readPlaces()) {
        if (!places.has(drawn)) {
          places.set(drawn, top);
        }
      }
    }

    frames.push({
      at: performance.now(),
      isDrawn,
      indicator: element && {
        isShown: element.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }),
        isDefined: element.matches(':defined'),
        animations: Object.fromEntries(
          element
            .getAnimations({ subtree: true })
            .map((animation) => [
              (animation as CSSAnimation).animationName,
              Number(animation.currentTime),
            ]),
        ),
      },
    });
    requestAnimationFrame(read);
  };

  requestAnimationFrame(read);
}

type OpenOptions = Readonly<{
  width?: number;
  hold?: ServeOptions['hold'];
  /**
   * Lets the browser keep what it has loaded, which Playwright turns off in a
   * page that holds the requests to other origins.
   */
  isCached?: boolean;
  context?: BrowserContextOptions;
  /** Runs before the navigation. */
  prepare?: (page: Page) => Promise<void> | void;
}>;

/**
 * Opens the page at `path` of a server of its own, which keeps the answers that
 * `hold` says, runs `read` once the navigation has begun, and closes both.
 * Every request to another origin stays without an answer, unless `isCached`.
 */
async function withPage(
  path: string,
  { width = 1280, hold, isCached = false, context, prepare }: OpenOptions,
  read: (page: Page, server: SiteServer) => Promise<void>,
): Promise<void> {
  const server = await serveSite(DIST, undefined, { hold, maxAge: 600 });
  const page = await openPage(
    browser,
    { viewport: { width, height: 900 }, ...context },
    { isCached },
  );

  try {
    if (!isCached) {
      await page.route(
        ({ origin }) => origin !== new URL(server.url).origin,
        () => undefined,
      );
    }

    await page.addInitScript(recordFrames);
    await prepare?.(page);
    await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });
    await read(page, server);
  } finally {
    await Promise.all([page.context().close(), server.close()]);
  }
}

const never = new Promise<never>(() => {});

async function readImage(page: Page): Promise<PNG> {
  return PNG.sync.read(await page.screenshot());
}

/** The color of a pixel of `image`, as `r,g,b`. */
function colorAt({ data, width }: PNG, x: number, y: number): string {
  const start = (Math.floor(y) * width + Math.floor(x)) * 4;

  return data.subarray(start, start + 3).join();
}

/**
 * The count of the pixels that `isOther` finds in the middle 48px square of
 * `image`, where the indicator is, and outside it.
 */
function countPixels(
  { width, height }: PNG,
  isOther: (x: number, y: number) => boolean,
): Readonly<{ inside: number; outside: number }> {
  let inside = 0;
  let outside = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (isOther(x, y)) {
        if (
          Math.abs(x + 0.5 - width / 2) < 24 &&
          Math.abs(y + 0.5 - height / 2) < 24
        ) {
          inside += 1;
        } else {
          outside += 1;
        }
      }
    }
  }

  return { inside, outside };
}

/**
 * The pixels of `image` that aren't the page's surface. WebKit draws the
 * image's first pixel in another color, so it doesn't count.
 */
function findInk(image: PNG) {
  const surface = colorAt(image, 20, 20);

  return countPixels(
    image,
    (x, y) => x + y > 0 && colorAt(image, x, y) !== surface,
  );
}

/** Whether an image of the page has the heading's text. */
async function drawsHeading(page: Page): Promise<boolean> {
  const box = (await page.locator('main h1').boundingBox())!;
  const image = PNG.sync.read(await page.screenshot({ clip: box }));
  const colors = new Set<string>();

  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      colors.add(colorAt(image, x, y));
    }
  }

  return colors.size > 1;
}

/** The width of a line at 100px in `font`, whose size it names. */
function readLineWidth(page: Page, font: string): Promise<number> {
  return page.evaluate((value) => {
    const line = document.createElement('span');
    line.textContent = 'Material 3 Expressive, components';
    line.style.cssText = `position:absolute;white-space:nowrap;letter-spacing:0;font:${value}`;
    document.body.append(line);
    const { width } = line.getBoundingClientRect();
    line.remove();
    return width;
  }, font);
}

const readFrames = (page: Page) => page.evaluate(() => window.__fontFrames!);

describe("FN1: every font is the site's", () => {
  it('should name no other origin for a font or for a style sheet, and open no connection to one ahead of time, on any page', async () => {
    const files = (await readdir(DIST, { recursive: true })).filter(
      (file) =>
        /\.(?:html|css)$/u.test(file) &&
        !file.startsWith('pagefind') &&
        !isRedirect(file),
    );

    expect(files.length).toBeGreaterThan(80);

    for (const file of files) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const text = await readBuiltFile(file);
      const links = [...text.matchAll(/<link\b[^>]*>/gu)].map(([link]) => link);
      const faces = [...text.matchAll(/@font-face\s*\{[^}]*\}/gu)];

      expect(text, file).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/u);
      expect(text, file).not.toMatch(/@import\b/u);
      expect(
        links.filter((link) =>
          /rel="?(?:preconnect|dns-prefetch)|(?:stylesheet|preload).*href="?(?:https?:)?\/\//u.test(
            link,
          ),
        ),
        file,
      ).toEqual([]);
      expect(
        faces.filter(([face]) => !face.includes('src:url(/_astro/')),
        file,
      ).toEqual([]);

      if (file.endsWith('.html')) {
        expect(faces, file).toHaveLength(fonts.faces.length);
        expect(
          links.filter((link) => link.includes('as="font"')),
          file,
        ).toHaveLength(4);
      }
    }
  });

  it('should load the four files that every page draws with, and nothing from another origin, on /material-x/', async () => {
    const requests: string[] = [];

    await withPage(
      'material-x/',
      {
        prepare: (page) => {
          page.on('request', (request) => requests.push(request.url()));
        },
      },
      async (page, { url, requests: served }) => {
        await waitForFonts(page);
        await page.waitForLoadState();

        expect(requests.filter((request) => !request.startsWith(url))).toEqual(
          [],
        );
        expect(
          new Set(
            served
              .filter(isFont)
              .map((path) => /([\w-]+)\.[\w-]+\.woff2$/u.exec(path)![1]),
          ),
        ).toEqual(
          new Set([
            'material-symbols-outlined',
            'roboto-flex-latin',
            'roboto-latin',
            'roboto-mono-latin',
          ]),
        );
      },
    );
  });

  it("should publish each font's license beside the files", async () => {
    const licenses = (await readdir(resolve(DIST, '_astro'))).filter((file) =>
      file.startsWith('LICENSE-'),
    );

    expect(new Set(licenses)).toEqual(
      new Set([
        'LICENSE-material-symbols.txt',
        'LICENSE-roboto-flex.txt',
        'LICENSE-roboto-mono.txt',
        'LICENSE-roboto.txt',
      ]),
    );
  });
});

describe('FN2: no font moves the page', () => {
  for (const [path, width] of [
    // At these widths, / and /material-x/get-started/ move in every engine when
    // the three text fonts replace their fallbacks late together. Roboto Flex
    // moves nothing here when it alone is late.
    ['material-x/', 1000],
    ['material-x/get-started/', 700],
    ['roadmap/', 1280],
    ['material-x/spec/', 1280],
    ['material-x/spec/components/navigation-rail/', 700],
  ] as const) {
    for (const [when, delay] of [
      ['within the limit', 1000],
      ['after the limit', 5000],
    ] as const) {
      it(`should keep each place of /${path} at ${width}px from its first drawn frame when the text fonts come ${when}`, async () => {
        // Firefox asks for a file once for each face that it draws.
        const answers = new Map<string, Promise<void>>();

        await withPage(
          path,
          {
            width,
            hold: (file) => {
              if (!isTextFont(file)) {
                return undefined;
              }

              if (!answers.has(file)) {
                answers.set(file, setTimeout(delay));
              }

              return answers.get(file);
            },
          },
          async (page) => {
            await page.waitForFunction(
              () => window.__fontFrames!.at(-1)?.isDrawn,
            );
            await Promise.all(answers.values());
            await waitForFonts(page);
            await page.waitForTimeout(500);

            const first = (await readFrames(page)).find(
              ({ isDrawn }) => isDrawn,
            )!;

            expect(answers.size).toBe(3);
            await expect(
              page.evaluate(() => window.__findMoves!()),
            ).resolves.toEqual([]);

            const [site, fallback] = await Promise.all([
              readLineWidth(page, '680 100px var(--site-display-font)'),
              readLineWidth(page, '680 100px Arial, Helvetica, sans-serif'),
            ]);

            if (delay < 3000) {
              expect(first.at).toBeGreaterThan(delay);
              expect(site).toBeLessThan(fallback - 10);
            } else {
              expect(first.at).toBeLessThan(delay);
              expect(site).toBe(fallback);
            }
          },
        );
      });
    }
  }
});

describe('FN3: the text without an answer', () => {
  const hold = (file: string) => (isFont(file) ? never : undefined);

  for (const path of PATHS) {
    it(`should draw /${path}'s text within 5 s with scripts enabled`, async () => {
      await withPage(path, { hold }, async (page) => {
        await page.waitForFunction(() => window.__fontFrames!.at(-1)?.isDrawn);

        const { at } = (await readFrames(page)).find(({ isDrawn }) => isDrawn)!;

        expect(at).toBeLessThan(5000);
        await expect(drawsHeading(page)).resolves.toBe(true);
      });
    });

    // A screenshot has the text of a page that has drawn no frame, so the row
    // reads the first contentful paint.
    it(`should draw /${path}'s text within 1 s with scripts disabled`, async () => {
      await withPage(
        path,
        { hold, context: { javaScriptEnabled: false } },
        async (page) => {
          // Nothing waits in such a page, so its first frame draws its text.
          const readFirstPaint = () =>
            page.evaluate(
              () =>
                performance.getEntriesByName('first-contentful-paint')[0]
                  ?.startTime ?? Infinity,
            );

          await expect.poll(readFirstPaint).toBeLessThan(1000);
          // Firefox counts a paint as the first contentful one a little
          // before it draws the heading, whose font is held. A heading that
          // a font holds back for longer fails.
          await expect
            .poll(() => drawsHeading(page), { timeout: 1000 })
            .toBe(true);
        },
      );
    });
  }
});

describe('FN4: the wait', () => {
  // `/material-x/get-started/` has a selected tab, whose bar is visible in its
  // own root.
  for (const path of ['material-x/', 'material-x/get-started/']) {
    it(`should draw the surface alone on /${path} for 200 ms, and then the moving indicator`, async () => {
      await withPage(
        path,
        {
          hold: (file) =>
            isTextFont(file) || isScript(file) ? never : undefined,
          // The page's timers run only when the row moves its clock.
          prepare: async (page) => {
            await page.clock.install({ time: 0 });
            await page.clock.pauseAt(1000);
          },
        },
        async (page) => {
          await page.waitForSelector('footer', { state: 'attached' });
          await page.clock.runFor(199);

          const [surface, primary] = await page.evaluate(() => {
            const probe = document.createElement('i');
            document.body.append(probe);
            const colors = ['surface', 'primary'].map((role) => {
              probe.style.color = `var(--md-sys-color-${role})`;
              return getComputedStyle(probe)
                .color.match(/\d+/gu)!
                .slice(0, 3)
                .join();
            });
            probe.remove();
            return colors;
          });
          const before = await readImage(page);

          expect(colorAt(before, 20, 20)).toBe(surface);
          expect(findInk(before)).toEqual({ inside: 0, outside: 0 });

          await page.clock.runFor(1);

          const one = await readImage(page);
          await setTimeout(200);
          const two = await readImage(page);
          const middle = [one.width / 2, one.height / 2] as const;

          expect(colorAt(one, 20, 20)).toBe(surface);
          expect(colorAt(one, ...middle)).toBe(primary);
          expect(findInk(one).inside).toBeGreaterThan(300);
          expect(findInk(one).outside).toBe(0);

          const changed = countPixels(
            one,
            (x, y) => colorAt(one, x, y) !== colorAt(two, x, y),
          );

          expect(changed.inside).toBeGreaterThan(0);
          expect(changed.outside).toBe(0);
        },
      );
    });

    it(`should keep the indicator and its motion on /${path} while its scripts arrive, and show none on a second page whose fonts are cached`, async () => {
      // A busy engine can end the wait before the row has read it, and the row
      // then reads a new load. A read counts when the wait still lasts after it.
      for (let attempt = 1; ; attempt += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one load after another
        if (await readWait(path)) {
          break;
        }

        expect(
          attempt,
          'the wait ended before the row had read it',
        ).toBeLessThan(3);
      }
    });
  }

  /**
   * Reads the wait of `/${path}` while its scripts arrive, then the frames of a
   * second page. Resolves `false` when the wait ended before a read of it.
   */
  async function readWait(path: string): Promise<boolean> {
    const scripts = Promise.withResolvers<null>();
    const textFonts = Promise.withResolvers<null>();
    let isSecond = false;
    let isRead = true;

    await withPage(
      path,
      {
        isCached: true,
        // The second page's text fonts come after 400 ms, unless the browser
        // has kept them.
        hold: (file) =>
          isScript(file)
            ? scripts.promise
            : isTextFont(file)
              ? isSecond
                ? setTimeout(400)
                : textFonts.promise
              : undefined,
      },
      async (page, { url, requests }) => {
        const tree = '- progressbar "Loading"';
        const readTree = async () => {
          const read = await page.locator('body').ariaSnapshot();
          isRead &&= await page.evaluate(() => window.__isWaiting!());
          return read;
        };

        await page.waitForFunction(() =>
          window.__fontFrames!.some(
            ({ indicator, isDrawn }) => isDrawn || indicator?.isShown === true,
          ),
        );
        const before = await readTree();
        await page.waitForTimeout(300);
        scripts.resolve(null);
        await page.waitForFunction(
          () => window.__fontFrames!.at(-1)?.indicator?.isDefined,
        );
        await page.waitForTimeout(300);
        const after = await readTree();

        if (!isRead) {
          return;
        }

        expect([before, after]).toEqual([tree, tree]);
        textFonts.resolve(null);
        await waitForFonts(page);

        const frames = await readFrames(page);
        const start = frames.findIndex(({ indicator }) => indicator?.isShown);
        const end = frames.findIndex(({ isDrawn }) => isDrawn);
        const shown = frames
          .slice(start, end < 0 ? undefined : end)
          .map(({ indicator }) => indicator!);

        expect(shown.filter(({ isShown }) => !isShown)).toEqual([]);
        // The row read frames from before the upgrade and from after it.
        expect(new Set(shown.map(({ isDefined }) => isDefined)).size).toBe(2);

        shown.forEach(({ animations }, index) => {
          expect(Object.keys(animations).sort()).toEqual([
            'morph',
            'pulse',
            'rotation',
            'turn',
          ]);

          for (const [name, time] of Object.entries(animations)) {
            expect(
              time,
              `${name} in frame ${index} of ${shown.length}`,
            ).toBeGreaterThanOrEqual(shown[index - 1]?.animations[name] ?? 0);
          }
        });

        const served = requests.filter(isTextFont).length;
        isSecond = true;
        await page.goto(`${url}roadmap/`);
        await page.waitForFunction(() =>
          window.__fontFrames!.some(({ isDrawn }) => isDrawn),
        );
        await waitForFonts(page);

        expect(requests.filter(isTextFont).length, 'text fonts served').toBe(
          served,
        );
        expect(
          (await readFrames(page)).filter(
            ({ indicator }) => indicator?.isShown,
          ),
        ).toEqual([]);
      },
    );

    return isRead;
  }
});

describe('FN5: a font that fails', () => {
  it('should keep each place of /material-x/ at 412px when Roboto Flex is missing and Roboto comes after 1.2 s', async () => {
    await withPage(
      'material-x/',
      {
        width: 412,
        hold: (file) =>
          file.includes('/roboto-flex-latin.')
            ? Promise.reject(new Error('missing'))
            : file.includes('/roboto-latin.')
              ? setTimeout(1200)
              : undefined,
      },
      async (page) => {
        await page.waitForFunction(() => window.__fontFrames!.at(-1)?.isDrawn);
        await page.waitForTimeout(1500);

        await expect(
          page.evaluate(() => window.__findMoves!()),
        ).resolves.toEqual([]);

        const { at } = (await readFrames(page)).find(({ isDrawn }) => isDrawn)!;

        expect(at).toBeGreaterThan(1200);
      },
    );
  });
});

describe('FN6: an icon that the font lacks', () => {
  // The fixture page names `sailing` as an `mx-icon`'s text, `kayaking` as a
  // `data-icon` value, `surfing` in its style and `rowing` in a style sheet
  // that its script imports with `?inline`, and has a rule in the icon font,
  // which names the family in `font`, whose content is `var(--icon)`.
  it('should fail the build of a page that names icons in its own markup, its style and a style sheet in its script, naming them and the recipe', () => {
    expect(inject('iconFailOutput') ?? '').toContain(
      "The icon font doesn't hold kayaking, rowing, sailing, surfing: run `just fonts` in packages/site and commit its diff",
    );
  });

  it('should fail the build of a page with a rule in the icon font whose content names no icon that the check reads, naming that content alone', () => {
    expect(
      (inject('iconFailOutput') ?? '').match(
        /^A rule in the icon font has the content .*$/gmu,
      ),
    ).toEqual([
      'A rule in the icon font has the content var(--icon), which names no icon that src/fonts/icons.ts reads',
    ]);
  });

  it("should fail the build from a roadmap whose entry isn't shown, naming the entry's icon and the recipe (#1061)", () => {
    expect(inject('roadmapIconFailOutput') ?? '').toContain(
      "The icon font doesn't hold paragliding: run `just fonts` in packages/site and commit its diff",
    );
  });
});

describe('FN7: the typefaces', () => {
  it('should load the six faces of /material-x/, and draw a line in each text font as wide as that font does', async () => {
    // The page's timers don't run, so its limit on the wait can't turn the text
    // fonts off when a busy machine is late with the page.
    const prepare = async (page: Page) => {
      await page.clock.install({ time: 0 });
      await page.clock.pauseAt(1000);
    };

    await withPage('material-x/', { prepare }, async (page) => {
      await waitForFonts(page);

      const readLoadedFaces = async () => {
        await page.screenshot();
        return await page.evaluate(() =>
          [...document.fonts]
            .filter(({ status }) => status === 'loaded')
            .map(
              ({ family, weight }) =>
                `${family.replaceAll(/["']/gu, '')} ${weight}`,
            )
            .sort(),
        );
      };

      // The icon font can start to load after the wait has ended. WebKit can
      // also set every face back to `unloaded` once the page has loaded, and
      // loads them again when it next draws the page, which the screenshot
      // makes it do.
      await expect
        .poll(readLoadedFaces, { timeout: 10_000 })
        .toEqual([
          'Material Symbols Outlined 400',
          'Roboto 400',
          'Roboto 500',
          'Roboto 700',
          'Roboto Flex 680',
          'Roboto Mono 400',
        ]);

      for (const [font, width] of [
        ['400 100px "Roboto"', 1549.7],
        ['500 100px "Roboto"', 1562.8],
        ['700 100px "Roboto"', 1574],
        ['680 100px "Roboto Flex"', 1649.6],
        ['400 100px "Roboto Mono"', 1980.3],
      ] as const) {
        // oxlint-disable-next-line no-await-in-loop -- one line at a time
        const drawn = await readLineWidth(page, font);
        expect(Math.abs(drawn - width), font).toBeLessThan(1);
      }
    });
  });
});

describe('FN8: scripts disabled', () => {
  it('should draw no indicator while the fonts are held', async () => {
    await withPage(
      'material-x/',
      {
        hold: (file) => (isFont(file) ? never : undefined),
        context: { javaScriptEnabled: false },
      },
      async (page) => {
        await page.waitForSelector('footer');

        const start = performance.now();

        // The empty SVG beside the indicator is displayed, and draws nothing.
        while (performance.now() - start < 1000) {
          // oxlint-disable-next-line no-await-in-loop -- one read after another
          const display = await page
            .locator('mx-loading-indicator.page-loader')
            .evaluate((element) => getComputedStyle(element).display);
          expect(display).toBe('none');
        }
      },
    );
  });
});

describe('FN9: reduced motion', () => {
  it('should give the indicator the rotation alone from its first frame until after its upgrade', async () => {
    const scripts = Promise.withResolvers<null>();

    await withPage(
      'material-x/',
      {
        hold: (file) =>
          isScript(file)
            ? scripts.promise
            : isTextFont(file)
              ? never
              : undefined,
        context: { reducedMotion: 'reduce' },
      },
      async (page) => {
        await page.waitForFunction(
          () => window.__fontFrames!.at(-1)?.indicator?.isShown,
        );
        scripts.resolve(null);
        await page.waitForFunction(
          () => window.__fontFrames!.at(-1)?.indicator?.isDefined,
        );
        await page.waitForTimeout(200);

        const shown = (await readFrames(page)).flatMap(({ indicator }) =>
          indicator?.isShown ? [indicator] : [],
        );

        expect(new Set(shown.map(({ isDefined }) => isDefined)).size).toBe(2);
        expect([
          ...new Set(
            shown.map(({ animations }) => Object.keys(animations).join()),
          ),
        ]).toEqual(['rotation']);
      },
    );
  });

  it('should give each indicator of /material-x/components/loading-indicator/ the rotation alone with scripts disabled', async () => {
    await withPage(
      'material-x/components/loading-indicator/',
      { context: { javaScriptEnabled: false, reducedMotion: 'reduce' } },
      async (page) => {
        await page.waitForLoadState();

        const drawn = await page
          .locator('mx-loading-indicator:not(.page-loader)')
          .evaluateAll((elements) =>
            elements.map((element) =>
              element
                .getAnimations({ subtree: true })
                .map((animation) => (animation as CSSAnimation).animationName),
            ),
          );

        expect(drawn.length).toBeGreaterThan(0);
        expect(drawn).toEqual(drawn.map(() => ['rotation']));
      },
    );
  });
});

describe("FN10: the document's sheets", () => {
  it("should write each one's text into the page's head, in their order", async () => {
    const html = await readFile(
      resolve(BUILDS, 'pass/adopted/index.html'),
      'utf8',
    );

    expect(html).toContain(
      '<style>x-odd{background-color:rgb(1, 2, 3)}</style><style>x-odd{background-color:rgb(4, 5, 6)}</style></head>',
    );
  });

  it('should fail the build of a page that changes a rule of one, naming the page', () => {
    expect(inject('fixtureFailOutput')).toContain(
      'adopted/index.html: document: sheet 1 differs from its given text',
    );
  });
});

describe("FN11: the display text's letters", () => {
  for (const [place, selector, pseudo, paths] of [
    ['the page titles', 'main h1', null, PATHS],
    ["Home's figures", '.why-figures strong', null, ['material-x/']],
    [
      'the coverage figures',
      '.coverage-counts strong',
      null,
      ['material-x/', 'roadmap/'],
    ],
    [
      'the step numbers',
      '.steps > li',
      '::before',
      ['material-x/get-started/'],
    ],
  ] as const) {
    for (const width of [360, 1280]) {
      it(`should give ${place} Roboto Flex at weight 680 with a tracking of -0.02em at ${width}px`, async () => {
        for (const path of paths) {
          // oxlint-disable-next-line no-await-in-loop -- one page at a time
          await withPage(path, { width }, async (page) => {
            // A drawn frame has the page's style sheets. The load event waits
            // for the images of other origins, which don't come here.
            await page.waitForFunction(
              () => window.__fontFrames!.at(-1)?.isDrawn,
            );

            const letters = await page.locator(selector).evaluateAll(
              (elements, part) =>
                elements.map((element) => {
                  const { fontFamily, fontSize, fontWeight, letterSpacing } =
                    getComputedStyle(element, part);
                  return {
                    // Some engines write the name in quotes.
                    family: fontFamily.split(',')[0]!.replaceAll(/["']/gu, ''),
                    weight: fontWeight,
                    tracking: parseFloat(letterSpacing) / parseFloat(fontSize),
                  };
                }),
              pseudo,
            );

            expect(letters.length, `/${path}`).toBeGreaterThan(0);

            for (const { family, weight, tracking } of letters) {
              expect(family, `/${path}`).toBe('Roboto Flex');
              expect(weight, `/${path}`).toBe('680');
              expect(tracking, `/${path}`).toBeCloseTo(-0.02, 3);
            }
          });
        }
      });
    }
  }
});

describe('#860: an address with a fragment', () => {
  /** A heading of `/material-x/spec/` below the first screen. */
  const readId = async () => {
    const html = await readBuiltFile('material-x/spec/index.html');

    return [
      ...html
        .slice(html.indexOf('<main'))
        .matchAll(/<h[23][^>]* id="?([^"\s>]+)/gu),
    ].at(-2)![1]!;
  };
  const readTop = (page: Page) =>
    page.evaluate(
      () => document.querySelector(':target')!.getBoundingClientRect().top,
    );
  /**
   * Opens `/material-x/spec/` at the address of the heading `id` with the text
   * fonts held by `hold`, without `withPage`'s record of each frame: its reads
   * of the layout in every frame change when WebKit scrolls to the heading.
   */
  const read = async (
    id: string,
    hold: ServeOptions['hold'],
    inspect: (page: Page) => Promise<void>,
  ) => {
    const server = await serveSite(DIST, undefined, { hold });
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });

    try {
      await page.addInitScript(() => {
        const record = () => {
          const target = document.querySelector(':target');

          if (target && !window.__isWaiting!()) {
            window.__targetTop = target.getBoundingClientRect().top;
          } else {
            requestAnimationFrame(record);
          }
        };

        requestAnimationFrame(record);
      });
      await page.goto(`${server.url}material-x/spec/#${id}`, {
        waitUntil: 'commit',
      });
      await inspect(page);
    } finally {
      await Promise.all([page.context().close(), server.close()]);
    }
  };

  it('should show the heading that it names at its place from the first drawn frame when the text fonts come after 1.5 s', async () => {
    const id = await readId();
    let prompt = 0;

    await read(id, undefined, async (page) => {
      await page.waitForLoadState();
      await waitForFonts(page);
      prompt = await readTop(page);
    });

    expect(prompt).toBeGreaterThan(0);

    await read(
      id,
      (file) => (isTextFont(file) ? setTimeout(1500) : undefined),
      async (page) => {
        await page.waitForFunction(() => window.__targetTop !== undefined);
        await waitForFonts(page);
        await page.waitForTimeout(500);

        const first = await page.evaluate(() => window.__targetTop!);
        const last = await readTop(page);

        expect(
          Math.abs(first - prompt),
          `first ${first}, prompt ${prompt}`,
        ).toBeLessThanOrEqual(3);
        expect(
          Math.abs(last - prompt),
          `last ${last}, prompt ${prompt}`,
        ).toBeLessThanOrEqual(3);
      },
    );
  });

  // On such a reload, WebKit scrolls to the heading, so it restores no place
  // that the reading could compare.
  it.skipIf(ENGINE === 'webkit')(
    'should keep the place that the browser restores when the page at that address is reloaded',
    async () => {
      await read(await readId(), undefined, async (page) => {
        const readY = () => page.evaluate(() => scrollY);

        await page.waitForLoadState();
        await waitForFonts(page);
        // The wheel turns from the heading's place, once the browser has
        // scrolled to it.
        await expect.poll(readY, { timeout: 5000 }).toBeGreaterThan(0);

        const start = await readY();

        await page.mouse.move(640, 450);
        await page.mouse.wheel(0, -500);
        await expect
          .poll(readY, { timeout: 5000 })
          .toBeLessThanOrEqual(start - 499);

        const before = await readY();

        await page.reload();
        await waitForFonts(page);
        await page.waitForTimeout(500);

        const after = await readY();

        expect(
          Math.abs(after - before),
          `after ${after}, before ${before}`,
        ).toBeLessThanOrEqual(3);
      });
    },
  );
});

describe('#895: a wait that ends before the first frame', () => {
  // The first part holds the page up to the end of its footer. The page's
  // `<link rel="expect">` names the footer, and an engine that supports the
  // link draws no frame before it has parsed it. WebKit's frame after the wait
  // depends on the SVG of the logo's name in the top app bar, and the SVG of
  // the logo's mark alone isn't enough. With text in place of the name's SVG,
  // WebKit first paints when the rest arrives, and this row fails. With text in
  // place of both SVGs, WebKit reports no first contentful paint, even once the
  // whole page has arrived, and this row fails too.
  it('should draw /material-x/ before the rest of its HTML arrives when its wait ends after the engine has read the page up to the end of its footer', async () => {
    const { promise: waitEnded, resolve: endWait } =
      Promise.withResolvers<undefined>();
    let restSent = Infinity;
    const server = await serveSite(DIST, undefined, {
      splitPage: (html) => [html.indexOf('</footer>') + '</footer>'.length],
      // The rest of the page 2 s after the wait has ended, and the page's end
      // with it. A busy machine can delay the wait's end past any fixed time,
      // and WebKit's next frame by more than 0.8 s.
      pause: async (part) => {
        if (part === 0) {
          await waitEnded;
          await setTimeout(2000);
          restSent = Date.now();
        }
      },
      hold: (file) => (isTextFont(file) ? setTimeout(100) : undefined),
    });
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });

    try {
      // Without scripts, so that the elements' upgrade adds no work to the
      // frames that the row reads.
      await page.route(
        ({ pathname }) => pathname.endsWith('.js'),
        (route) => route.abort(),
      );
      await page.exposeFunction('__reportWaitEnd', endWait);
      await page.addInitScript(() => {
        new MutationObserver((_, observer) => {
          if (!window.__isWaiting!()) {
            window.__waitEnd = performance.timeOrigin + performance.now();
            void window.__reportWaitEnd!();
            observer.disconnect();
          }
        }).observe(document, {
          subtree: true,
          attributeFilter: ['data-fonts'],
        });
      });

      const start = Date.now();
      await page.goto(`${server.url}material-x/`, { waitUntil: 'commit' });
      await page.waitForLoadState('domcontentloaded');

      const readPaint = () =>
        page.evaluate(() => {
          const [paint] = performance.getEntriesByName(
            'first-contentful-paint',
          );
          return paint ? performance.timeOrigin + paint.startTime : null;
        });

      await expect.poll(readPaint).not.toBeNull();

      const waitEnd = await page.evaluate(() => window.__waitEnd!);
      const paint = (await readPaint())!;

      expect(
        paint,
        `wait end ${Math.round(waitEnd - start)} ms, paint ${Math.round(paint - start)} ms, rest ${restSent - start} ms`,
      ).toBeLessThan(restSent);
    } finally {
      await Promise.all([page.context().close(), server.close()]);
    }
  });
});
