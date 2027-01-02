/*
 * The seed picker's rows, PK1 to PK12 (`repo:RD-170`,
 * `.plan/site-picker-1/site-picker-plan.md`), and HM9, Home's recolor bar
 * (`repo:RD-173`, `.plan/site-home-1/site-home-plan.md`), and SM3 to SM5, the
 * popover's motion (`repo:RD-244`, `.plan/site-motion-1/site-motion-plan.md`).
 * PK1 reads the generated schemes in Node, and the others drive the built site
 * served at its base.
 */
import { createHash } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import motion from '@ydinjs/tproc/default/motion-effects.js';
import type { Browser, BrowserContextOptions, Locator, Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import { MATERIAL_X, PROJECTS } from '../../src/projects/projects.ts';
import { SCHEME_KEY } from '../../src/theme/apply-stored-scheme.ts';
import type { ColorPair, Schemes } from '../../src/theme/schemes.ts';
import {
  PICKED_THEME_ID,
  schemeKey,
  SEEDS,
  STARTING_SEED,
  STARTING_VARIANT,
  THEME_KEY,
  VARIANTS,
} from '../../src/theme/seeds.ts';
import { contrast } from '../support/contrast.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  CHOOSES_DARK,
  CHOOSES_LIGHT,
  DIST,
  ENGINE,
  launchBrowser,
  listPages,
  openPage,
  openPicker,
  pressSchemeButton,
  readBuiltFile,
  readSchemeButton,
  waitForChrome,
  waitForFonts,
} from '../support/site.ts';
import { readAnimations } from '../support/snapshot.ts';
import {
  isWholeSwatch,
  readFlatColors,
  readLineColor,
  readSwatch,
  SWATCH_SCALE,
  type DrawnSwatch,
} from '../support/swatch.ts';
import { stringifyEntry } from '../support/theme.ts';

/**
 * How long each `expect.poll` of this file waits, in ms. The first pick on a
 * page loads the picker's script and `schemes.json`, and each row passes when
 * they take up to 10 s. Each row that polls has a longer limit of its own, so a
 * state that never comes fails with the difference that the poll read (#1345).
 */
const POLL_TIMEOUT = 15_000;

let browser: Browser;
let server: SiteServer;
let data: Schemes;

beforeAll(async () => {
  vi.setConfig({ expect: { poll: { timeout: POLL_TIMEOUT } } });
  [browser, server, data] = await Promise.all([
    launchBrowser(),
    serveSite(DIST),
    readBuiltFile('schemes.json').then((text) => JSON.parse(text) as Schemes),
  ]);
});

afterAll(async () => {
  vi.resetConfig();
  await Promise.all([browser.close(), server.close()]);
});

function kebabCase(name: string): string {
  return name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}

function toRGB(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
}

type Mode = 'light' | 'dark';

/** Each role's color under `mode`, as `rgb()`, by role. */
function expectedColors(
  pairs: readonly ColorPair[],
  mode: Mode,
): Record<string, string> {
  return Object.fromEntries(
    data.roles.map((role, index) => [
      role,
      toRGB(pairs[index]![mode === 'light' ? 0 : 1]),
    ]),
  );
}

function schemeOf(seed: string, variant: string): readonly ColorPair[] {
  return data.schemes[schemeKey(MATERIAL_X.id, seed, variant)]!;
}

/** The export's roles under `mode`, as `rgb()`, by role. */
function exportColors(mode: Mode): Record<string, string> {
  return Object.fromEntries(
    Object.entries(theme.schemes[mode]).map(([name, hex]) => [
      kebabCase(name),
      toRGB(hex),
    ]),
  );
}

/** A stored entry, as the picker writes it. */
function entryOf(seed: string, variant: string): string {
  return stringifyEntry(data, seed, variant);
}

type OpenOptions = Readonly<{
  path?: string;
  context?: BrowserContextOptions;
  /** The stored entry's text. */
  entry?: string;
  hasStorage?: boolean;
}>;

async function open({
  path = 'material-x/components/',
  context = {},
  entry,
  hasStorage = true,
}: OpenOptions = {}): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
    ...context,
  });

  if (entry !== undefined) {
    await page.addInitScript(
      ([key, value]) => {
        // Once, so that a reload reads what the page stored.
        if (!sessionStorage.getItem('stored')) {
          sessionStorage.setItem('stored', '1');
          localStorage.setItem(key, value);
        }
      },
      [THEME_KEY, entry] as const,
    );
  }

  if (!hasStorage) {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage is disabled', 'SecurityError');
        },
      });
    });
  }

  await page.goto(`${server.url}${path}`);
  await waitForChrome(page);
  return page;
}

/**
 * Waits until every element of the page is defined, and then 500 ms, in which
 * a module that loads too early reaches the server. It waits for no
 * `networkidle`, because on a busy machine Playwright may never report that
 * state in WebKit (#831).
 */
async function waitForEarlyLoads(page: Page): Promise<void> {
  await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
  await page.waitForTimeout(500);
}

/** Each color role on the root as the page draws it, as `rgb()`. */
function readColors(page: Page): Promise<Record<string, string>> {
  return page.evaluate((roles) => {
    const probe = document.createElement('div');
    document.body.append(probe);
    const colors = Object.fromEntries(
      roles.map((role) => {
        probe.style.color = `var(--md-sys-color-${role})`;
        return [role, getComputedStyle(probe).color];
      }),
    );
    probe.remove();
    return colors;
  }, data.roles);
}

/** The style sheet of the picked theme. */
function readPickedCSS(page: Page): Promise<string> {
  return page.evaluate(
    (id) => document.getElementById(id)!.textContent,
    PICKED_THEME_ID,
  );
}

function readEntry(page: Page): Promise<string | null> {
  return page.evaluate((key) => localStorage.getItem(key), THEME_KEY);
}

function isOpen(page: Page): Promise<boolean> {
  return page
    .locator('#picker')
    .evaluate((popover) => popover.matches(':popover-open'));
}

/** Waits until no animation of the popover runs, so its box is at rest. */
async function waitForMotion(page: Page): Promise<void> {
  await page.waitForFunction(
    () => document.querySelector('#picker')!.getAnimations().length === 0,
  );
}

/** The focused element, by its local name and its `value` or class. */
function readFocus(page: Page): Promise<string> {
  return page.evaluate(() => {
    const focused = document.activeElement!;
    const detail =
      focused.getAttribute('value') ?? focused.getAttribute('class') ?? '';

    return `${focused.localName}.${detail}`;
  });
}

type Controls = Readonly<{
  seed: string | undefined;
  variant: string | null;
  dark: boolean;
  text: string | null;
}>;

function readControls(page: Page): Promise<Controls> {
  return page.locator('#picker').evaluate((popover) => ({
    seed: popover.querySelector<HTMLInputElement>('input[name="seed"]:checked')
      ?.value,
    variant: popover.querySelector('mx-connected-button-group')!.value,
    dark: popover.querySelector('mx-switch')!.checked,
    text: popover.querySelector('.selection')!.textContent,
  }));
}

async function chooseSeed(page: Page, seed: string): Promise<void> {
  await page.locator(`#picker input[value="${seed}"]`).click();
}

async function chooseVariant(page: Page, variant: string): Promise<void> {
  await page.locator(`#picker mx-switch-button[value="${variant}"]`).click();
}

async function withPage(
  page: Page,
  test: (page: Page) => Promise<void>,
): Promise<void> {
  try {
    await test(page);
  } finally {
    await page.context().close();
  }
}

describe('PK1: the schemes', () => {
  it('should have a scheme for each project, seed and variant', () => {
    expect(Object.keys(data.schemes).sort()).toEqual(
      PROJECTS.flatMap((project) =>
        SEEDS.flatMap((seed) =>
          VARIANTS.map((variant) => schemeKey(project.id, seed.id, variant.id)),
        ),
      ).sort(),
    );
  });

  it("should have exactly the export's roles", () => {
    expect(data.roles).toEqual(Object.keys(theme.schemes.light).map(kebabCase));
    expect(Object.keys(theme.schemes.dark)).toEqual(
      Object.keys(theme.schemes.light),
    );
  });

  it('should give each role a #rrggbb color in light and dark', () => {
    for (const pairs of Object.values(data.schemes)) {
      expect(pairs).toHaveLength(data.roles.length);

      for (const pair of pairs) {
        expect(pair).toEqual([
          expect.stringMatching(/^#[\da-f]{6}$/u),
          expect.stringMatching(/^#[\da-f]{6}$/u),
        ]);
      }
    }
  });

  it("should give the starting selection the export's schemes", () => {
    const pairs = schemeOf(STARTING_SEED, STARTING_VARIANT);

    expect(expectedColors(pairs, 'light')).toEqual(exportColors('light'));
    expect(expectedColors(pairs, 'dark')).toEqual(exportColors('dark'));
  });

  it('should derive the version from the schemes', async () => {
    const { roles, schemes } = data;
    const html = await readBuiltFile('material-x/components/index.html');

    expect(data.version).toBe(
      createHash('sha256')
        .update(JSON.stringify({ roles, schemes }))
        .digest('hex')
        .slice(0, 12),
    );
    expect(html).toContain(JSON.stringify(data.version));
  });
});

/** Strings of the color library that a minifier keeps: its colors' names. */
const LIBRARY_MARKERS = ['primary_palette_key_color', 'surface_container_low'];

async function listClientFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true });

  return entries.filter((entry) => /\.(?:js|html|css)$/u.test(entry));
}

/** The elements that the picker's module defines and the chrome doesn't. */
const PICKER_ELEMENTS = [
  'mx-connected-button-group',
  'mx-switch',
  'mx-switch-button',
];

describe('PK2: nothing before use', () => {
  it('should have the color library in no built client file', async () => {
    const files = await listClientFiles(DIST);
    const found: string[] = [];

    await Promise.all(
      files.map(async (path) => {
        const text = await readBuiltFile(path);

        if (LIBRARY_MARKERS.some((marker) => text.includes(marker))) {
          found.push(path);
        }
      }),
    );

    expect(files.length).toBeGreaterThan(0);
    expect(found).toEqual([]);
  });

  // `/material-x/components/` shares the picker's elements, and `/roadmap/`
  // doesn't.
  it.each(['material-x/components/', 'roadmap/'])(
    "should request neither the picker's script nor the schemes on /%s before a press",
    async (path) => {
      const start = server.requests.length;

      await withPage(await open({ path }), async (page) => {
        await waitForEarlyLoads(page);

        const requests = server.requests.slice(start);

        expect(
          requests.filter((request) => request.startsWith('_astro/')),
        ).not.toEqual([]);
        expect(
          requests.filter(
            (request) =>
              request === 'schemes.json' ||
              /\/picker\.[^/]*\.js$/u.test(request),
          ),
        ).toEqual([]);
      });
    },
  );

  // `/material-x/components/` defines these elements for its own controls.
  it("should leave the picker's elements undefined before a press on a page that draws none", async () => {
    await withPage(await open({ path: 'roadmap/' }), async (page) => {
      await waitForEarlyLoads(page);
      await expect(
        page.evaluate(
          (names) => names.filter((name) => customElements.get(name)),
          PICKER_ELEMENTS,
        ),
      ).resolves.toEqual([]);
    });
  });

  // Every page has the popover's template, so a sheet that `Swatch.astro`
  // imported would reach them all (`repo:RD-285` property 3).
  it('should have no rule of the swatch in the HTML or the style sheets of a page but Home', async () => {
    const paths = await listPages();
    const pages = await Promise.all(
      paths.map(async (path) => {
        const html = await readBuiltFile(path);
        const sheets = await Promise.all(
          [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/gu)].map(
            ([link]) => readBuiltFile(/\bhref="\/([^"]+)"/u.exec(link)![1]!),
          ),
        );

        return { path, text: [html, ...sheets].join('\n') };
      }),
    );

    expect(pages.length).toBeGreaterThan(1);
    expect(
      pages
        .filter(({ text }) => text.includes('.swatch'))
        .map(({ path }) => path),
    ).toEqual(['material-x/index.html']);
  });

  it("should load the picker's script and the schemes on the first press", async () => {
    const start = server.requests.length;

    await withPage(await open(), async (page) => {
      await openPicker(page);

      const requests = server.requests.slice(start);

      expect(requests).toContain('schemes.json');
      expect(requests.some((path) => /\/picker\.[^/]*\.js$/u.test(path))).toBe(
        true,
      );
    });
  });
});

type Box = Readonly<{
  left: number;
  top: number;
  right: number;
  bottom: number;
}>;

function readPopoverBox(page: Page): Promise<Box & { width: number }> {
  return page.evaluate(() => {
    const { left, top, right, bottom } = document
      .querySelector('#picker')!
      .getBoundingClientRect();

    return { left, top, right, bottom, width: innerWidth };
  });
}

describe('PK3: the popover', () => {
  it('should open in the top layer, set aria-expanded and focus the selected swatch', async () => {
    await withPage(await open(), async (page) => {
      const palette = page.locator('mx-icon-button.palette');

      await expect(palette.getAttribute('aria-expanded')).resolves.toBe(
        'false',
      );
      await openPicker(page);
      // `toggle`, which updates the attribute, is dispatched in a task after
      // the popover is shown.
      await expect
        .poll(() => palette.getAttribute('aria-expanded'))
        .toBe('true');
      await expect(readFocus(page)).resolves.toBe(`input.${STARTING_SEED}`);
    });
  });

  // The icon has focus when the popover opens, so each engine's popover
  // returns focus to it on Escape, with or without the picker's
  // `palette.focus()`. The next row is the one that needs the call.
  it("should be a dialog named 'Recolor this page', which a button of the same name opens", async () => {
    await withPage(await open(), async (page) => {
      const name = 'Recolor this page';

      await page.getByRole('button', { name, exact: true }).click();
      await page.getByRole('dialog', { name, exact: true }).waitFor();

      await expect(isOpen(page)).resolves.toBe(true);
    });
  });

  it('should close on Escape and return focus to the palette icon', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.keyboard.press('Escape');

      await expect(isOpen(page)).resolves.toBe(false);
      await expect(readFocus(page)).resolves.toBe('mx-icon-button.palette');
      // `toggle`, which updates the attribute, is dispatched in a task after
      // the popover closes.
      await expect
        .poll(() =>
          page.locator('mx-icon-button.palette').getAttribute('aria-expanded'),
        )
        .toBe('false');
    });
  });

  // An activation that doesn't focus the icon, as a press doesn't in Safari,
  // leaves the popover no element to return focus to, so the picker's
  // `palette.focus()` returns it to the icon.
  it('should return focus to the palette icon on Escape when the icon had no focus at the opening', async () => {
    await withPage(await open(), async (page) => {
      await page
        .locator('mx-icon-button.palette')
        .evaluate((palette: HTMLElement) => {
          palette.click();
        });
      await page.waitForFunction(() =>
        document.querySelector('#picker')!.matches(':popover-open'),
      );
      await expect(readFocus(page)).resolves.toBe(`input.${STARTING_SEED}`);
      await page.keyboard.press('Escape');

      await expect(isOpen(page)).resolves.toBe(false);
      // The picker returns focus in `toggle`, which is dispatched in a task
      // after the popover closes.
      await expect.poll(() => readFocus(page)).toBe('mx-icon-button.palette');
    });
  });

  // The introduction is plain text, so the press does nothing but close the
  // popover. A press on a link also opens another page.
  it('should close on a press outside it', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.locator('.components-intro').click();

      await expect(isOpen(page)).resolves.toBe(false);
    });
  });

  it('should close on a press of the palette icon', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.locator('mx-icon-button.palette').click();

      await expect(isOpen(page)).resolves.toBe(false);
    });
  });

  it('should be below the top app bar at the inline end at 1280px', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await waitForMotion(page);

      const box = await readPopoverBox(page);

      expect(box.top).toBe(64);
      // The popover's width is fractional, so an engine can give the right edge
      // a rounding error away from the exact 16px.
      expect(box.right).toBeCloseTo(box.width - 16, 1);
      expect(box.left).toBeGreaterThan(box.width / 2);
    });
  });

  it("should span the window's width below the top app bar at 599px", async () => {
    await withPage(
      await open({ context: { viewport: { width: 599, height: 800 } } }),
      async (page) => {
        await openPicker(page);
        await waitForMotion(page);

        const box = await readPopoverBox(page);

        expect([box.left, box.top, box.right]).toEqual([0, 64, box.width]);
      },
    );
  });
});

declare global {
  interface Window {
    /** The popover's transitions as its opening started them, held. */
    __opening?: readonly CSSTransition[];
    /** The palette icon's `aria-expanded` at the opening's `toggle` event. */
    __openingExpanded?: string | null;
    /** What `holdClosing` read as the popover closed. */
    __closing?: Closing;
  }
}

type Closing = Readonly<{
  expanded: string | null;
  focus: string | null;
  /** The properties that animate on the popover. */
  moving: readonly string[];
  /** Whether the popover is in the top layer, where the engine says so. */
  overlay: string;
}>;

/**
 * Holds the popover's transitions at the start of its next opening. The
 * opening focuses a swatch in the call that shows the popover. The read of
 * `aria-expanded` is in a `toggle` listener that runs after the palette
 * icon's.
 */
async function holdOpening(page: Page): Promise<void> {
  await page.locator('#picker').evaluate((popover) => {
    popover.addEventListener(
      'focusin',
      () => {
        window.__opening = popover.getAnimations() as CSSTransition[];

        for (const transition of window.__opening) {
          transition.pause();
        }
      },
      { once: true },
    );
    popover.addEventListener(
      'toggle',
      () => {
        window.__openingExpanded = document
          .querySelector('.palette')!
          .getAttribute('aria-expanded');
      },
      { once: true },
    );
  });
}

/**
 * Closes the popover with Escape and holds its transitions early in the exit.
 * The read is in a `toggle` listener that runs after the palette icon's.
 */
async function holdClosing(page: Page): Promise<Closing> {
  await page.locator('#picker').evaluate((popover) => {
    popover.addEventListener(
      'toggle',
      () => {
        const transitions = popover.getAnimations() as CSSTransition[];

        window.__closing = {
          expanded: document
            .querySelector('.palette')!
            .getAttribute('aria-expanded'),
          focus: document.activeElement!.getAttribute('class'),
          moving: transitions
            .map(({ transitionProperty }) => transitionProperty)
            .sort(),
          overlay: getComputedStyle(popover).getPropertyValue('overlay'),
        };

        for (const transition of transitions) {
          transition.pause();
          transition.currentTime = 20;
        }
      },
      { once: true },
    );
  });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__closing);

  return await page.evaluate(() => window.__closing!);
}

type Shape = Readonly<{ opacity: string; top: number; height: number }>;

/** The held opening: its transitions, and the popover through its course. */
function readOpening(page: Page) {
  return page.evaluate(() => {
    const popover = document.querySelector('#picker')!;
    const transitions = window.__opening!;
    const read = (): Shape => {
      const { top, height } = popover.getBoundingClientRect();

      return { opacity: getComputedStyle(popover).opacity, top, height };
    };
    const readAt = (time: number): Shape => {
      for (const transition of transitions) {
        transition.currentTime = time;
      }

      return read();
    };
    const durations = Object.fromEntries(
      transitions.map(({ transitionProperty, effect }) => [
        transitionProperty,
        effect!.getTiming().duration,
      ]),
    );
    const easings = Object.fromEntries(
      transitions.map(({ transitionProperty, effect }) => [
        transitionProperty,
        effect!.getTiming().easing,
      ]),
    );
    const start = readAt(0);
    const middle = readAt(50);

    for (const transition of transitions) {
      transition.finish();
    }

    return { durations, easings, start, middle, end: read() };
  });
}

/**
 * tproc's curves of the opening, by property, as the engine reports them. An
 * engine can report a curve's numbers with fewer digits than tproc has.
 */
function readExpectedEasings(page: Page): Promise<Record<string, string>> {
  return page.evaluate(
    (easings) =>
      Object.fromEntries(
        Object.entries(easings).map(([property, easing]) => [
          property,
          new KeyframeEffect(null, null, { easing }).getTiming().easing!,
        ]),
      ),
    {
      opacity: motion['expressive.fast-effects'],
      scale: motion['expressive.fast-spatial'],
    },
  );
}

const FADE = Number.parseFloat(motion['expressive.fast-effects.duration']);
const GROWTH = Number.parseFloat(motion['expressive.fast-spatial.duration']);

describe('SM3: the opening', () => {
  for (const { width, left, right } of [
    { width: 1280, left: null, right: 1264 },
    { width: 400, left: 0, right: 400 },
  ]) {
    it(`should fade in and grow from its top edge, on tproc's springs, at ${width}px`, async () => {
      await withPage(
        await open({ context: { viewport: { width, height: 800 } } }),
        async (page) => {
          await holdOpening(page);
          await openPicker(page);

          const { durations, easings, start, middle, end } =
            await readOpening(page);

          expect(durations).toEqual({ opacity: FADE, scale: GROWTH });
          expect(easings).toEqual(await readExpectedEasings(page));
          expect(start.opacity).toBe('0');
          expect(start.height / end.height).toBeCloseTo(0.8, 3);
          expect(Number(middle.opacity)).toBeGreaterThan(0);
          expect(middle.height).toBeGreaterThan(start.height);
          expect(end.opacity).toBe('1');

          for (const { top } of [start, middle, end]) {
            expect(top).toBeCloseTo(64, 2);
          }

          const box = await readPopoverBox(page);

          expect(box.right).toBeCloseTo(right, 1);

          if (left !== null) {
            expect(box.left).toBe(left);
          }
        },
      );
    });
  }

  it('should set aria-expanded without waiting for the motion', async () => {
    await withPage(await open(), async (page) => {
      await holdOpening(page);
      await openPicker(page);
      await page.waitForFunction(() => window.__openingExpanded !== undefined);

      await expect(page.evaluate(() => window.__openingExpanded)).resolves.toBe(
        'true',
      );
    });
  });
});

describe('SM4: reduced motion', () => {
  it('should animate the opacity alone when it opens and when it closes', async () => {
    await withPage(
      await open({ context: { reducedMotion: 'reduce' } }),
      async (page) => {
        await holdOpening(page);
        await openPicker(page);

        const { durations, start, end } = await readOpening(page);

        expect(durations).toEqual({ opacity: FADE });
        expect(start.height).toBe(end.height);

        const { moving } = await holdClosing(page);

        // Where the engine keeps a closing popover, these keep it drawn.
        expect(
          moving.filter((name) => name !== 'display' && name !== 'overlay'),
        ).toEqual(ENGINE === 'chromium' ? ['opacity'] : []);
      },
    );
  });
});

describe('SM5: the closing', () => {
  it('should return the focus, set aria-expanded, take no press and open again without waiting for the motion', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await waitForMotion(page);

      const { left, top, right, bottom } = await readPopoverBox(page);

      await expect(holdClosing(page)).resolves.toMatchObject({
        expanded: 'false',
        focus: 'palette',
      });
      await expect(
        page.evaluate(
          ([x, y]) =>
            document.elementFromPoint(x, y)!.closest('#picker') === null,
          [(left + right) / 2, (top + bottom) / 2] as const,
        ),
      ).resolves.toBe(true);

      await openPicker(page);

      await expect
        .poll(() =>
          page.locator('mx-icon-button.palette').getAttribute('aria-expanded'),
        )
        .toBe('true');
      await waitForMotion(page);
      await expect(isOpen(page)).resolves.toBe(true);
    });
  });

  it.runIf(ENGINE === 'chromium')(
    'should be drawn in the top layer until its motion ends',
    async () => {
      await withPage(await open(), async (page) => {
        const clip = { x: 700, y: 72, width: 560, height: 200 };
        const closed = await page.screenshot({ clip });

        await openPicker(page);
        await waitForMotion(page);

        const { moving, overlay } = await holdClosing(page);

        expect(moving).toEqual(['display', 'opacity', 'overlay', 'scale']);
        expect(overlay).toBe('auto');
        expect(closed.equals(await page.screenshot({ clip }))).toBe(false);

        await page.evaluate(() => {
          for (const transition of document
            .querySelector('#picker')!
            .getAnimations()) {
            transition.finish();
          }
        });
        expect(closed.equals(await page.screenshot({ clip }))).toBe(true);
      });
    },
  );
});

const STARTING_TEXT = '#63A002 · Tonal spot';

describe('PK4: the controls show the state', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    it(`should show the starting selection with the system ${colorScheme}`, async () => {
      await withPage(await open({ context: { colorScheme } }), async (page) => {
        await openPicker(page);

        await expect(readControls(page)).resolves.toEqual({
          seed: STARTING_SEED,
          variant: STARTING_VARIANT,
          dark: colorScheme === 'dark',
          text: STARTING_TEXT,
        });
      });
    });
  }

  it("should show a stored theme's seed and variant", async () => {
    await withPage(
      await open({ entry: entryOf('violet', 'vibrant') }),
      async (page) => {
        await openPicker(page);

        await expect(readControls(page)).resolves.toEqual({
          seed: 'violet',
          variant: 'vibrant',
          dark: false,
          text: '#8A4DFF · Vibrant',
        });
      },
    );
  });
});

describe('PK5: recolor', () => {
  it('should recolor the page, store the entry and show the selection', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await chooseSeed(page, 'blue');
      await chooseVariant(page, 'expressive');

      const pairs = schemeOf('blue', 'expressive');

      await expect(readColors(page)).resolves.toEqual(
        expectedColors(pairs, 'light'),
      );
      await expect(readEntry(page)).resolves.toBe(
        entryOf('blue', 'expressive'),
      );
      await expect(readControls(page)).resolves.toMatchObject({
        seed: 'blue',
        variant: 'expressive',
        text: '#2F6BFF · Expressive',
      });

      await page.keyboard.press('Escape');
      await pressSchemeButton(page);

      await expect(readColors(page)).resolves.toEqual(
        expectedColors(pairs, 'dark'),
      );
    });
  });

  it('should keep the theme on the next page', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await chooseSeed(page, 'coral');
      await page.goto(`${server.url}roadmap/`);
      await waitForChrome(page);

      await expect(readColors(page)).resolves.toEqual(
        expectedColors(schemeOf('coral', STARTING_VARIANT), 'light'),
      );
    });
  });
});

describe('PK6: reset', () => {
  it("should remove the entry and give each role the export's value", async () => {
    await withPage(
      await open({ entry: entryOf('blue', 'vibrant') }),
      async (page) => {
        await openPicker(page);
        await chooseSeed(page, STARTING_SEED);
        await chooseVariant(page, STARTING_VARIANT);

        await expect(readEntry(page)).resolves.toBeNull();
        await expect(readPickedCSS(page)).resolves.toBe('');
        await expect(readColors(page)).resolves.toEqual(exportColors('light'));
      },
    );
  });
});

declare global {
  interface Window {
    /** The body's background at the first frame that has a body. */
    firstBackground?: string;
    /** The picked theme's `surface` on the root when the body is inserted. */
    surfaceAtBody?: string;
  }
}

/**
 * Records the body's background at the first animation frame that has a
 * body, the first frame that the visitor can see.
 */
function recordFirstBackground(): void {
  const read = (): void => {
    const body = document.querySelector('body');

    if (body) {
      window.firstBackground = getComputedStyle(body).backgroundColor;
    } else {
      requestAnimationFrame(read);
    }
  };

  requestAnimationFrame(read);
}

/**
 * Records the `surface` of the picked theme's rule for the root once the parser
 * has inserted the body, before the scripts that wait for the end of parsing.
 */
function recordSurfaceAtBody(styleId: string): void {
  const observer = new MutationObserver(() => {
    if (document.querySelector('body')) {
      const { sheet } = document.getElementById(styleId) as HTMLStyleElement;
      const [rule] = sheet!.cssRules;

      window.surfaceAtBody =
        (rule as CSSStyleRule | undefined)?.style.getPropertyValue(
          '--md-sys-color-surface',
        ) ?? '';
      observer.disconnect();
    }
  });

  observer.observe(document, { childList: true, subtree: true });
}

describe('PK7: theme before paint', () => {
  it("should draw the first frame with the stored theme's dark surface", async () => {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 800 },
      colorScheme: 'dark',
    });

    await withPage(page, async () => {
      const surface = data.roles.indexOf('surface');
      const [light, dark] = schemeOf('blue', 'vibrant')[surface]!;

      await page.addInitScript(
        ([key, value]) => {
          localStorage.setItem(key, value);
        },
        [THEME_KEY, entryOf('blue', 'vibrant')] as const,
      );
      await page.addInitScript(recordFirstBackground);
      await page.addInitScript(recordSurfaceAtBody, PICKED_THEME_ID);
      await page.goto(`${server.url}material-x/components/`);
      await page.waitForFunction(
        () => window.firstBackground && window.surfaceAtBody !== undefined,
      );

      await expect(page.evaluate(() => window.firstBackground)).resolves.toBe(
        toRGB(dark),
      );
      await expect(page.evaluate(() => window.surfaceAtBody)).resolves.toBe(
        `light-dark(${light},${dark})`,
      );
    });
  });
});

type StoredEntry = Readonly<{ colors: Readonly<Record<string, unknown>> }>;

/** Gives `change` the entry with the colors of Material X alone. */
function changeMaterialX(
  text: string,
  change: (entry: StoredEntry) => object,
): string {
  const { colors, ...entry } = JSON.parse(text) as StoredEntry;
  const { [MATERIAL_X.id]: own, ...others } = colors;
  const changed = change({
    ...entry,
    colors: own as StoredEntry['colors'],
  }) as StoredEntry;

  return JSON.stringify({
    ...changed,
    colors: { [MATERIAL_X.id]: changed.colors, ...others },
  });
}

/** Each change that makes the head's script refuse an entry, by its name. */
const BAD_ENTRIES: Readonly<Record<string, (entry: StoredEntry) => object>> = {
  'another version': (entry) => ({ ...entry, version: 'earlier' }),
  'a missing role': ({ colors: { surface: _, ...colors }, ...entry }) => ({
    ...entry,
    colors,
  }),
  // The names that remain are the build's roles in order, so only the count
  // of names refuses it.
  'a missing last role': ({ colors, ...entry }) => ({
    ...entry,
    colors: Object.fromEntries(Object.entries(colors).slice(0, -1)),
  }),
  'a value that is CSS': (entry) => ({
    ...entry,
    colors: {
      ...entry.colors,
      surface: ['red;} body{display:none', '#000000'],
    },
  }),
  // A comma-joined comparison would take the name for the two roles.
  'two roles in one name': ({ colors, ...entry }) => {
    const [[first, pair], [second], ...rest] = Object.entries(colors) as [
      [string, unknown],
      [string, unknown],
      ...Array<[string, unknown]>,
    ];

    return {
      ...entry,
      colors: Object.fromEntries([[`${first},${second}`, pair], ...rest]),
    };
  },
  'a name outside the roles': (entry) => ({
    ...entry,
    colors: { ...entry.colors, 'Surface;x': ['#000000', '#000000'] },
  }),
};

describe('PK8: the entry is checked', () => {
  for (const [name, change] of Object.entries(BAD_ENTRIES)) {
    it(`should refuse and remove an entry with ${name}`, async () => {
      const entry = changeMaterialX(entryOf('blue', 'vibrant'), change);

      await withPage(await open({ entry }), async (page) => {
        await expect(readPickedCSS(page)).resolves.toBe('');
        await expect(readEntry(page)).resolves.toBeNull();
        await expect(readColors(page)).resolves.toEqual(exportColors('light'));
      });
    });
  }

  it('should recolor the page for the visit when storage throws', async () => {
    await withPage(await open({ hasStorage: false }), async (page) => {
      await openPicker(page);
      await chooseSeed(page, 'blue');

      await expect(readColors(page)).resolves.toEqual(
        expectedColors(schemeOf('blue', STARTING_VARIANT), 'light'),
      );
    });
  });
});

function readDarkSwitch(page: Page): Promise<boolean> {
  return page
    .locator('#picker mx-switch')
    .evaluate((control: HTMLElementTagNameMap['mx-switch']) => control.checked);
}

describe('PK9: one scheme choice', () => {
  it("should choose the other scheme with the popover's switch, and show the choice in both controls", async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.locator('#picker mx-switch').click();

      await expect(
        page.evaluate(() => document.documentElement.dataset['scheme']),
      ).resolves.toBe('dark');
      await expect(readColors(page)).resolves.toEqual(exportColors('dark'));
      await expect(readDarkSwitch(page)).resolves.toBe(true);
      await expect(readSchemeButton(page)).resolves.toEqual(CHOOSES_LIGHT);

      await page.keyboard.press('Escape');
      await pressSchemeButton(page);

      await expect(readDarkSwitch(page)).resolves.toBe(false);
      await expect(readSchemeButton(page)).resolves.toEqual(CHOOSES_DARK);
      await expect(
        page.evaluate(() => document.documentElement.dataset['scheme']),
      ).resolves.toBeUndefined();
    });
  });
});

describe('PK10: swatches', () => {
  it("should be a radio group named 'Seed color' of radios named as the board labels them", async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);

      const group = page.getByRole('radiogroup', { name: 'Seed color' });

      await expect(
        group
          .getByRole('radio')
          .evaluateAll((radios) =>
            radios.map((radio) => radio.getAttribute('value')),
          ),
      ).resolves.toEqual(SEEDS.map(({ id }) => id));

      for (const { name, hex } of SEEDS) {
        // oxlint-disable-next-line no-await-in-loop -- one name at a time
        await expect(
          group
            .getByRole('radio', { name: `${name} seed ${hex}`, exact: true })
            .count(),
        ).resolves.toBe(1);
      }
    });
  });

  it('should select the next swatch with an arrow key and recolor the page', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.keyboard.press('ArrowRight');

      await expect(readControls(page)).resolves.toMatchObject({ seed: 'blue' });
      await expect(readColors(page)).resolves.toEqual(
        expectedColors(schemeOf('blue', STARTING_VARIANT), 'light'),
      );
    });
  });

  // Chromium and Firefox match `:focus-visible` on the radio after the arrow
  // key, and WebKit doesn't, so the picker's `.keyed` draws the ring there:
  // without it the row fails in WebKit alone.
  it('should draw a focus ring on an element that is not clipped', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.keyboard.press('ArrowRight');

      // The label draws the ring, and the shape, which is clipped, doesn't.
      const ring = await page
        .locator('#picker input[value="blue"]')
        .evaluate((radio) => {
          const read = (element: Element) => {
            const { outlineStyle, outlineWidth, clipPath } =
              getComputedStyle(element);

            return { outlineStyle, outlineWidth, clipPath };
          };

          return {
            focused: document.activeElement === radio,
            label: read(radio.closest('label')!),
            shape: read(radio.parentElement!.querySelector('.shape')!),
          };
        });

      expect(ring).toEqual({
        focused: true,
        label: { outlineStyle: 'solid', outlineWidth: '3px', clipPath: 'none' },
        shape: {
          outlineStyle: 'none',
          outlineWidth: expect.any(String),
          clipPath: expect.stringMatching(/^polygon\(/u),
        },
      });
    });
  });

  // The opening's `toggle` is dispatched in a task after the popover is shown,
  // so a key can come before it. The row dispatches the key as the opening
  // focuses the swatch, which is always before that task. A dispatched key moves
  // no focus, so the ring is the focused swatch's.
  it("should keep the ring of an arrow key that comes before the opening's toggle", async () => {
    await withPage(await open(), async (page) => {
      await page.locator('#picker').evaluate((popover) => {
        popover.addEventListener(
          'focusin',
          ({ target }) => {
            target!.dispatchEvent(
              new KeyboardEvent('keydown', {
                key: 'ArrowRight',
                bubbles: true,
              }),
            );
          },
          { once: true },
        );
      });
      await openPicker(page);
      // The opening's `toggle` sets the attribute.
      await expect
        .poll(() =>
          page.locator('mx-icon-button.palette').getAttribute('aria-expanded'),
        )
        .toBe('true');

      await expect(
        page
          .locator(`#picker input[value="${STARTING_SEED}"]`)
          .evaluate((radio) => [
            document.activeElement === radio,
            getComputedStyle(radio.closest('label')!).outlineStyle,
          ]),
      ).resolves.toEqual([true, 'solid']);
    });
  });

  // After a press outside and a press of the palette icon, the swatch that the
  // opening focuses has the engine's ring alone: an arrow key in the earlier
  // opening doesn't give it one.
  it('should draw a ring on a swatch that a reopening after a press focuses only where it matches :focus-visible', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.keyboard.press('ArrowRight');
      await page.locator('.components-intro').click();
      await expect(isOpen(page)).resolves.toBe(false);
      await openPicker(page);

      const swatch = await page
        .locator('#picker input[value="blue"]')
        .evaluate((radio) => ({
          focused: document.activeElement === radio,
          focusVisible: radio.matches(':focus-visible'),
          outlineStyle: getComputedStyle(radio.closest('label')!).outlineStyle,
        }));

      expect(swatch).toEqual({
        focused: true,
        focusVisible: swatch.focusVisible,
        outlineStyle: swatch.focusVisible ? 'solid' : 'none',
      });
    });
  });

  it('should draw no focus ring on a swatch that a pointer chooses after an arrow key', async () => {
    await withPage(await open(), async (page) => {
      await openPicker(page);
      await page.keyboard.press('ArrowRight');
      await chooseSeed(page, 'violet');

      await expect(
        page
          .locator('#picker input[value="violet"]')
          .evaluate((radio) => [
            document.activeElement === radio,
            getComputedStyle(radio.closest('label')!).outlineStyle,
          ]),
      ).resolves.toEqual([true, 'none']);
    });
  });
});

function readPaletteBox(page: Page): Promise<readonly number[]> {
  return page.locator('mx-icon-button.palette').evaluate((element) => {
    const drawn =
      getComputedStyle(element).display === 'contents'
        ? [...element.shadowRoot!.children].find(
            ({ localName }) => localName !== 'style',
          )!
        : element;
    const { left, top, right, bottom } = drawn.getBoundingClientRect();

    return [left, top, right, bottom].map((edge) => Math.round(edge));
  });
}

/** The palette icon's box with scripts disabled, and once defined. */
async function readPaletteBoxes(
  width: number,
): Promise<readonly [readonly number[], readonly number[]]> {
  const viewport = { width, height: 800 };
  const before = await openPage(browser, {
    javaScriptEnabled: false,
    viewport,
  });
  const after = await open({ context: { viewport } });

  try {
    await before.goto(`${server.url}material-x/components/`);
    await waitForFonts(before);

    return await Promise.all([readPaletteBox(before), readPaletteBox(after)]);
  } finally {
    await Promise.all([before.context().close(), after.context().close()]);
  }
}

describe('PK11: no shift', () => {
  for (const width of [599, 700, 1280]) {
    it(`should keep the palette icon's box on upgrade at ${width}px`, async () => {
      const [boxBefore, boxAfter] = await readPaletteBoxes(width);

      expect(boxAfter[2]! - boxAfter[0]!).toBeGreaterThan(0);
      expect(
        boxAfter.every(
          (edge, index) => Math.abs(edge - boxBefore[index]!) <= 1,
        ),
      ).toBe(true);
    });
  }
});

/** The controls in `root`, which the popover or Home's bar is. */
function readControlsOf(page: Page, root: string): Promise<Controls> {
  return page.locator(root).evaluate((controls) => ({
    seed: controls.querySelector<HTMLInputElement>('.seeds input:checked')
      ?.value,
    variant: controls
      .querySelector('mx-connected-button-group')!
      .getAttribute('value'),
    dark: controls.querySelector('mx-switch')!.hasAttribute('checked'),
    text: controls.querySelector('.selection')!.textContent,
  }));
}

const BAR = '.recolor';

/** What Home's bar shows as a frame begins, and what runs in it. */
type Frame = Readonly<{
  /** Whether each element of the bar's controls is defined. */
  isDefined: boolean;
  seeds: readonly string[];
  variants: readonly string[];
  schemes: readonly string[];
  texts: readonly string[];
  animations: readonly string[];
}>;

declare global {
  interface Window {
    /** The frames that draw the bar's controls. */
    __frames?: readonly Frame[];
    /** The count of frames with controls that aren't displayed. */
    __undisplayed?: number;
  }
}

/** Whether a file of the picker is `path`. */
function isPickerFile(path: string): boolean {
  return path === 'schemes.json' || /\/picker\.[^/]*\.js$/u.test(path);
}

describe("PK12: Home's bar", () => {
  it("should have the popover's controls", async () => {
    await withPage(await open({ path: 'material-x/' }), async (page) => {
      await openPicker(page);

      const [bar, popover] = await Promise.all(
        [BAR, '#picker'].map((root) =>
          page
            .locator(`${root} .controls`)
            .evaluate((controls) =>
              [
                ...controls.querySelectorAll('[aria-label], mx-switch-button'),
              ].map((control) => [
                control.localName,
                control.getAttribute('aria-label') ??
                  control.textContent.trim(),
              ]),
            ),
        ),
      );

      expect(bar).not.toEqual([]);
      expect(bar).toEqual(popover);
    });
  });

  it("should show a change in the bar in the popover and in the page's colors", async () => {
    await withPage(await open({ path: 'material-x/' }), async (page) => {
      await page.locator(`${BAR} input[value="coral"]`).click();
      await page.locator(`${BAR} mx-switch-button[value="vibrant"]`).click();
      await page.locator(`${BAR} mx-switch`).click();

      const expected = {
        seed: 'coral',
        variant: 'vibrant',
        dark: true,
        text: '#F0553C · Vibrant',
      };

      await expect(readControlsOf(page, BAR)).resolves.toEqual(expected);
      await expect
        .poll(() => readColors(page))
        .toEqual(expectedColors(schemeOf('coral', 'vibrant'), 'dark'));
      await expect(readEntry(page)).resolves.toBe(entryOf('coral', 'vibrant'));
      await openPicker(page);
      await expect(readControlsOf(page, '#picker')).resolves.toEqual(expected);
    });
  });

  it('should show a change in the popover in the bar', async () => {
    await withPage(await open({ path: 'material-x/' }), async (page) => {
      await openPicker(page);
      await chooseSeed(page, 'violet');
      await chooseVariant(page, 'expressive');
      await page.locator('#picker mx-switch').click();

      await expect(readControlsOf(page, BAR)).resolves.toEqual({
        seed: 'violet',
        variant: 'expressive',
        dark: true,
        text: '#8A4DFF · Expressive',
      });
    });
  });

  /**
   * Home in the dark scheme with a stored theme, from `address`. Held, no
   * module runs, so the page keeps the state that its HTML and its inline
   * scripts give it.
   */
  const openStored = async (
    address: string,
    isHeld: boolean,
    prepare?: (page: Page) => Promise<void>,
  ): Promise<Page> => {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
      colorScheme: 'dark',
    });

    await page.route('**/*', async (route) => {
      const { origin, pathname } = new URL(route.request().url());
      await (origin !== new URL(address).origin ||
      (isHeld && pathname.endsWith('.js'))
        ? route.abort()
        : route.continue());
    });
    await page.addInitScript(
      ([key, value]) => {
        localStorage.setItem(key, value);
      },
      [THEME_KEY, entryOf('violet', 'vibrant')] as const,
    );
    await prepare?.(page);
    await page.goto(address);
    return page;
  };

  /** Records each frame that draws the bar's controls, from the first. */
  const recordFrames = async (page: Page): Promise<void> => {
    await page.addInitScript(
      `window.__readAnimations = ${readAnimations.toString()}`,
    );
    await page.addInitScript((selector) => {
      const frames: Frame[] = [];
      window.__frames = frames;
      window.__undisplayed = 0;

      const read = () => {
        const bar = document.querySelector(selector);
        const controls = bar?.querySelector('.controls');

        if (window.__isWaiting!()) {
          requestAnimationFrame(read);
          return;
        }

        if (controls && !controls.checkVisibility()) {
          window.__undisplayed! += 1;
        } else if (bar && controls) {
          frames.push({
            isDefined: !controls.querySelector(':not(:defined)'),
            seeds: [
              ...controls.querySelectorAll<HTMLInputElement>(
                '.seeds input:checked',
              ),
            ].map(({ value }) => value),
            variants: [
              ...controls.querySelectorAll('mx-switch-button[checked]'),
            ].map((member) => member.getAttribute('value')!),
            schemes: [...controls.querySelectorAll('mx-switch')].map((scheme) =>
              scheme.hasAttribute('checked') ? 'dark' : 'light',
            ),
            texts: [...controls.querySelectorAll('.selection')].map(
              ({ textContent }) => textContent.trim(),
            ),
            animations: window.__readAnimations!(bar),
          });
        }

        requestAnimationFrame(read);
      };

      requestAnimationFrame(read);
    }, BAR);
  };

  /** The frames recorded so far that differ, in the order of their first. */
  const readFrames = async (page: Page): Promise<readonly Frame[]> => {
    const frames = await page.evaluate(() =>
      window.__frames!.map((frame) => JSON.stringify(frame)),
    );

    return [...new Set(frames)].map((frame) => JSON.parse(frame) as Frame);
  };

  /** The seeds that the recorded frames mark, in order, without repeats. */
  const readMarks = async (
    page: Page,
  ): Promise<ReadonlyArray<Pick<Frame, 'isDefined' | 'seeds'>>> => {
    const marks = await page.evaluate(() =>
      window.__frames!.map(({ isDefined, seeds }) =>
        JSON.stringify({ isDefined, seeds }),
      ),
    );

    return marks
      .filter((mark, index) => mark !== marks[index - 1])
      .map((mark) => JSON.parse(mark) as Frame);
  };

  /** A frame that draws the stored selection, whole and at rest. */
  const STORED_FRAME: Omit<Frame, 'isDefined'> = {
    seeds: ['violet'],
    variants: ['vibrant'],
    schemes: ['dark'],
    texts: ['#8A4DFF · Vibrant'],
    animations: [],
  };

  it("should show a stored theme's selection and the dark scheme before its elements are defined, as it draws them once defined", async () => {
    const readBar = async (isHeld: boolean): Promise<Buffer> => {
      const page = await openStored(server.url, isHeld);

      try {
        await (isHeld ? waitForFonts(page) : waitForChrome(page));

        await expect(readControlsOf(page, BAR)).resolves.toEqual({
          seed: 'violet',
          variant: 'vibrant',
          dark: true,
          text: '#8A4DFF · Vibrant',
        });

        return await page.locator(BAR).screenshot();
      } finally {
        await page.context().close();
      }
    };

    const [held, defined] = [await readBar(true), await readBar(false)];

    expect(held.equals(defined)).toBe(true);
  });

  it('should show them in each frame that draws a control, with no transition, while the page arrives in parts', async () => {
    const opened = Promise.withResolvers<Page>();
    // A part ends after each control and after the bar, so that the engine
    // draws between them. The page has no `<link rel="expect">`, with which an
    // engine that supports it draws none of those frames: the row reads the
    // bar's frames as an engine without the link draws them, and as WebKit
    // draws them once a stall passes its limit on the block.
    const arriving = await serveSite(DIST, undefined, {
      isWithoutExpect: true,
      splitPage: (html) => {
        const start = html.indexOf(
          '<div class="controls"',
          html.indexOf('<section class="recolor"'),
        );
        const end = html.indexOf('</section>', start);

        return [
          ...html
            .slice(start, end)
            .matchAll(
              /<(?:input|mx-connected-button-group|mx-switch)\b[^>]*>|<\/(?:label|mx-switch-button|p)>/gu,
            ),
        ]
          .map(({ 0: { length }, index }) => start + index + length)
          .concat(end + '</section>'.length);
      },
      // The first part ends inside the controls, and the next one waits for a
      // frame of it, however late the engine parses it and has the fonts.
      pause: async (part) => {
        const page = await opened.promise;

        await (part === 0
          ? page.waitForFunction(
              () =>
                window.__frames &&
                (window.__undisplayed! > 0 || window.__frames.length > 0),
            )
          : page.waitForTimeout(40));
      },
    });

    try {
      // The page itself, because the server also splits the redirect at `/`.
      const page = await openStored(
        `${arriving.url}material-x/`,
        true,
        async (created) => {
          await recordFrames(created);
          opened.resolve(created);
        },
      );

      try {
        await page.waitForFunction(() => window.__frames!.length > 0);
        // Each frame has the whole selection, so none has only a part of it.
        await expect(readFrames(page)).resolves.toEqual([
          { isDefined: false, ...STORED_FRAME },
        ]);
        // The engine drew frames while it had only a part of the controls.
        await expect(
          page.evaluate(() => window.__undisplayed),
        ).resolves.toBeGreaterThan(0);
      } finally {
        await page.context().close();
      }
    } finally {
      await arriving.close();
    }
  });

  it('should show them in each frame that draws a control, with no transition, while its elements upgrade', async () => {
    const page = await openStored(server.url, false, async (opened) => {
      await recordFrames(opened);
      // No module arrives until a frame has drawn the controls.
      await opened.route('**/*.js', async (route) => {
        await opened.waitForFunction(() => window.__frames!.length > 0);
        await route.fallback();
      });
    });

    try {
      await waitForChrome(page);
      // Past the transitions that a change in the upgrade would start.
      await page.waitForTimeout(500);

      // Both kinds of frame, so the row read the upgrade from before it to
      // after it.
      await expect(readFrames(page)).resolves.toEqual([
        { isDefined: false, ...STORED_FRAME },
        { isDefined: true, ...STORED_FRAME },
      ]);
    } finally {
      await page.context().close();
    }
  });

  it('should take a seed pressed before its elements upgrade as a pick, and mark no other from the press on', async () => {
    const page = await openStored(server.url, false, async (opened) => {
      await recordFrames(opened);

      const press = async () => {
        await opened.waitForFunction(() => window.__frames!.length > 0);
        await opened.locator(`${BAR} input[value="blue"]`).click();
        await opened.waitForFunction(() =>
          window.__frames!.some(({ seeds }) => seeds.includes('blue')),
        );
      };
      let pressed: Promise<void> | undefined;

      // No module arrives until a frame has drawn the press.
      await opened.route('**/*.js', async (route) => {
        pressed ??= press();
        await pressed;
        await route.fallback();
      });
    });

    try {
      await expect
        .poll(() => readColors(page))
        .toEqual(expectedColors(schemeOf('blue', 'vibrant'), 'dark'));
      await page.waitForTimeout(500);

      await expect(readMarks(page)).resolves.toEqual([
        { isDefined: false, seeds: ['violet'] },
        { isDefined: false, seeds: ['blue'] },
        { isDefined: true, seeds: ['blue'] },
      ]);

      const expected = {
        seed: 'blue',
        variant: 'vibrant',
        dark: true,
        text: '#2F6BFF · Vibrant',
      };

      await expect(readControlsOf(page, BAR)).resolves.toEqual(expected);
      await expect(readEntry(page)).resolves.toBe(entryOf('blue', 'vibrant'));
      await openPicker(page);
      await expect(readControlsOf(page, '#picker')).resolves.toEqual(expected);
    } finally {
      await page.context().close();
    }
  });

  it('should pick a seed whose press begins before its elements upgrade and ends after it', async () => {
    const page = await openStored(server.url, false, async (opened) => {
      const press = async () => {
        await opened.locator(`${BAR} input[value="blue"]`).hover();
        await opened.mouse.down();
      };
      let pressed: Promise<void> | undefined;

      // No module arrives until the press has begun.
      await opened.route('**/*.js', async (route) => {
        pressed ??= press();
        await pressed;
        await route.fallback();
      });
    });

    try {
      await waitForChrome(page);
      await page.waitForFunction(
        (bar) => !document.querySelector(`${bar} :not(:defined)`),
        BAR,
      );
      await expect(readControlsOf(page, BAR)).resolves.toMatchObject({
        seed: 'violet',
      });

      await page.mouse.up();

      await expect
        .poll(() => readControlsOf(page, BAR))
        .toEqual({
          seed: 'blue',
          variant: 'vibrant',
          dark: true,
          text: '#2F6BFF · Vibrant',
        });
      await expect
        .poll(() => readColors(page))
        .toEqual(expectedColors(schemeOf('blue', 'vibrant'), 'dark'));
    } finally {
      await page.context().close();
    }
  });

  /**
   * Picks Blue in Home's bar and then `seed` on another page, and reads the
   * bar once Home is back by `way`. Blue is the state that the browser could
   * restore.
   */
  const expectPageSeed = async (
    way: 'a step back' | 'a reload',
    seed: string,
  ): Promise<void> => {
    const home = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
      colorScheme: 'light',
    });

    await withPage(home, async (page) => {
      const blue = page.locator(`${BAR} input[value="blue"]`);
      const blueEntry = entryOf('blue', STARTING_VARIANT);
      const entry =
        seed === STARTING_SEED ? null : entryOf(seed, STARTING_VARIANT);

      await recordFrames(page);
      await page.goto(`${server.url}material-x/`);
      await waitForChrome(page);
      await blue.click();
      await expect.poll(() => readEntry(page)).toBe(blueEntry);

      const elsewhere =
        way === 'a step back' ? page : await page.context().newPage();

      await elsewhere.goto(`${server.url}material-x/components/`);
      await waitForChrome(elsewhere);
      await openPicker(elsewhere);
      await chooseSeed(elsewhere, seed);
      await expect.poll(() => readEntry(elsewhere)).toBe(entry);

      // No module arrives until a frame has drawn the controls.
      await page.route('**/*.js', async (route) => {
        await page.waitForFunction(() => window.__frames!.length > 0);
        await route.fallback();
      });

      // Each resolves after the page's `load` event.
      if (way === 'a step back') {
        await page.goBack();
      } else {
        await elsewhere.close();
        await page.reload();
      }

      await waitForChrome(page);
      // An engine can restore a control's state after the page has loaded.
      await page.waitForTimeout(500);

      await expect(readMarks(page)).resolves.toEqual([
        { isDefined: false, seeds: [seed] },
        { isDefined: true, seeds: [seed] },
      ]);
      await expect(readEntry(page)).resolves.toBe(entry);

      await blue.click();
      await expect
        .poll(() => readColors(page))
        .toEqual(expectedColors(schemeOf('blue', STARTING_VARIANT), 'light'));
      await expect(readEntry(page)).resolves.toBe(blueEntry);
    });
  };

  for (const way of ['a step back', 'a reload'] as const) {
    for (const [name, seed] of [
      ['another seed', 'coral'],
      ['the starting seed', STARTING_SEED],
    ] as const) {
      it(`should mark the page's seed alone after ${way} when ${name} was picked elsewhere, and pick the earlier one with one press`, async () => {
        await expectPageSeed(way, seed);
        // Three picks, each on a page that has to load the picker's files.
      }, 90_000);
    }
  }

  /**
   * Loads Home with `stored`, or with no theme, while another tab stores
   * Coral with `otherVariant` and the dark choice. The other tab stores them
   * between the head's script and the bar's, so the modules run later too.
   */
  const expectPageSelection = async (
    stored: readonly [seed: string, variant: string] | null,
    otherVariant: string,
  ): Promise<void> => {
    const [seed, variant] = stored ?? [STARTING_SEED, STARTING_VARIANT];
    const otherEntry = entryOf('coral', otherVariant);
    const isOtherStored = Promise.withResolvers<null>();
    const held = await serveSite(DIST, undefined, {
      splitPage: (html) => [html.indexOf('<section class="recolor"')],
      pause: async (part) => {
        if (part === 0) {
          await isOtherStored.promise;
        }
      },
    });

    try {
      const home = await openPage(browser, {
        viewport: { width: 1280, height: 900 },
        colorScheme: 'light',
      });

      await withPage(home, async (page) => {
        await recordFrames(page);

        if (stored) {
          await page.addInitScript(
            ([key, value]) => {
              localStorage.setItem(key, value);
            },
            [THEME_KEY, entryOf(seed, variant)] as const,
          );
        }

        // No module arrives until a frame has drawn the controls.
        await page.route('**/*.js', async (route) => {
          await page.waitForFunction(() => window.__frames!.length > 0);
          await route.fallback();
        });
        await page.goto(`${held.url}material-x/`, { waitUntil: 'commit' });
        // Not at each frame, the default: the page's `<link rel="expect">` keeps
        // Chromium from running one until the footer has arrived.
        await page.waitForFunction(
          () => document.querySelector('main'),
          undefined,
          { polling: 100 },
        );
        await expect(page.locator(BAR).count()).resolves.toBe(0);

        const other = await page.context().newPage();

        // Any document of the origin shares the storage, and this one makes no
        // request that the row counts.
        await other.goto(`${held.url}llms.txt`);
        await other.evaluate(
          ([themeKey, theirTheme, schemeKeyName]) => {
            localStorage.setItem(themeKey, theirTheme);
            localStorage.setItem(schemeKeyName, 'dark');
          },
          [THEME_KEY, otherEntry, SCHEME_KEY] as const,
        );
        await other.close();
        isOtherStored.resolve(null);

        await waitForChrome(page);
        await page.waitForFunction(() =>
          window.__frames!.some(({ isDefined }) => isDefined),
        );
        await page.waitForTimeout(500);

        const frame: Omit<Frame, 'isDefined'> = {
          seeds: [seed],
          variants: [variant],
          schemes: ['light'],
          texts: [
            `${SEEDS.find(({ id }) => id === seed)!.hex} · ${VARIANTS.find(({ id }) => id === variant)!.label}`,
          ],
          animations: [],
        };

        await expect(readFrames(page)).resolves.toEqual([
          { isDefined: false, ...frame },
          { isDefined: true, ...frame },
        ]);
        await expect(readColors(page)).resolves.toEqual(
          expectedColors(schemeOf(seed, variant), 'light'),
        );
        await expect(readEntry(page)).resolves.toBe(otherEntry);
        await expect(
          page.evaluate((key) => localStorage.getItem(key), SCHEME_KEY),
        ).resolves.toBe('dark');
        expect(held.requests.filter(isPickerFile)).toEqual([]);

        // The page is light, so this press changes its scheme, and nothing else.
        await page.locator(`${BAR} mx-switch`).click();
        await page.waitForTimeout(500);

        const drawn = (await page.evaluate(() => window.__frames!)).map(
          ({ seeds, variants, texts }) => ({ seeds, variants, texts }),
        );

        expect([...new Set(drawn.map((each) => JSON.stringify(each)))]).toEqual(
          [
            JSON.stringify({
              seeds: frame.seeds,
              variants: frame.variants,
              texts: frame.texts,
            }),
          ],
        );
        await expect(readControlsOf(page, BAR)).resolves.toMatchObject({
          dark: true,
        });
        await expect(readColors(page)).resolves.toEqual(
          expectedColors(schemeOf(seed, variant), 'dark'),
        );
        await expect(readEntry(page)).resolves.toBe(otherEntry);
        await expect(
          page.evaluate((key) => localStorage.getItem(key), SCHEME_KEY),
        ).resolves.toBe('dark');
        expect(held.requests.filter(isPickerFile)).toEqual([]);

        // The first press that loads the picker's files.
        await page.locator(`${BAR} input[value="coral"]`).click();
        await expect
          .poll(() => readColors(page))
          .toEqual(expectedColors(schemeOf('coral', variant), 'dark'));
        await expect(readEntry(page)).resolves.toBe(entryOf('coral', variant));
      });
    } finally {
      await held.close();
    }
  };

  for (const [name, stored, otherVariant] of [
    ['a stored theme', ['violet', 'vibrant'], 'expressive'],
    ['no stored theme', null, STARTING_VARIANT],
  ] as const) {
    it(`should show the page's selection and scheme when another tab stores its own while Home loads with ${name}, keep the theme on a press on Dark, and pick that tab's seed with one press`, async () => {
      await expectPageSelection(stored, otherVariant);
    });
  }

  it('should draw the check on the selected swatch alone', async () => {
    await withPage(await open({ path: 'material-x/' }), async (page) => {
      const whites = await Promise.all(
        (await page.locator(`${BAR} .swatch`).all()).map(async (swatch) => {
          // The center, where the check is and the shape has one color.
          const { x, y } = (await swatch.boundingBox())!;
          const { data } = PNG.sync.read(
            await page.screenshot({
              clip: { x: x + 14, y: y + 14, width: 20, height: 20 },
            }),
          );

          return data.some(
            (_, index) =>
              index % 4 === 0 &&
              data.subarray(index, index + 3).every((value) => value > 240),
          );
        }),
      );

      expect(whites).toEqual([true, false, false, false]);
    });
  });
});

describe('HM9: the recolor bar loads nothing before its first pick', () => {
  /** Presses the switch, and then `control`, which picks `seed` and `variant`. */
  const expectFirstPick = async (
    control: string,
    seed: string,
    variant: string,
  ): Promise<void> => {
    const start = server.requests.length;
    const readRequests = () =>
      server.requests.slice(start).filter(isPickerFile).length;

    await withPage(await open({ path: 'material-x/' }), async (page) => {
      await waitForEarlyLoads(page);
      expect(readRequests()).toBe(0);

      await page.locator(`${BAR} mx-switch`).click();
      await expect
        .poll(() => readColors(page))
        .toEqual(
          expectedColors(schemeOf(STARTING_SEED, STARTING_VARIANT), 'dark'),
        );
      await page.waitForTimeout(500);
      expect(readRequests()).toBe(0);

      await page.locator(`${BAR} ${control}`).click();
      await expect
        .poll(() => readColors(page))
        .toEqual(expectedColors(schemeOf(seed, variant), 'dark'));
      expect(readRequests()).toBe(2);
    });
  };

  for (const [name, control, seed, variant] of [
    ['seed', 'input[value="blue"]', 'blue', STARTING_VARIANT],
    ['variant', 'mx-switch-button[value="vibrant"]', STARTING_SEED, 'vibrant'],
  ] as const) {
    it(`should request neither the picker's script nor the schemes on load and on a press on Dark, and then both on the first pick, of a ${name}`, async () => {
      await expectFirstPick(control, seed, variant);
    });
  }

  it('should request neither with a stored theme', async () => {
    const start = server.requests.length;

    await withPage(
      await open({ path: 'material-x/', entry: entryOf('violet', 'vibrant') }),
      async (page) => {
        await waitForEarlyLoads(page);

        await expect(readControlsOf(page, BAR)).resolves.toMatchObject({
          seed: 'violet',
          variant: 'vibrant',
        });
        expect(server.requests.slice(start).filter(isPickerFile)).toEqual([]);
      },
    );
  });
});

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(ENGINE === 'webkit')(
  '#1042: the swatches in forced colors',
  () => {
    /** Home with forced colors on, and with the popover open. */
    const openForced = async (colorScheme: Mode): Promise<Page> => {
      const page = await open({
        path: 'material-x/',
        context: { colorScheme, forcedColors: 'active' },
      });

      await openPicker(page);
      await expect(
        page.evaluate(() => matchMedia('(forced-colors: active)').matches),
      ).resolves.toBe(true);
      return page;
    };

    const readSwatches = (page: Page, root: string) =>
      page.locator(`${root} .swatch`).evaluateAll((swatches) =>
        swatches.map((swatch) => {
          const check = getComputedStyle(swatch.querySelector('mx-icon')!);

          return {
            shape: getComputedStyle(swatch.querySelector('.shape')!)
              .backgroundColor,
            check: check.visibility === 'visible' ? check.color : null,
          };
        }),
      );

    for (const colorScheme of ['light', 'dark'] as const) {
      // An engine paints the page's background behind text in forced colors,
      // which no computed value shows, so the row reads the drawing.
      it(`should draw each seed's color around its check in the ${colorScheme} scheme`, async () => {
        const context = { colorScheme, forcedColors: 'active' } as const;

        await withPage(
          await open({ path: 'material-x/', context }),
          async (page) => {
            const swatches = await page.locator(`${BAR} .swatch`).all();

            for (const [index, swatch] of swatches.entries()) {
              // A point in the check's box that the check leaves empty.
              // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
              const { x, y } = (await swatch.boundingBox())!;
              const { data: pixel } = PNG.sync.read(
                // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
                await page.screenshot({
                  clip: { x: x + 14, y: y + 14, width: 1, height: 1 },
                }),
              );

              expect(`rgb(${[...pixel.subarray(0, 3)].join(', ')})`).toBe(
                toRGB(SEEDS[index]!.hex),
              );
            }

            // A screenshot can turn the emulation off.
            await expect(
              page.evaluate(
                () => matchMedia('(forced-colors: active)').matches,
              ),
            ).resolves.toBe(true);
            expect(swatches).toHaveLength(SEEDS.length);
          },
        );
      });

      for (const [name, root] of [
        ["Home's bar", BAR],
        ['the popover', '#picker'],
      ] as const) {
        it(`should draw only the visitor's background around the seed's color on each swatch of ${name} in the ${colorScheme} scheme`, async () => {
          const context = {
            colorScheme,
            forcedColors: 'active',
            deviceScaleFactor: SWATCH_SCALE,
          } as const;

          await withPage(
            await open({ path: 'material-x/', context }),
            async (page) => {
              if (root === '#picker') {
                await openPicker(page);
                await waitForMotion(page);
              }

              await page.mouse.move(2, 2);
              const background = await page.evaluate(() => {
                const probe = document.createElement('div');

                probe.style.backgroundColor = 'Canvas';
                document.body.append(probe);
                const color = getComputedStyle(probe).backgroundColor;

                probe.remove();
                return color;
              });
              const drawn: Array<ReadonlySet<string>> = [];

              for (const swatch of await page
                .locator(`${root} .swatch`)
                .all()) {
                // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
                drawn.push(await readFlatColors(page, swatch));
              }

              // A screenshot can turn the emulation off.
              await expect(
                page.evaluate(
                  () => matchMedia('(forced-colors: active)').matches,
                ),
              ).resolves.toBe(true);
              expect(drawn).toEqual(
                SEEDS.map(({ hex }) => new Set([background, toRGB(hex)])),
              );
            },
          );
        });

        it(`should show each swatch of ${name} in its seed's color in the ${colorScheme} scheme`, async () => {
          await withPage(await openForced(colorScheme), async (page) => {
            const swatches = await readSwatches(page, root);

            expect(swatches.map(({ shape }) => shape)).toEqual(
              SEEDS.map(({ hex }) => toRGB(hex)),
            );
          });
        });

        it(`should show the check of ${name} on the chosen swatch alone, at 3:1 or more with each seed, in the ${colorScheme} scheme`, async () => {
          await withPage(await openForced(colorScheme), async (page) => {
            for (const { id, hex } of SEEDS) {
              // oxlint-disable-next-line no-await-in-loop -- one pick at a time
              await page.locator(`${root} input[value="${id}"]`).click();
              // oxlint-disable-next-line no-await-in-loop -- one pick at a time
              const checks = (await readSwatches(page, root)).map(
                ({ check }) => check,
              );

              expect(checks.map((check) => check !== null)).toEqual(
                SEEDS.map((seed) => seed.id === id),
              );
              expect(
                contrast(
                  checks.find((check) => check !== null)!,
                  toRGB(hex),
                ),
              ).toBeGreaterThanOrEqual(3);
            }
          });
        });
      }
    }
  },
);

type State = 'rest' | 'hover' | 'pressed' | 'focus';

type Tick = Readonly<{
  /** The color drawn beside the tick, in its box. */
  under: string;
  /** The tick's contrast with that color. */
  ratio: number;
}>;

describe('#1057: the tick of the chosen swatch in each state', () => {
  /**
   * The tick as `swatch` draws it. No computed value has the state layer over
   * the seed, so this reads the pixels.
   */
  const readTick = async (page: Page, swatch: Locator): Promise<Tick> => {
    const { x, y } = (await swatch.boundingBox())!;
    const { data: pixels } = PNG.sync.read(
      await page.screenshot({
        clip: { x: x + 14, y: y + 14, width: 20, height: 20 },
      }),
    );
    const colors = Array.from(
      { length: pixels.length / 4 },
      (_, index) =>
        `rgb(${[...pixels.subarray(index * 4, index * 4 + 3)].join(', ')})`,
    );
    // The tick leaves the corner of its box empty, and the pixels that it
    // covers whole differ most from that corner.
    const under = colors[0]!;

    return {
      under,
      ratio: Math.max(...colors.map((color) => contrast(color, under))),
    };
  };

  /** Chooses the seed of `swatch`, and reads its tick in each state. */
  const readStates = async (
    page: Page,
    swatch: Locator,
  ): Promise<Readonly<Record<State, Tick>>> => {
    const radio = swatch.locator('input');

    await radio.click();
    await radio.blur();
    await page.mouse.move(2, 2);
    const rest = await readTick(page, swatch);

    await swatch.hover();
    const hover = await readTick(page, swatch);

    await page.mouse.down();
    const pressed = await readTick(page, swatch);

    await page.mouse.up();
    await page.mouse.move(2, 2);
    // The arrow keys choose the seed beside this one, and then this one again.
    // In WebKit they don't go from the last seed to the first or back.
    const isFirst = (await radio.getAttribute('value')) === SEEDS[0]!.id;

    await radio.focus();
    await page.keyboard.press(isFirst ? 'ArrowRight' : 'ArrowLeft');
    await page.keyboard.press(isFirst ? 'ArrowLeft' : 'ArrowRight');
    const focus = await readTick(page, swatch);

    return { rest, hover, pressed, focus };
  };

  // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
  const forcedModes =
    ENGINE === 'webkit' ? (['none'] as const) : (['none', 'active'] as const);

  for (const forcedColors of forcedModes) {
    for (const colorScheme of ['light', 'dark'] as const) {
      for (const [name, root] of [
        ["Home's bar", BAR],
        ['the popover', '#picker'],
      ] as const) {
        it(`should be at 3:1 or more with what is drawn under it, and each state should draw its layer, in ${name} in the ${colorScheme} scheme with forced colors ${forcedColors}`, async () => {
          const context = { colorScheme, forcedColors } as const;

          await withPage(
            await open({ path: 'material-x/', context }),
            async (page) => {
              if (root === '#picker') {
                await openPicker(page);
                await waitForMotion(page);
              }

              const faint: string[] = [];
              const unlayered: string[] = [];

              for (const { id } of SEEDS) {
                const swatch = page.locator(`${root} .swatch`, {
                  has: page.locator(`input[value="${id}"]`),
                });
                // oxlint-disable-next-line no-await-in-loop -- one seed at a time
                const ticks = await readStates(page, swatch);

                for (const [state, { under, ratio }] of Object.entries(ticks)) {
                  if (ratio < 3) {
                    faint.push(`${id}, ${state}: ${ratio.toFixed(2)}`);
                  }

                  if (state !== 'rest' && under === ticks.rest.under) {
                    unlayered.push(`${id}, ${state}`);
                  }
                }
              }

              expect(faint).toEqual([]);
              expect(unlayered).toEqual([]);
              // A screenshot can turn the emulation off.
              await expect(
                page.evaluate(
                  () => matchMedia('(forced-colors: active)').matches,
                ),
              ).resolves.toBe(forcedColors === 'active');
            },
          );
          // Sixteen screenshots, which take up to 21 s in WebKit on a busy machine.
        }, 60_000);
      }
    }
  }
});

describe('#1261: the line and the gap of each swatch', () => {
  const PLACES = [
    ["Home's bar", BAR],
    ['the popover', '#picker'],
  ] as const;

  const swatchOf = (page: Page, root: string, id: string): Locator =>
    page.locator(`${root} .swatch`, {
      has: page.locator(`input[value="${id}"]`),
    });

  /** Reads `swatch` once nothing in `root` moves. */
  const readStill = async (
    page: Page,
    root: string,
    swatch: Locator,
  ): Promise<DrawnSwatch> => {
    await page.waitForFunction(
      (selector) =>
        document.querySelector(selector)!.getAnimations({ subtree: true })
          .length === 0,
      root,
    );

    return await readSwatch(page, swatch);
  };

  /** Reads `swatch` at rest, under the pointer and when pressed. */
  const readPointerStates = async (
    page: Page,
    root: string,
    swatch: Locator,
  ): Promise<Readonly<Record<Exclude<State, 'focus'>, DrawnSwatch>>> => {
    await page.mouse.move(2, 2);
    const rest = await readStill(page, root, swatch);

    await swatch.hover();
    const hover = await readStill(page, root, swatch);

    await page.mouse.down();
    const pressed = await readStill(page, root, swatch);

    // This chooses the swatch.
    await page.mouse.up();

    return { rest, hover, pressed };
  };

  /** Focuses the chosen `radio` as the arrow keys do. */
  const focusWithKeys = async (page: Page, radio: Locator): Promise<void> => {
    // In WebKit the keys don't go from the last seed to the first or back.
    const isFirst = (await radio.getAttribute('value')) === SEEDS[0]!.id;

    await radio.focus();
    await page.keyboard.press(isFirst ? 'ArrowRight' : 'ArrowLeft');
    await page.keyboard.press(isFirst ? 'ArrowLeft' : 'ArrowRight');
  };

  for (const colorScheme of ['light', 'dark'] as const) {
    for (const [name, root] of PLACES) {
      it(`should have the seed's darker or lighter color in the line and the panel's in the gap, all around, in each state in ${name} in the ${colorScheme} scheme`, async () => {
        const context = { colorScheme, deviceScaleFactor: SWATCH_SCALE };

        await withPage(
          await open({ path: 'material-x/', context }),
          async (page) => {
            if (root === '#picker') {
              await openPicker(page);
            }

            const wrong: string[] = [];

            for (const [index, { id, hex }] of SEEDS.entries()) {
              const other = SEEDS[(index + 1) % SEEDS.length]!;
              const chosenSwatch = swatchOf(page, root, id);
              const radio = chosenSwatch.locator('input');

              /* oxlint-disable no-await-in-loop -- one seed at a time */
              await radio.click();
              await radio.blur();
              // The images show the picked theme's panel, which comes after the
              // picker's files. Each turn has to wait for it: a wait in the
              // first turn alone isn't enough, because that turn picks Green,
              // and the page has Green's colors before the files load.
              await expect
                .poll(() => readColors(page))
                .toEqual(
                  expectedColors(schemeOf(id, STARTING_VARIANT), colorScheme),
                );
              const pointerStates = await readPointerStates(
                page,
                root,
                chosenSwatch,
              );

              await focusWithKeys(page, radio);
              const chosen = {
                ...pointerStates,
                focus: await readStill(page, root, chosenSwatch),
              };

              await radio.blur();
              const unchosen = await readPointerStates(
                page,
                root,
                swatchOf(page, root, other.id),
              );
              const chosenLine = await readLineColor(page, hex, colorScheme);
              const unchosenLine = await readLineColor(
                page,
                other.hex,
                colorScheme,
              );
              /* oxlint-enable no-await-in-loop */
              // The panel has the color of the chosen seed's theme.
              const panel = expectedColors(
                schemeOf(id, STARTING_VARIANT),
                colorScheme,
              )['surface-container-high']!;

              for (const [swatch, line, states] of [
                [`${id}, chosen`, chosenLine, chosen],
                [
                  `${other.id}, not chosen beside ${id}`,
                  unchosenLine,
                  unchosen,
                ],
              ] as const) {
                for (const [state, drawn] of Object.entries(states)) {
                  if (
                    !isWholeSwatch(drawn, panel, line) ||
                    // The state's layer shows that the swatch is in the state.
                    (state !== 'rest' && drawn.middle === states.rest.middle)
                  ) {
                    wrong.push(`${swatch}, ${state}: ${JSON.stringify(drawn)}`);
                  }
                }
              }
            }

            expect(wrong).toEqual([]);
          },
        );
        // 28 screenshots.
      }, 120_000);
    }
  }

  for (const [name, root] of PLACES) {
    it(`should keep the boxes of the swatches of ${name} at 48px and 56px apart`, async () => {
      await withPage(await open({ path: 'material-x/' }), async (page) => {
        if (root === '#picker') {
          await openPicker(page);
        }

        const boxes = await page
          .locator(`${root} .swatch`)
          .evaluateAll((swatches) =>
            (swatches as HTMLElement[]).map((swatch) => ({
              left: swatch.offsetLeft - (swatches[0] as HTMLElement).offsetLeft,
              box: [swatch.offsetWidth, swatch.offsetHeight],
            })),
          );

        expect(boxes).toEqual(
          SEEDS.map((_, index) => ({
            left: index * 56,
            box: [48, 48],
          })),
        );
      });
    });
  }
});
