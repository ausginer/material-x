/*
 * The rows of the projects' colors, B-1 to B-7 (`repo:RD-277`,
 * `.plan/ydinjs-site-1/ydinjs-site-plan.md`), and of the shapes that the
 * picker brings (#1279). They read the site built with a page of each project,
 * `tests/fixture/project-page.astro`, which also has a part of each project.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Browser, Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { MATERIAL_X, PROJECTS } from '../../src/projects/projects.ts';
import { generateScheme, type Schemes } from '../../src/theme/schemes.ts';
import {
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
  launchBrowser,
  openPage,
  openPicker,
  pressSchemeButton,
  waitForChrome,
} from '../support/site.ts';
import {
  isWholeSwatch,
  readLineColor,
  readSwatch,
  SWATCH_SCALE,
  type DrawnSwatch,
} from '../support/swatch.ts';
import { PROJECTS_DIST, stringifyEntry } from '../support/theme.ts';

/** The decision's table: each seed's color in each project. */
const TABLE: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  'material-x': {
    green: '#63A002',
    blue: '#2F6BFF',
    coral: '#F0553C',
    violet: '#8A4DFF',
  },
  'box-quad': {
    green: '#0095F0',
    blue: '#D24721',
    coral: '#00A03E',
    violet: '#AF6300',
  },
  drag: {
    green: '#D463D5',
    blue: '#787C00',
    coral: '#0095BF',
    violet: '#198800',
  },
  core: {
    green: '#E37000',
    blue: '#008581',
    coral: '#AE64FF',
    violet: '#00809B',
  },
};

/** Each project's shape, by its name in material-x's shape library (`repo:RD-275`). */
const SHAPES: Readonly<Record<string, string>> = {
  'material-x': 'cookie-9-sided',
  'box-quad': 'square',
  drag: 'cookie-4-sided',
  core: 'circle',
};

/** The version of the twelve schemes that the site had for Material X alone. */
const MATERIAL_X_VERSION = 'f66e0f720104';

const PACKAGES = PROJECTS.filter((project) => project !== MATERIAL_X);

type Mode = 'light' | 'dark';

let browser: Browser;
let server: SiteServer;
let data: Schemes;

beforeAll(async () => {
  [browser, server, data] = await Promise.all([
    launchBrowser(),
    serveSite(PROJECTS_DIST),
    readFile(resolve(PROJECTS_DIST, 'schemes.json'), 'utf8').then(
      (text) => JSON.parse(text) as Schemes,
    ),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

/** `#rrggbb` as `rgb()`. */
function toRGB(hex: string): string {
  const channels = hex
    .match(/[\da-f]{2}/giu)!
    .map((channel) => Number.parseInt(channel, 16));

  return `rgb(${channels.join(', ')})`;
}

/** A role's color in a project's scheme, as `rgb()`. */
function colorOf(
  project: string,
  role: string,
  mode: Mode,
  seed: string = STARTING_SEED,
  variant: string = STARTING_VARIANT,
): string {
  const pair =
    data.schemes[schemeKey(project, seed, variant)]![data.roles.indexOf(role)]!;

  return toRGB(pair[mode === 'light' ? 0 : 1]);
}

/** A stored entry, as the picker writes it. */
function entryOf(seed: string, variant: string): string {
  return stringifyEntry(data, seed, variant);
}

declare global {
  interface Window {
    /** The body's background at the first frame that has a body. */
    firstBackground?: string;
  }
}

type OpenOptions = Readonly<{
  entry?: string;
  colorScheme?: Mode;
  deviceScaleFactor?: number;
}>;

/** Opens a project's page. `entry` is stored once, before its scripts run. */
async function open(
  project: string,
  { entry, colorScheme = 'light', deviceScaleFactor = 1 }: OpenOptions = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    colorScheme,
    deviceScaleFactor,
  });

  if (entry !== undefined) {
    await page.addInitScript(
      ([key, value]) => {
        if (!sessionStorage.getItem('stored')) {
          sessionStorage.setItem('stored', '1');
          localStorage.setItem(key, value);
        }
      },
      [THEME_KEY, entry] as const,
    );
  }

  await page.addInitScript(() => {
    const read = (): void => {
      const body = document.querySelector('body');

      if (body) {
        window.firstBackground = getComputedStyle(body).backgroundColor;
      } else {
        requestAnimationFrame(read);
      }
    };

    requestAnimationFrame(read);
  });
  await page.goto(`${server.url}projects/${project}/`);
  await waitForChrome(page);
  return page;
}

async function withPage(
  opened: Promise<Page>,
  test: (page: Page) => Promise<void>,
): Promise<void> {
  const page = await opened;

  try {
    await test(page);
  } finally {
    await page.context().close();
  }
}

/** The colors that the filled button and its surroundings draw in `selector`. */
function readDrawn(page: Page, selector: string) {
  return page.locator(selector).evaluate((part) => {
    const button = part.querySelector('mx-button')!;
    const control = button.shadowRoot!.querySelector('button')!;

    return {
      surface: getComputedStyle(part).backgroundColor,
      container: getComputedStyle(control).backgroundColor,
      label: getComputedStyle(control).color,
    };
  });
}

function readBackground(page: Page): Promise<string> {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
}

function readFirstBackground(page: Page): Promise<string | undefined> {
  return page.evaluate(() => window.firstBackground);
}

/** Every entry of `localStorage`. */
function readStored(page: Page): Promise<ReadonlyArray<[string, string]>> {
  return page.evaluate(() =>
    Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)!]),
  );
}

function readSelection(page: Page) {
  return page.locator('#picker').evaluate((popover) => ({
    seed: popover.querySelector<HTMLInputElement>('site-seeds input:checked')
      ?.value,
    lines: Array.from(popover.querySelectorAll('.selection'), (line) =>
      line.textContent.trim(),
    ),
  }));
}

/** Opens the picker, and waits until nothing in it moves. */
async function openStillPicker(page: Page): Promise<void> {
  await openPicker(page);
  await page.waitForFunction(
    () =>
      document.querySelector('#picker')!.getAnimations({ subtree: true })
        .length === 0,
  );
}

async function chooseSeed(page: Page, seed: string): Promise<void> {
  await page.locator(`#picker input[value="${seed}"]`).click();
}

describe('B-1: the seeds and the schemes', () => {
  it("should give each project the decision's color from each seed", async () => {
    const found: Record<string, Record<string, string>> = {};

    for (const { id } of PROJECTS) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const html = await readFile(
        resolve(PROJECTS_DIST, 'projects', id, 'index.html'),
        'utf8',
      );
      const inputs = [...html.matchAll(/<input type="radio"[^>]*>/gu)];

      found[id] = Object.fromEntries(
        inputs.map(([input]) => [
          /value="(\w+)"/u.exec(input)![1]!,
          /data-color="[^"]*(#[\dA-F]{6})"/u.exec(input)![1]!,
        ]),
      );
    }

    expect(found).toEqual(TABLE);
  });

  // The other rows expect the colors of `schemes.json`, which the pages are
  // built from, so this one alone fails when they are another seed's. The next
  // row covers `generateScheme` itself.
  it("should generate each project's schemes from the decision's color", () => {
    const expected = Object.fromEntries(
      Object.entries(TABLE).flatMap(([project, colors]) =>
        Object.entries(colors).flatMap(([seed, hex]) =>
          VARIANTS.map(({ id: variant }) => [
            schemeKey(project, seed, variant),
            generateScheme(hex, variant),
          ]),
        ),
      ),
    );

    expect(data.schemes).toEqual(expected);
  });

  // The version is a hash of the schemes, so an update of the color library or
  // of the export that changes a color changes it here too.
  it("should leave Material X's twelve schemes as they were", () => {
    const { roles } = data;
    const schemes = Object.fromEntries(
      SEEDS.flatMap(({ id: seed }) =>
        VARIANTS.map(({ id: variant }) => [
          `${seed}/${variant}`,
          data.schemes[schemeKey(MATERIAL_X.id, seed, variant)],
        ]),
      ),
    );

    expect(
      createHash('sha256')
        .update(JSON.stringify({ roles, schemes }))
        .digest('hex')
        .slice(0, 12),
    ).toBe(MATERIAL_X_VERSION);
  });
});

describe('B-2: the first frame', () => {
  for (const { id } of PROJECTS) {
    for (const mode of ['light', 'dark'] as const) {
      it(`should draw the page of ${id} in its colors with no stored pick, ${mode}`, async () => {
        await withPage(open(id, { colorScheme: mode }), async (page) => {
          const expected = colorOf(id, 'surface', mode);

          await expect(readFirstBackground(page)).resolves.toBe(expected);
          await expect(readBackground(page)).resolves.toBe(expected);
        });
      });

      it(`should draw the page of ${id} in its colors with a stored pick, ${mode}`, async () => {
        const entry = entryOf('blue', 'vibrant');

        await withPage(open(id, { entry, colorScheme: mode }), async (page) => {
          const expected = colorOf(id, 'surface', mode, 'blue', 'vibrant');

          await expect(readFirstBackground(page)).resolves.toBe(expected);
          await expect(readBackground(page)).resolves.toBe(expected);
        });
      });
    }
  }
});

describe('B-3: a part of another project', () => {
  for (const [name, pick] of [
    ['no pick', undefined],
    ['a pick', ['violet', 'expressive']],
  ] as const) {
    it(`should draw a material-x element in each part in the part's colors with ${name}, light and dark`, async () => {
      const entry = pick && entryOf(...pick);

      await withPage(open('drag', { entry }), async (page) => {
        for (const mode of ['light', 'dark'] as const) {
          for (const { id } of PROJECTS) {
            const color = (role: string) =>
              colorOf(id, role, mode, ...(pick ?? []));

            // A button's color can change with a transition.
            // oxlint-disable-next-line no-await-in-loop -- one part at a time
            await expect
              .poll(() => readDrawn(page, `.part[data-project="${id}"]`))
              .toEqual({
                surface: color('surface-container'),
                container: color('primary'),
                label: color('on-primary'),
              });
          }

          // oxlint-disable-next-line no-await-in-loop -- then the dark scheme
          await pressSchemeButton(page);
        }
      });
    });
  }
});

describe('B-4: one pick', () => {
  it("should recolor drag's page, store the pick once and be chosen on box-quad's page", async () => {
    await withPage(open('drag'), async (page) => {
      await openPicker(page);
      await expect(readSelection(page)).resolves.toEqual({
        seed: 'green',
        lines: ['drag #D463D5 · Tonal spot', 'from Green #63A002'],
      });
      await chooseSeed(page, 'blue');

      await expect(readBackground(page)).resolves.toBe(
        colorOf('drag', 'surface', 'light', 'blue'),
      );
      await expect(readSelection(page)).resolves.toEqual({
        seed: 'blue',
        lines: ['drag #787C00 · Tonal spot', 'from Blue #2F6BFF'],
      });
      await expect(readStored(page)).resolves.toEqual([
        [THEME_KEY, entryOf('blue', STARTING_VARIANT)],
      ]);

      await page.keyboard.press('Escape');
      await page.locator('.projects a', { hasText: 'box-quad' }).click();
      await page.waitForURL('**/projects/box-quad/');
      await waitForChrome(page);

      await expect(readBackground(page)).resolves.toBe(
        colorOf('box-quad', 'surface', 'light', 'blue'),
      );
      await openPicker(page);
      await expect(readSelection(page)).resolves.toEqual({
        seed: 'blue',
        lines: ['box-quad #D24721 · Tonal spot', 'from Blue #2F6BFF'],
      });
    });
  });

  it("should show one line on Material X's page", async () => {
    await withPage(open(MATERIAL_X.id), async (page) => {
      await openPicker(page);
      await chooseSeed(page, 'blue');

      await expect(readSelection(page)).resolves.toEqual({
        seed: 'blue',
        lines: ['#2F6BFF · Tonal spot'],
      });
    });
  });
});

type Colors = Record<string, Record<string, unknown>>;

describe('B-5: the entry is checked whole', () => {
  const CHANGES: ReadonlyArray<
    readonly [name: string, change: (colors: Colors, id: string) => Colors]
  > = [
    [
      'without',
      (colors, id) =>
        Object.fromEntries(
          Object.entries(colors).filter(([key]) => key !== id),
        ),
    ],
    [
      'with a value that is CSS for',
      (colors, id) => ({
        ...colors,
        [id]: {
          ...colors[id],
          surface: ['red;} body{display:none', '#000000'],
        },
      }),
    ],
  ];

  for (const [name, change] of CHANGES) {
    for (const { id } of PROJECTS) {
      it(`should remove an entry ${name} ${id}`, async () => {
        const { colors, ...rest } = JSON.parse(entryOf('blue', 'vibrant')) as {
          colors: Colors;
        };
        const entry = JSON.stringify({ ...rest, colors: change(colors, id) });

        // A page and a part of another project than the changed one, too.
        await withPage(open('drag', { entry }), async (page) => {
          await expect(readStored(page)).resolves.toEqual([]);
          await expect(readBackground(page)).resolves.toBe(
            colorOf('drag', 'surface', 'light'),
          );
          await expect(
            readDrawn(page, '.part[data-project="core"]'),
          ).resolves.toMatchObject({
            surface: colorOf('core', 'surface-container', 'light'),
          });
        });
      });
    }
  }
});

describe('B-6: the swatches', () => {
  for (const { id } of PROJECTS) {
    it(`should not draw the swatches of ${id} over one another at any turn`, async () => {
      await withPage(open(id), async (page) => {
        await openStillPicker(page);

        const seeds = page.locator('#picker site-seeds');
        const { x, y, width, height } = (await seeds.boundingBox())!;
        const clip = {
          x: Math.floor(x) - 8,
          y: Math.floor(y) - 8,
          width: Math.ceil(width) + 16,
          height: Math.ceil(height) + 16,
        };
        /** The columns that a swatch covers at any of the turns. */
        const covered = new Set<number>();

        for (let turn = 0; turn < 360; turn += 5) {
          // oxlint-disable-next-line no-await-in-loop -- one turn at a time
          await page.evaluate((angle) => {
            const id = 'turn';
            const style =
              document.getElementById(id) ??
              document.head.appendChild(
                Object.assign(document.createElement('style'), { id }),
              );

            style.textContent = `#picker .swatch .shape, #picker .swatch::before, #picker .swatch::after {
              rotate: ${angle}deg !important;
              transition: none !important;
            }`;
          }, turn);

          // oxlint-disable-next-line no-await-in-loop -- one turn at a time
          const image = PNG.sync.read(await page.screenshot({ clip }));
          // The popover's background, in the corner.
          const background = image.data.readUInt32BE(0);

          for (let column = 0; column < image.width; column += 1) {
            for (let row = 0; row < image.height; row += 1) {
              if (
                image.data.readUInt32BE((row * image.width + column) * 4) !==
                background
              ) {
                covered.add(column);
                break;
              }
            }
          }
        }

        // The runs of covered columns: one for each swatch, so no swatch
        // reaches another, whatever the turn of either.
        const runs = [...covered].filter((column) => !covered.has(column - 1));

        expect(runs).toHaveLength(SEEDS.length);
      });
    });
  }

  for (const { id } of PROJECTS) {
    it(`should paint each swatch of ${id} in the project's color`, async () => {
      await withPage(open(id), async (page) => {
        await openStillPicker(page);

        const painted: Record<string, string> = {};

        for (const seed of SEEDS) {
          // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
          const { x, y } = (await page
            .locator('#picker .swatch', {
              has: page.locator(`input[value="${seed.id}"]`),
            })
            .boundingBox())!;
          const { data: pixel } = PNG.sync.read(
            // A point in the check's box that the check leaves empty.
            // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
            await page.screenshot({
              clip: { x: x + 14, y: y + 14, width: 1, height: 1 },
            }),
          );

          painted[seed.id] = `rgb(${[...pixel.subarray(0, 3)].join(', ')})`;
        }

        expect(painted).toEqual(
          Object.fromEntries(
            Object.entries(TABLE[id]!).map(([seed, hex]) => [seed, toRGB(hex)]),
          ),
        );
      });
    });

    it(`should draw the swatches of ${id} in the project's shape`, async () => {
      await withPage(open(id), async (page) => {
        await openStillPicker(page);

        const seeds = page.locator('#picker site-seeds');
        const drawn = await seeds.screenshot();

        // The swatches already have the shape, so setting it changes no pixel.
        await page.addStyleTag({
          content: `#picker .swatch .shape, #picker .swatch::before, #picker .swatch::after {
            clip-path: var(--md-shape-${SHAPES[id]!}) !important;
          }`,
        });

        expect(drawn.equals(await seeds.screenshot())).toBe(true);
      });
    });
  }

  for (const { id } of PROJECTS) {
    for (const colorScheme of ['light', 'dark'] as const) {
      it(`should draw the line and the gap of each swatch of ${id} inside the shape in the ${colorScheme} scheme`, async () => {
        const options = { colorScheme, deviceScaleFactor: SWATCH_SCALE };

        await withPage(open(id, options), async (page) => {
          await openStillPicker(page);

          const panel = colorOf(id, 'surface-container-high', colorScheme);
          const readAll = async (): Promise<readonly DrawnSwatch[]> => {
            const drawn: DrawnSwatch[] = [];

            for (const swatch of await page.locator('#picker .swatch').all()) {
              // oxlint-disable-next-line no-await-in-loop -- one swatch at a time
              drawn.push(await readSwatch(page, swatch));
            }

            return drawn;
          };
          const swatches = await readAll();
          const lines = await Promise.all(
            SEEDS.map((seed) =>
              readLineColor(page, TABLE[id]![seed.id]!, colorScheme),
            ),
          );

          expect(swatches).toHaveLength(SEEDS.length);
          expect(
            swatches.filter(
              (drawn, index) => !isWholeSwatch(drawn, panel, lines[index]!),
            ),
          ).toEqual([]);

          // The middle at the shape's whole size covers the line and the gap.
          await page.addStyleTag({
            content: '#picker .swatch .shape { scale: 1 !important }',
          });

          const wholes = await readAll();

          for (const [index, { reach }] of swatches.entries()) {
            for (const [side, length] of reach.entries()) {
              expect(
                Math.abs(length - wholes[index]!.reach[side]!),
              ).toBeLessThanOrEqual(0.25);
            }
          }
        });
      });
    }

    it(`should have a line at 3:1 or more with the panel in each scheme of ${id}`, async () => {
      await withPage(open(id), async (page) => {
        const faint: string[] = [];

        for (const mode of ['light', 'dark'] as const) {
          for (const seed of SEEDS) {
            // oxlint-disable-next-line no-await-in-loop -- one seed at a time
            const line = await readLineColor(page, TABLE[id]![seed.id]!, mode);

            for (const variant of VARIANTS) {
              const ratio = contrast(
                line,
                colorOf(
                  id,
                  'surface-container-high',
                  mode,
                  seed.id,
                  variant.id,
                ),
              );

              if (ratio < 3) {
                faint.push(
                  `${mode}, ${seed.id}, ${variant.id}: ${ratio.toFixed(2)}`,
                );
              }
            }
          }
        }

        expect(faint).toEqual([]);
      });
    });
  }

  for (const { id, name } of PACKAGES) {
    it(`should name both colors of each swatch of ${id}`, async () => {
      await withPage(open(id), async (page) => {
        await openPicker(page);

        const group = page.getByRole('radiogroup', { name: 'Seed color' });

        for (const seed of SEEDS) {
          // oxlint-disable-next-line no-await-in-loop -- one name at a time
          await expect(
            group
              .getByRole('radio', {
                name: `${name} ${TABLE[id]![seed.id]!}, from ${seed.name} ${seed.hex}`,
                exact: true,
              })
              .getAttribute('value'),
          ).resolves.toBe(seed.id);
        }
      });
    });
  }
});

describe('#1279: the shapes that the picker brings', () => {
  for (const { id } of PROJECTS) {
    it(`should draw the swatches of ${id} in the project's shape on a page that has none of the shapes itself`, async () => {
      const css = await readFile(
        fileURLToPath(
          import.meta.resolve(`@ydinjs/material-x/shape/${SHAPES[id]!}.css`),
        ),
        'utf8',
      );
      const [outline] = /polygon\([^)]*\)/u.exec(css)!;

      await withPage(open(id), async (page) => {
        await expect(
          page.evaluate(
            (shapes) =>
              shapes.filter((shape) =>
                getComputedStyle(document.documentElement).getPropertyValue(
                  `--md-shape-${shape}`,
                ),
              ),
            Object.values(SHAPES),
          ),
        ).resolves.toEqual([]);

        await openStillPicker(page);

        const seeds = page.locator('#picker site-seeds');
        const drawn = await seeds.screenshot();

        // The outline is the library's own and not the page's custom property,
        // which is empty when the picker doesn't bring the shape.
        await page.addStyleTag({
          content: `#picker .swatch .shape, #picker .swatch::before, #picker .swatch::after {
            clip-path: ${outline} !important;
          }`,
        });

        expect(drawn.equals(await seeds.screenshot())).toBe(true);
      });
    });
  }
});

describe('B-7: nothing before use', () => {
  it("should request neither the picker's script nor the schemes on a project's page before a press", async () => {
    const start = server.requests.length;
    const readPicker = () =>
      server.requests
        .slice(start)
        .filter(
          (request) =>
            request === 'schemes.json' || /\/picker\.[^/]*\.js$/u.test(request),
        );

    await withPage(open('drag'), async (page) => {
      await page.waitForFunction(
        () => !document.querySelector(':not(:defined)'),
      );
      // A module that loads too early reaches the server in this time.
      await page.waitForTimeout(500);

      expect(readPicker()).toEqual([]);

      await openPicker(page);

      expect(readPicker()).toHaveLength(2);
    });
  });
});
