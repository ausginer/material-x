/**
 * The rows of Home and Get started, HM1 to HM8, HM10, HM11, GS1, SR1 and SR2
 * (`repo:RD-173`, `.plan/site-home-1/site-home-plan.md`), and of Home's shape
 * row, HM12 and HM13 (`repo:RD-237`,
 * `.plan/site-shape-row-1/site-shape-row-plan.md`), and of the recolor bar's
 * lines (#1278). The code card's are in
 * `code-card.node.test.ts`, HM9 in `picker.node.test.ts` and SR3 in
 * `search.node.test.ts`.
 */
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { serialize } from 'parse5';
import type { Browser, Page } from 'playwright';
import { parseSync } from 'vite';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import '../support/require-build.ts';
import { PROJECTS } from '../../src/projects/projects.ts';
import {
  placeOf,
  readEntries,
  readReading,
  type Column,
} from '../../src/roadmap/roadmap.ts';
import type { Schemes } from '../../src/theme/schemes.ts';
import {
  schemeKey,
  STARTING_SEED,
  STARTING_VARIANT,
} from '../../src/theme/seeds.ts';
import {
  byClass,
  byTag,
  CONTENT_PAGES,
  EMPTY_ROADMAP_DIST,
  PACKAGES_DIST,
  plainText,
  readPage,
  ROADMAP_DIST,
} from '../support/home.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  readBuiltFile,
  waitForFonts,
} from '../support/site.ts';
import {
  COMPARISON_TIMEOUT,
  compareWithUpgraded,
} from '../support/snapshot.ts';
import {
  attribute,
  copyManifest,
  type Element as Element5,
  readCopyPage,
  textOf,
} from '../support/spec.ts';
import {
  findCutPreviews,
  readTileLayout,
  readTiles,
} from '../support/tiles.ts';

const PACKAGES = resolve(import.meta.dirname, '../../..');
const MATERIAL_X = resolve(PACKAGES, 'material-x');
const REPOSITORY = 'https://github.com/ausginer/material-x';

/** The eight tiles of Home, as each one's name and link. */
const HOME_TILES = [
  ['Buttons', '/material-x/components/buttons/'],
  ['Switch', '/material-x/components/switch/'],
  ['Sliders', '/material-x/components/sliders/'],
  ['Split buttons', '/material-x/components/split-button/'],
  ['Loading indicator', '/material-x/components/loading-indicator/'],
  ['Text fields', '/material-x/components/text-fields/'],
  ['Navigation bar', '/material-x/components/navigation-bar/'],
  ['Badges', '/material-x/components/badges/'],
] as const;

let browser: Browser;
let server: SiteServer;

const [home, getStarted, components, fixtureHome] = await Promise.all([
  readPage('material-x/'),
  readPage('material-x/get-started/'),
  readPage('material-x/components/'),
  readPage('material-x/', PACKAGES_DIST),
]);

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

async function open(
  path: string,
  width: number,
  options: Parameters<typeof openPage>[1] = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    ...options,
  });
  await page.goto(`${server.url}${path}`);
  await waitForFonts(page);
  return page;
}

declare global {
  interface Window {
    /**
     * The top of each section of Home's first screen, in each frame that draws
     * the page.
     */
    __places?: ReadonlyArray<Readonly<Record<string, number>>>;
  }
}

describe("HM1: Home's sections", () => {
  const SECTIONS = [
    'home-eyebrow',
    'h1',
    'home-hero',
    'code-card',
    'recolor',
    'home-shapes',
    'home-why',
    'home-coverage',
    'home-spec',
    'home-teaser',
    'home-packages',
    'home-closing',
  ];

  /** The sections before the shape row's room in the HTML, by selector. */
  const FIRST_SCREEN = ['h1', '.home-hero', '.code-card', '.recolor'];

  /** Each section's box, by its class, in the order in which they're drawn. */
  function readSections(page: Page): Promise<Record<string, DOMRect>> {
    return page
      .locator('main > :not(script)')
      .evaluateAll((elements) =>
        Object.fromEntries(
          elements.map((element) => [
            element.localName === 'h1' ? 'h1' : [...element.classList].at(-1)!,
            element.getBoundingClientRect().toJSON() as DOMRect,
          ]),
        ),
      );
  }

  for (const width of [599, 1280]) {
    it(`should have the sections in order at ${width}px`, async () => {
      const page = await open('material-x/', width);

      try {
        const sections = await readSections(page);

        expect(Object.keys(sections)).toEqual(SECTIONS);

        const drawn = SECTIONS.filter((name) => name !== 'home-shapes').map(
          (name) => sections[name]!.top,
        );

        expect(drawn).toEqual(drawn.toSorted((a, b) => a - b));
        // The shape row's room follows the heading in a compact window, and
        // the recolor bar in a wider one.
        expect(sections['home-shapes']!.height).toBeGreaterThan(100);
        expect(sections['home-shapes']!.top).toBeGreaterThanOrEqual(
          sections[width < 600 ? 'h1' : 'recolor']!.bottom,
        );
        expect(sections['home-shapes']!.bottom).toBeLessThanOrEqual(
          sections[width < 600 ? 'home-hero' : 'home-why']!.top,
        );
      } finally {
        await page.context().close();
      }
    });
  }

  it("should keep the shape row's room out of the accessibility tree", () => {
    const [room] = byClass(home, 'home-shapes');

    expect(attribute(room!, 'aria-hidden')).toBe('true');
  });

  it("should have no text in the shape row's room", () => {
    const [room] = byClass(home, 'home-shapes');

    expect(textOf(room!).trim()).toBe('');
  });

  it("should have nothing that takes focus in the shape row's room", async () => {
    const page = await open('material-x/', 1280);

    try {
      const focused = await page
        .locator('.home-shapes, .home-shapes *')
        .evaluateAll((elements) =>
          (elements as HTMLElement[])
            .filter((element) => {
              element.focus();
              return element.matches(':focus');
            })
            .map(({ outerHTML }) => outerHTML),
        );

      expect(focused).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  for (const width of [840, 1280]) {
    it(`should give the heading two lines and put the code card beside the text at ${width}px`, async () => {
      const page = await open('material-x/', width);

      try {
        const lines = await page.locator('main h1').evaluate((heading) => {
          const walker = document.createTreeWalker(
            heading,
            NodeFilter.SHOW_TEXT,
          );
          const range = document.createRange();
          const bottoms = new Set<number>();

          while (walker.nextNode()) {
            range.selectNodeContents(walker.currentNode);

            for (const { width: inline, bottom } of range.getClientRects()) {
              if (inline > 0) {
                bottoms.add(Math.round(bottom));
              }
            }
          }

          return bottoms.size;
        });
        const sections = await readSections(page);
        const text = sections['home-hero']!;
        const card = sections['code-card']!;

        expect(lines).toBe(2);
        expect(card.left).toBeGreaterThanOrEqual(text.right);
        expect(card.top).toBeLessThan(text.bottom);
      } finally {
        await page.context().close();
      }
    });
  }

  it('should put the code card before the recolor bar at 599px', async () => {
    const page = await open('material-x/', 599);

    try {
      const sections = await readSections(page);

      expect(sections['code-card']!.top).toBeGreaterThanOrEqual(
        sections['home-hero']!.bottom,
      );
      expect(sections['code-card']!.bottom).toBeLessThanOrEqual(
        sections['recolor']!.top,
      );
    } finally {
      await page.context().close();
    }
  });

  /**
   * The top of each section of the first screen in each frame, by its selector,
   * while the page arrives in parts in a window of `width`.
   */
  const readArrival = async (
    width: number,
  ): Promise<ReadonlyArray<Readonly<Record<string, number>>>> => {
    const page = await openPage(browser, { viewport: { width, height: 900 } });
    // The last section of each part, and the start of the next part.
    const parts = [
      ['.code-card', '<section class="recolor"'],
      ['.recolor', '<div class="home-shapes"'],
      ['.home-shapes', '<section class="home-band home-why"'],
    ] as const;
    // The page has no `<link rel="expect">`, with which an engine that
    // supports it draws none of these frames: the row reads the grid's frames
    // as an engine without the link draws them, and as WebKit draws them once
    // a stall passes its limit on the block.
    const arriving = await serveSite(DIST, undefined, {
      isWithoutExpect: true,
      splitPage: (html) => parts.map(([, next]) => html.indexOf(next)),
      // A part follows once a frame has the one before it. A slow engine would
      // draw two parts in one frame after a pause of a fixed length.
      pause: async (index) => {
        const last = parts[index]?.[0];

        if (last) {
          await page.waitForFunction(
            (name) => window.__places?.some((place) => name in place),
            last,
          );
        }
      },
    });

    try {
      await page.addInitScript(
        (names) => {
          const places: Array<Readonly<Record<string, number>>> = [];
          window.__places = places;

          const read = () => {
            if (window.__isWaiting!()) {
              requestAnimationFrame(read);
              return;
            }

            const place: Record<string, number> = {};

            for (const name of names) {
              const element = document.querySelector(`.home > ${name}`);

              if (element) {
                place[name] = Math.round(element.getBoundingClientRect().top);
              }
            }

            places.push(place);
            requestAnimationFrame(read);
          };

          requestAnimationFrame(read);
        },
        [...FIRST_SCREEN, '.home-shapes'],
      );
      await page.goto(`${arriving.url}material-x/`);
      await page.waitForFunction(
        () => '.home-shapes' in window.__places!.at(-1)!,
      );

      return await page.evaluate(() => window.__places!);
    } finally {
      await Promise.all([page.context().close(), arriving.close()]);
    }
  };

  for (const width of [320, 599]) {
    it(`should keep each section of the first screen in its place from its first frame at ${width}px, while the page arrives in parts`, async () => {
      const places = await readArrival(width);

      // The engine drew the first screen before the room arrived.
      expect(
        places.filter(
          (place) => '.recolor' in place && !('.home-shapes' in place),
        ),
      ).not.toEqual([]);

      for (const name of FIRST_SCREEN) {
        const tops = places
          .filter((place) => name in place)
          .map((place) => place[name]);

        expect([...new Set(tops)], name).toHaveLength(1);
      }
    });
  }
});

type AstNode = Readonly<{
  type: string;
  source?: Readonly<{ value?: unknown }> | null;
}>;

/** The specifier of each import and export in a built file, from its syntax. */
function readSpecifiers(path: string, code: string): string[] {
  const specifiers: string[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      const { type, source } = value as AstNode;

      if (
        /^(?:Import|Export)/u.test(type) &&
        typeof source?.value === 'string'
      ) {
        specifiers.push(source.value);
      }

      Object.values(value).forEach(walk);
    }
  };

  walk(parseSync(path, code).program);

  return specifiers;
}

/** The packages outside `@ydinjs` that material-x's runtime entries reach. */
async function findThirdParties(): Promise<Set<string>> {
  const { runtime } = JSON.parse(
    await readFile(resolve(MATERIAL_X, 'files.json'), 'utf8'),
  ) as Readonly<{ runtime: readonly string[] }>;
  const files = new Set(
    runtime.map((entry) => resolve(MATERIAL_X, `${entry}.js`)),
  );
  const packages = new Set<string>();

  for (const file of files) {
    // oxlint-disable-next-line no-await-in-loop -- a file names the next ones
    const code = await readFile(file, 'utf8');

    for (const specifier of readSpecifiers(file, code)) {
      if (specifier.startsWith('.')) {
        files.add(resolve(dirname(file), specifier));
      } else if (specifier.startsWith('@ydinjs/')) {
        // Node resolves it through the package's `exports`.
        files.add(fileURLToPath(import.meta.resolve(specifier)));
      } else {
        packages.add(specifier);
      }
    }
  }

  // The walk reached the packages that material-x is built on.
  expect(
    [...files].some((file) => file.startsWith(resolve(PACKAGES, 'core'))),
  ).toBe(true);

  return packages;
}

describe('HM2: the dependencies and the size', () => {
  const CHART = [
    'button/button',
    'button/icon-button',
    'switch/switch',
    'checkbox/checkbox',
    'slider/slider',
    'menu/menu',
    'text-field/text-field',
    'card/card',
  ];
  let sizes: ReadonlyMap<string, number>;

  beforeAll(async () => {
    // eslint-disable-next-line @typescript-eslint/strict-void-return -- `promisify` takes the callback form as it is
    const { stdout } = await promisify(execFile)(
      'aube',
      ['exec', '--', 'size-limit', '--json'],
      { cwd: MATERIAL_X },
    );
    const rows = JSON.parse(stdout) as ReadonlyArray<
      Readonly<{ name: string; size: number }>
    >;
    sizes = new Map(rows.map(({ name, size }) => [name, size]));
  }, 60_000);

  const figure = (page: typeof home, name: string) =>
    plainText(byClass(page, name)[0]!);

  it("should count the third-party packages that material-x's built JavaScript imports", async () => {
    expect(figure(home, 'why-dependencies')).toBe(
      String((await findThirdParties()).size),
    );
  });

  it('should count each package that a build imports, directly or through core, once', () => {
    expect(figure(fixtureHome, 'why-dependencies')).toBe('2');
    expect(plainText(byClass(fixtureHome, 'home-lead')[0]!)).toMatch(
      /Works in any framework\.$/u,
    );
    expect(plainText(byClass(home, 'home-lead')[0]!)).toMatch(
      /Works in any framework, with no third-party runtime dependencies\.$/u,
    );
  });

  it('should give the size of every element together, in kB', () => {
    expect(figure(home, 'why-size')).toBe(
      (sizes.get('complete')! / 1000).toFixed(1),
    );
  });

  it('should give each figure once', () => {
    const text = plainText(byTag(home, 'main')[0]!);

    for (const label of [
      'third-party runtime dependencies',
      'kB, every element, Brotli',
    ]) {
      expect(text.split(label).length - 1, label).toBe(
        label.startsWith('third') ? 2 : 1,
      );
    }

    expect(text.split(figure(home, 'why-size'))).toHaveLength(2);
  });

  it("should chart the eight rows in order, with each bar's height in the ratio of its size", async () => {
    const page = await open('material-x/', 1280);

    try {
      const bars = await page.locator('.size-chart > li').evaluateAll((items) =>
        items.map((item) => ({
          element: item.querySelector('code')!.textContent,
          size: item.querySelector('.size-value')!.textContent,
          height: item.querySelector('.size-bar')!.getBoundingClientRect()
            .height,
        })),
      );
      const rows = CHART.map((name) => ({ name, size: sizes.get(name)! }));
      const scale = bars[0]!.height / rows[0]!.size;

      expect(bars.map(({ element, size }) => ({ element, size }))).toEqual(
        rows.map(({ name, size }) => ({
          element: name.split('/')[1],
          size: `${(size / 1000).toFixed(1)} kB`,
        })),
      );
      bars.forEach(({ height }, index) => {
        expect(height).toBeCloseTo(rows[index]!.size * scale, 0);
      });
    } finally {
      await page.context().close();
    }
  });
});

describe('HM3: the counts', () => {
  it("should have /roadmap/'s counts and map", async () => {
    const [onHome, onRoadmap] = [home, await readPage('roadmap/')].map(
      (page) => {
        const [coverage] = byClass(page, 'coverage');

        return ['coverage-counts', 'coverage-legend', 'coverage-groups'].map(
          (name) =>
            serialize(byClass(coverage!, name)[0]!).replaceAll(/\s+/gu, ' '),
        );
      },
    );

    expect(onHome![0]).toMatch(/\d/u);
    expect(onHome).toEqual(onRoadmap);
  });
});

describe('HM4: pre-release copy', () => {
  it('should say on Home that material-x is pre-release', () => {
    expect(plainText(byClass(home, 'home-note')[0]!)).toContain('Pre-release');
  });

  it('should fail the build of a released material-x, naming each text', () => {
    const output = inject('releaseFailOutput');

    expect(output).not.toBeNull();

    for (const place of [
      "Home's note",
      "the closing band's heading",
      "Get started's banner",
      "step 1's default",
    ]) {
      expect(output).toContain(place);
    }
  });
});

describe('HM5: the packages', () => {
  const readTable = (page: typeof home) =>
    byTag(byTag(byClass(page, 'home-packages')[0]!, 'tbody')[0]!, 'tr').map(
      (row) => ({
        name: plainText(byTag(row, 'th')[0]!),
        status: plainText(byClass(row, 'label')[0]!),
        source: attribute(byTag(row, 'a')[0]!, 'href'),
      }),
    );
  const tableOf = (
    statuses: Readonly<
      Record<'material-x' | 'core' | 'box-quad' | 'drag', string>
    >,
  ) =>
    Object.entries(statuses).map(([directory, status]) => ({
      name: `@ydinjs/${directory}`,
      status,
      source: `${REPOSITORY}/tree/main/packages/${directory}`,
    }));

  it("should give each package the status of the repository's files", () => {
    expect(readTable(home)).toEqual(
      tableOf({
        'material-x': 'pre-release',
        core: 'pre-release',
        'box-quad': 'on npm · 1.0.0',
        drag: 'private',
      }),
    );
  });

  it('should read each status from the files, and no release from a changelog without the version', () => {
    expect(readTable(fixtureHome)).toEqual(
      tableOf({
        'material-x': 'pre-release',
        core: 'on npm · 1.2.3',
        'box-quad': 'private',
        drag: 'pre-release',
      }),
    );
  });
});

describe('HM6: the roadmap teaser', () => {
  const COLUMNS: readonly Column[] = ['now', 'next', 'later'];
  const FIXTURE = resolve(import.meta.dirname, '../fixture/roadmap');
  const readColumns = (page: typeof home) => byClass(page, 'teaser-column');

  it("should show the first three entries of each column, in `roadmap.json`'s order", async () => {
    const [page, entries, { issues }] = await Promise.all([
      readPage('material-x/', ROADMAP_DIST),
      readEntries(FIXTURE),
      readReading(FIXTURE),
    ]);
    const places = new Map(
      issues.map((reading) => [reading.issue, placeOf(reading)]),
    );
    const expected = COLUMNS.map((column) =>
      entries
        .filter(({ issue }) => places.get(issue) === column)
        .map(({ title, issue }) => ({
          text: `${title} #${issue}`,
          href: `${REPOSITORY}/issues/${issue}`,
        })),
    );

    // A fourth entry shows that the teaser stops at the third.
    expect(Math.max(...expected.map(({ length }) => length))).toBeGreaterThan(
      3,
    );
    expect(
      readColumns(page).map((column) =>
        byTag(column, 'li').map((item) => ({
          text: plainText(item),
          href: attribute(byTag(item, 'a')[0]!, 'href'),
        })),
      ),
    ).toEqual(expected.map((column) => column.slice(0, 3)));
  });

  it('should say so in a column with no entry', async () => {
    const columns = readColumns(
      await readPage('material-x/', EMPTY_ROADMAP_DIST),
    );

    expect(
      columns.map((column) => [
        byTag(column, 'li').length,
        plainText(byTag(column, 'p')[0]!),
      ]),
    ).toEqual(COLUMNS.map(() => [0, 'Nothing at the moment.']));
  });

  it('should lead to the full roadmap', () => {
    const [teaser] = byClass(home, 'home-teaser');
    const [link] = byTag(teaser!, 'mx-link-button');

    expect(attribute(link!, 'href')).toBe('/roadmap/');
  });
});

describe('HM7: the spec excerpt', () => {
  const ADDRESS = 'components/navigation-rail';

  it("should show the opening lines of the page's token section as its file writes them", async () => {
    const [excerpt] = byClass(home, 'spec-excerpt');
    const shown = textOf(byTag(byTag(excerpt!, 'pre')[0]!, 'code')[0]!);
    const copy = await readCopyPage(ADDRESS);

    expect(shown).toMatch(/^### Tokens & specs\n/u);
    expect(shown).toContain('| Token | Value |');
    // Whole lines of the file.
    expect(`\n${copy}\n`).toContain(`\n${shown}\n`);
  });

  it("should name the page's address and release", () => {
    const { release } = copyManifest.pages.find(
      ({ address }) => address === ADDRESS,
    )!;
    const head = plainText(byTag(byClass(home, 'spec-excerpt')[0]!, 'p')[0]!);

    expect(head).toContain(`/material-x/spec/${ADDRESS}/`);
    expect(head).toContain(`Page release ${release.slice(0, 10)}`);
  });

  it('should fail the build from a copy without the page, naming it', () => {
    expect(inject('excerptFailOutput')).toContain(
      `Home shows the tokens of ${ADDRESS}`,
    );
  });
});

describe('HM8: the tiles', () => {
  const [section] = byClass(home, 'home-coverage');

  it('should have the eight components in order, between the map and Open the map', () => {
    expect(
      readTiles(byClass(section!, 'home-tiles')[0]!).map(({ name, href }) => [
        name,
        href,
      ]),
    ).toEqual(HOME_TILES);
    expect(
      section!.childNodes
        .flatMap((node) =>
          'tagName' in node ? [attribute(node, 'class') ?? node.tagName] : [],
        )
        .slice(-3),
    ).toEqual(['coverage', 'home-tiles', 'home-buttons']);
  });

  it("should draw each component's tile of /material-x/components/", () => {
    const read = (page: typeof home) =>
      new Map(
        readTiles(page).map(({ preview, ...tile }) => [
          tile.name,
          { ...tile, preview: serialize(preview) },
        ]),
      );
    const there = read(components);

    expect([...read(home).values()]).toEqual(
      HOME_TILES.map(([name]) => there.get(name)),
    );
  });

  /**
   * Home at `width`, with its tiles' elements defined, in the site's fonts.
   */
  const openTiles = async (width: number): Promise<Page> => {
    const page = await openPage(browser, { viewport: { width, height: 900 } });
    await page.goto(`${server.url}material-x/`);
    await page.waitForFunction(
      () => !document.querySelector('.home-tiles :not(:defined)'),
    );
    await waitForFonts(page);
    return page;
  };

  for (const [width, columns] of [
    [320, 1],
    [599, 2],
    [840, 2],
    [1280, 4],
  ] as const) {
    it(`should fill each row of tiles, ${columns} in a row, and draw each preview whole at ${width}px`, async () => {
      const page = await openTiles(width);

      try {
        const boxes = await page
          .locator('.home-tiles .tile')
          .evaluateAll((tiles) =>
            tiles.map((tile) => {
              const { top, width: inline } = tile.getBoundingClientRect();
              return { top: Math.round(top), width: inline };
            }),
          );
        const rows = [...Map.groupBy(boxes, ({ top }) => top).values()];

        expect(rows.map(({ length }) => length)).toEqual(
          Array.from({ length: 8 / columns }, () => columns),
        );
        expect(Math.min(...boxes.map((box) => box.width))).toBeGreaterThan(
          199.5,
        );
        await expect(findCutPreviews(page, '.home-tiles')).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });

    it(`should give each card its cell's box, 12px from the next card in both directions, at ${width}px (#816)`, async () => {
      const page = await openTiles(width);

      try {
        const layout = await readTileLayout(page, '.home-tiles');

        expect(layout.misfit).toEqual([]);
        expect(layout.rows).toHaveLength(8 / columns - 1);
        expect(new Set([...layout.columns, ...layout.rows])).toEqual(
          new Set([12]),
        );
      } finally {
        await page.context().close();
      }
    });
  }

  it("should fail the build of a component that isn't available, naming it", () => {
    expect(inject('tilesFailOutput')).toContain(
      "Home shows components/time-pickers, which isn't available",
    );
  });
});

describe('HM10: nothing overflows', () => {
  for (const path of CONTENT_PAGES) {
    for (const width of [320, 599, 840, 1280]) {
      it(`should keep /${path} in the window, and each band's content in the band, at ${width}px`, async () => {
        const page = await open(path, width);

        try {
          const { count, outside } = await page.evaluate(() => {
            const main = document.querySelector('main')!;
            const bands = '.home-band, .get-started-banner, .recolor';
            const found: string[] = [];
            const elements: Element[] = [];
            const walk = (root: Element | ShadowRoot) => {
              for (const element of root.querySelectorAll('*')) {
                elements.push(element);

                if (element.shadowRoot) {
                  walk(element.shadowRoot);
                }
              }
            };
            const isOutside = (box: DOMRect, around: DOMRect) =>
              box.width > 0 &&
              box.height > 0 &&
              (box.left < around.left - 0.5 ||
                box.right > around.right + 0.5 ||
                box.top < around.top - 0.5 ||
                box.bottom > around.bottom + 0.5);

            walk(main);

            const viewport = new DOMRect(
              0,
              -1e6,
              document.documentElement.clientWidth,
              2e6,
            );

            for (const element of elements) {
              const root = element.getRootNode();
              const host = root instanceof ShadowRoot ? root.host : element;

              // A tab list is a scroll container, and a button's press target
              // and ripple reach outside its box by design.
              if (
                (host !== element && host.localName !== 'mx-link-button') ||
                element.matches('.press-target, .ripple')
              ) {
                continue;
              }

              const box = element.getBoundingClientRect();
              const band = host.closest(bands);

              if (
                isOutside(box, viewport) ||
                (band &&
                  element !== band &&
                  isOutside(box, band.getBoundingClientRect()))
              ) {
                found.push(
                  `${host.localName} > ${element.localName}.${element.className}`,
                );
              }
            }

            if (document.documentElement.scrollWidth > viewport.width) {
              found.push('the document');
            }

            return { count: elements.length, outside: found };
          });

          expect(count).toBeGreaterThan(50);
          expect(outside).toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

type TextContrast = Readonly<{ band: string; text: string; ratio: number }>;

/** The contrast of each text in `bands` with the surface that it lies on. */
function readContrasts(page: Page, bands: string): Promise<TextContrast[]> {
  return page.evaluate((selector) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    const channels = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const luminance = (color: string) => {
      const [red, green, blue] = channels(color).map((value) => {
        const share = value / 255;
        return share <= 0.04045
          ? share / 12.92
          : ((share + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
    };
    // The parent in the flat tree, which a slotted element's slot has.
    const parentOf = (element: Element): Element | null =>
      element.assignedSlot ??
      element.parentElement ??
      (element.getRootNode() as ShadowRoot).host;
    const surfaceOf = (element: Element | null): string => {
      for (let node = element; node; node = parentOf(node)) {
        const { backgroundColor } = getComputedStyle(node);

        if (channels(backgroundColor)[3] === 255) {
          return backgroundColor;
        }
      }

      return getComputedStyle(document.body).backgroundColor;
    };

    return [...document.querySelectorAll(selector)].flatMap((band) => {
      const walker = document.createTreeWalker(band, NodeFilter.SHOW_TEXT);
      const found = [];

      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const parent = node.parentElement!;

        if (node.data.trim() && !parent.closest('script')) {
          // A host without a box draws its text in its slot.
          const drawn = node.assignedSlot ?? parent;
          const [light, dark] = [
            luminance(getComputedStyle(drawn).color),
            luminance(surfaceOf(drawn)),
          ].toSorted((a, b) => b - a);

          found.push({
            band: band.className,
            text: node.data.trim(),
            ratio: (light! + 0.05) / (dark! + 0.05),
          });
        }
      }

      return found;
    });
  }, bands);
}

describe('HM11: contrast', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const [path, bands, count] of [
      ['material-x/', '.home-band', 3],
      ['material-x/get-started/', '.get-started-banner', 1],
    ] as const) {
      it(`should give each text of a band on /${path} 4.5:1 with its surface in the ${colorScheme} scheme`, async () => {
        const page = await open(path, 1280, { colorScheme });

        try {
          const contrasts = await readContrasts(page, bands);

          expect(new Set(contrasts.map(({ band }) => band)).size).toBe(count);
          expect(contrasts.filter(({ ratio }) => ratio < 4.5)).toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }

    it(`should draw the Why band on another surface than the page's in the ${colorScheme} scheme`, async () => {
      const page = await open('material-x/', 1280, { colorScheme });

      try {
        const [band, body] = await page.evaluate(() =>
          ['.home-why', 'body'].map(
            (selector) =>
              getComputedStyle(document.querySelector(selector)!)
                .backgroundColor,
          ),
        );

        expect(band).not.toBe(body);
      } finally {
        await page.context().close();
      }
    });
  }
});

/** The shape row's shapes, each with its role (`repo:RD-237` property 1). */
const SHAPE_ROW = [
  ['flower', 'primary'],
  ['clover-4-leaf', 'tertiary-container'],
  ['sunny', 'primary-container'],
  ['pentagon', 'tertiary'],
  ['cookie-4-sided', 'secondary-container'],
  ['puffy-diamond', 'secondary'],
] as const;

type ShapeRow = Readonly<{
  room: Readonly<{ width: number; height: number }>;
  /**
   * The shapes that a visitor sees any part of, by their places in the HTML, as
   * boxes from the room's corner.
   */
  drawn: ReadonlyArray<
    Readonly<{
      index: number;
      left: number;
      top: number;
      width: number;
      height: number;
    }>
  >;
}>;

/**
 * Reads the shape row. A shape is drawn where a hit test finds it, because a
 * hit test follows both the room's clip and the shape's outline.
 */
function readShapeRow(page: Page): Promise<ShapeRow> {
  return page.locator('.home-shapes').evaluate((element) => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' });

    const room = element.getBoundingClientRect();
    const steps = Array.from({ length: 20 }, (_, step) => (step + 0.5) / 20);

    return {
      room: { width: room.width, height: room.height },
      drawn: [...element.children].flatMap((shape, index) => {
        const { left, top, width, height } = shape.getBoundingClientRect();
        const isDrawn = steps.some((x) =>
          steps.some(
            (y) =>
              document.elementFromPoint(left + width * x, top + height * y) ===
              shape,
          ),
        );

        return isDrawn
          ? [
              {
                index,
                left: left - room.left,
                top: top - room.top,
                width,
                height,
              },
            ]
          : [];
      }),
    };
  });
}

describe('HM12: the shape row fits', () => {
  /** How far a box can be from its place because of the engine's rounding. */
  const ROUNDING = 0.1;

  for (const [width, least, most] of [
    [320, 3, 3],
    [412, 3, 3],
    [599, 3, 6],
    [600, 3, 6],
    [840, 3, 6],
    [1280, 6, 6],
    [1920, 6, 6],
  ] as const) {
    describe(`at ${width}px`, () => {
      let row: ShapeRow;

      beforeAll(async () => {
        const page = await open('material-x/', width);

        try {
          row = await readShapeRow(page);
        } finally {
          await page.context().close();
        }
      });

      it(`should draw the first ${least === most ? least : `${least} or more`} shapes and no part of another`, () => {
        expect(row.drawn.length).toBeGreaterThanOrEqual(least);
        expect(row.drawn.length).toBeLessThanOrEqual(most);
        expect(row.drawn.map(({ index }) => index)).toEqual(
          row.drawn.map((_, place) => place),
        );
      });

      it('should draw each shape whole', () => {
        expect(
          row.drawn.filter(
            (box) =>
              box.left < -ROUNDING ||
              box.top < -ROUNDING ||
              box.left + box.width > row.room.width + ROUNDING ||
              box.top + box.height > row.room.height + ROUNDING,
          ),
        ).toEqual([]);
      });

      it('should draw square shapes of one size on one line', () => {
        const [first] = row.drawn;

        for (const box of row.drawn) {
          expect(Math.abs(box.width - box.height)).toBeLessThan(ROUNDING);
          expect(Math.abs(box.width - first!.width)).toBeLessThan(ROUNDING);
          expect(Math.abs(box.top - first!.top)).toBeLessThan(ROUNDING);
        }
      });

      it("should take the room's width, with gaps from 8px to a third of a shape", () => {
        const size = row.drawn[0]!.width;
        const gaps = row.drawn
          .slice(1)
          .map(({ left }, place) => left - row.drawn[place]!.left - size);
        const last = row.drawn.at(-1)!;

        expect(Math.min(...gaps)).toBeGreaterThan(8 - ROUNDING);
        expect(Math.max(...gaps)).toBeLessThan(size / 3 + ROUNDING);
        // The space at each end is less than a gap.
        expect(row.drawn[0]!.left).toBeLessThan(Math.min(...gaps));
        expect(row.room.width - last.left - size).toBeLessThan(
          Math.min(...gaps),
        );
      });

      it(`should have a room ${width < 600 ? 112 : 200}px high`, () => {
        expect(row.room.height).toBeCloseTo(width < 600 ? 112 : 200, 1);
      });
    });
  }

  it('should draw the same row at 1280px with scripts disabled', async () => {
    const [scripted, still] = await Promise.all(
      [true, false].map(async (javaScriptEnabled) => {
        const page = await open('material-x/', 1280, { javaScriptEnabled });

        try {
          return await readShapeRow(page);
        } finally {
          await page.context().close();
        }
      }),
    );

    expect(still!.drawn).toHaveLength(6);
    expect(still).toEqual(scripted);
  });
});

/** The recolor bar's parts, in the page's order. */
const BAR_PARTS = [
  ['label', '.recolor-label'],
  ['seeds', '.recolor .seeds'],
  ['variants', '.recolor mx-connected-button-group'],
  ['dark', '.recolor .dark'],
  ['text', '.recolor .selection'],
] as const;

type BarPart = Readonly<{
  name: string;
  left: number;
  right: number;
  middle: number;
}>;

type BarLines = Readonly<{
  /** The edges of the bar's content. */
  start: number;
  end: number;
  /** Each line's parts, from the top and from the left, as they are drawn. */
  lines: ReadonlyArray<readonly BarPart[]>;
}>;

/** Reads which parts of the recolor bar share a line, by their middles. */
function readBarLines(page: Page): Promise<BarLines> {
  return page.locator('.recolor').evaluate((bar, parts) => {
    const { left: barLeft, right: barRight } = bar.getBoundingClientRect();
    const { paddingLeft, paddingRight } = getComputedStyle(bar);
    const lines: BarPart[][] = [];

    for (const part of parts
      .map(([name, selector]) => {
        const element = document.querySelector(selector)!;
        const { left, right, top, bottom } = element.getBoundingClientRect();
        // The variants' scroll area has a padding, which isn't drawn.
        const style = getComputedStyle(element);

        return {
          name,
          left: left + parseFloat(style.paddingLeft),
          right: right - parseFloat(style.paddingRight),
          middle: (top + bottom) / 2,
        };
      })
      .sort((a, b) => a.middle - b.middle)) {
      const line = lines.at(-1);

      if (line && part.middle - line[0]!.middle < 8) {
        line.push(part);
      } else {
        lines.push([part]);
      }
    }

    return {
      start: barLeft + parseFloat(paddingLeft),
      end: barRight - parseFloat(paddingRight),
      lines: lines.map((line) => line.sort((a, b) => a.left - b.left)),
    };
  }, BAR_PARTS);
}

describe("#1278: the recolor bar's lines", () => {
  const NAMES = BAR_PARTS.map(([name]) => name);
  /** The space between two parts of a line. */
  const GAP = 24;
  const WIDTHS = [
    320, 480, 500, 599, 600, 610, 730, 850, 970, 1160, 1199, 1200, 1280,
  ];
  const bars = new Map<number, BarLines>();

  // A page for each width, because a resize can start a transition of the
  // buttons' sizes.
  for (const width of WIDTHS) {
    beforeAll(async () => {
      const page = await open('material-x/', width);

      try {
        await page.waitForFunction(
          () => !document.querySelector('.recolor :not(:defined)'),
        );
        bars.set(width, await readBarLines(page));
      } finally {
        await page.context().close();
      }
    });
  }

  for (const width of [320, 480, 500, 599, 610, 730, 850, 970, 1160]) {
    it(`should have the label alone on the first line, and the controls in order in lines from the start edge, at ${width}px`, () => {
      const { start, lines } = bars.get(width)!;

      expect(lines[0]!.map(({ name }) => name)).toEqual(['label']);
      expect(lines.flat().map(({ name }) => name)).toEqual(NAMES);

      for (const [first] of lines) {
        expect(Math.abs(first!.left - start), first!.name).toBeLessThan(1);
      }
    });
  }

  for (const width of [600, 730, 970, 1160]) {
    it(`should have the color's text at the start of a line or directly after the switch at ${width}px`, () => {
      const { start, lines } = bars.get(width)!;
      const line = lines.find((parts) =>
        parts.some(({ name }) => name === 'text'),
      )!;
      const text = line.at(-1)!;
      const before = line.at(-2);

      expect(text.name).toBe('text');
      expect(before?.name ?? 'dark').toBe('dark');
      expect(
        Math.abs(text.left - (before ? before.right + GAP : start)),
      ).toBeLessThan(1);
    });
  }

  it('should never have more lines in a wider window', () => {
    const counts = WIDTHS.map((width) => bars.get(width)!.lines.length);

    expect(counts).toEqual(counts.toSorted((a, b) => b - a));
  });

  for (const width of [1200, 1280]) {
    it(`should be on one line, with the color's text at the end edge, at ${width}px`, () => {
      const { end, lines } = bars.get(width)!;

      expect(lines.map((line) => line.map(({ name }) => name))).toEqual([
        NAMES,
      ]);
      expect(Math.abs(lines[0]!.at(-1)!.right - end)).toBeLessThan(1);
    });
  }
});

describe("HM13: the shape row's colors", () => {
  let schemes: Schemes;

  beforeAll(async () => {
    schemes = JSON.parse(await readBuiltFile('schemes.json')) as Schemes;
  });

  /** The six roles' colors in a scheme of the starting variant. */
  const colorsOf = (seed: string, colorScheme: 'light' | 'dark') =>
    SHAPE_ROW.map(([, role]) => {
      const pair =
        schemes.schemes[schemeKey(PROJECTS[0]!.id, seed, STARTING_VARIANT)]![
          schemes.roles.indexOf(role)
        ]!;
      const channels = pair[colorScheme === 'light' ? 0 : 1]
        .match(/[\da-f]{2}/giu)!
        .map((channel) => Number.parseInt(channel, 16));

      return `rgb(${channels.join(', ')})`;
    });
  const readColors = (page: Page) =>
    page
      .locator('.home-shapes > *')
      .evaluateAll((shapes) =>
        shapes.map((shape) => getComputedStyle(shape).backgroundColor),
      );

  /**
   * The scheme that the engine draws the page in, by the page's background in
   * the forced colors of Playwright's engines.
   */
  const FORCED_SCHEMES: Readonly<Record<string, 'light' | 'dark'>> = {
    'rgb(255, 255, 255)': 'light',
    'rgb(0, 0, 0)': 'dark',
  };

  for (const colorScheme of ['light', 'dark'] as const) {
    it(`should give each shape its role's color in the ${colorScheme} scheme`, async () => {
      const page = await open('material-x/', 1280, { colorScheme });

      try {
        await expect(readColors(page)).resolves.toEqual(
          colorsOf(STARTING_SEED, colorScheme),
        );
      } finally {
        await page.context().close();
      }
    });

    it(`should give each shape the new scheme's color after a pick of Blue in the bar in the ${colorScheme} scheme`, async () => {
      const page = await open('material-x/', 1280, { colorScheme });

      try {
        await page.locator('.recolor input[value="blue"]').click();
        await expect
          .poll(() => readColors(page))
          .toEqual(colorsOf('blue', colorScheme));
      } finally {
        await page.context().close();
      }
    });

    // Playwright's WebKit has no forced colors. A full-page screenshot turns
    // the emulation off in Chromium, so the row takes none. Firefox draws the
    // page in the light scheme here, also when the dark one is emulated.
    it.skipIf(ENGINE === 'webkit')(
      `should keep the colors of the page's scheme in forced colors with the ${colorScheme} scheme emulated`,
      async () => {
        const page = await open('material-x/', 1280, {
          colorScheme,
          forcedColors: 'active',
        });

        try {
          const [isForced, background] = await page.evaluate(() => [
            matchMedia('(forced-colors: active)').matches,
            getComputedStyle(document.body).backgroundColor,
          ]);
          const colors = await readColors(page);
          const drawnScheme = FORCED_SCHEMES[background];

          expect(isForced).toBe(true);
          expect(drawnScheme).toBeDefined();
          expect(colors).not.toContain(background);
          expect(colors).toEqual(colorsOf(STARTING_SEED, drawnScheme!));
        } finally {
          await page.context().close();
        }
      },
    );
  }

  it("should give each shape its shape's outline", async () => {
    const outlines = await Promise.all(
      SHAPE_ROW.map(async ([name]) => {
        const css = await readFile(
          resolve(MATERIAL_X, `shape/${name}.css`),
          'utf8',
        );

        return /polygon\([^)]*\)/u.exec(css)![0];
      }),
    );
    const page = await open('material-x/', 1280);

    try {
      const [drawn, expected] = await page.evaluate((polygons) => {
        const probe = document.createElement('div');
        document.body.append(probe);
        const computed = polygons.map((polygon) => {
          probe.style.clipPath = polygon;
          return getComputedStyle(probe).clipPath;
        });
        probe.remove();

        return [
          [...document.querySelectorAll('.home-shapes > *')].map(
            (shape) => getComputedStyle(shape).clipPath,
          ),
          computed,
        ];
      }, outlines);

      expect(expected).not.toContain('none');
      expect(drawn).toEqual(expected);
    } finally {
      await page.context().close();
    }
  });
});

describe('GS1: Get started', () => {
  const steps = byTag(byClass(getStarted, 'steps')[0]!, 'li');
  const tabsOf = (step: Element5) =>
    byTag(step, 'mx-tab').map((tab) => plainText(tab));

  it('should have its banner, with a link to the repository', () => {
    const [banner] = byClass(getStarted, 'get-started-banner');

    expect(plainText(banner!)).toContain("isn't on npm yet");
    expect(attribute(byTag(banner!, 'mx-link-button')[0]!, 'href')).toBe(
      REPOSITORY,
    );
  });

  it('should have the five steps in order, each with a code card', () => {
    expect(steps.map((step) => plainText(byTag(step, 'h2')[0]!))).toEqual([
      'Install',
      'Import what you use',
      'Use the elements',
      'Theme with tokens',
      'Your framework',
    ]);
    expect(steps.map((step) => byClass(step, 'code-card').length)).toEqual([
      1, 1, 1, 1, 1,
    ]);
  });

  it("should have step 1's and step 5's tabs, with the repository's selected", () => {
    expect(tabsOf(steps[0]!)).toEqual([
      'From the repository',
      'npm',
      'pnpm',
      'yarn',
    ]);
    expect(
      byTag(steps[0]!, 'mx-tab').map(
        (tab) => attribute(tab, 'selected') !== undefined,
      ),
    ).toEqual([true, false, false, false]);
    expect(tabsOf(steps[4]!)).toEqual(['React', 'Vue', 'Angular']);
  });

  it("should have Next's four cards as links", () => {
    expect(
      byTag(byClass(getStarted, 'link-cards')[0]!, 'mx-link-card').map(
        (card) => [plainText(byTag(card, 'h3')[0]!), attribute(card, 'href')],
      ),
    ).toEqual([
      ['Components', '/material-x/components/'],
      ['Spec', '/material-x/spec/'],
      ['Storybook', '/storybook/'],
      ['API', '/api/'],
    ]);
  });

  it('should select no item of the rail or the bar', () => {
    expect(
      byTag(getStarted, 'mx-navigation-item').filter(
        (item) => attribute(item, 'selected') !== undefined,
      ),
    ).toEqual([]);
  });
});

describe('SR1: links before the script', () => {
  /** Each link of the page's content with scripts off, as its name and address. */
  async function readLinks(path: string): Promise<Array<[string, string]>> {
    const page = await open(path, 1280, { javaScriptEnabled: false });

    try {
      const links = await page.locator('main').getByRole('link').all();

      return await Promise.all(
        links.map((link) =>
          link.evaluate((anchor): [string, string] => {
            // A material-x link's content is its host's.
            const root = anchor.getRootNode();
            const content = root instanceof ShadowRoot ? root.host : anchor;
            const copy = content.cloneNode(true) as Element;

            // An icon's name, and what a tile hides from its link's name.
            for (const hidden of copy.querySelectorAll(
              'mx-icon, [aria-hidden="true"]',
            )) {
              hidden.remove();
            }

            return [
              [...copy.childNodes]
                .map(({ textContent }) => textContent)
                .join(' ')
                .replaceAll(/\s+/gu, ' ')
                .trim(),
              anchor.getAttribute('href')!,
            ];
          }),
        ),
      );
    } finally {
      await page.context().close();
    }
  }

  // Playwright gives the links of the document before those of shadow roots.
  const sort = (links: ReadonlyArray<[string, string]>) =>
    links.toSorted((a, b) => a.join().localeCompare(b.join()));

  it("should have Home's links with scripts disabled", async () => {
    const links = await readLinks('material-x/');
    const issues = byTag(byClass(home, 'teaser-columns')[0]!, 'a').map(
      (link): [string, string] => [
        plainText(link),
        `${REPOSITORY}/issues/${plainText(link).slice(1)}`,
      ],
    );

    expect(issues).not.toEqual([]);
    expect(sort(links)).toEqual(
      sort([
        ["v0.x What's new", `${REPOSITORY}/releases`],
        ['Get started', '/material-x/get-started/'],
        ['Browse components', '/material-x/components/'],
        ...HOME_TILES.map(([name, href]): [string, string] => [
          `${name} Available`,
          href,
        ]),
        ['Open the map', '/material-x/components/'],
        ['Browse the spec', '/material-x/spec/'],
        ['llms.txt', '/llms.txt'],
        ...issues,
        ['Full roadmap', '/roadmap/'],
        ...['material-x', 'core', 'box-quad', 'drag'].map(
          (directory): [string, string] => [
            'Source',
            `${REPOSITORY}/tree/main/packages/${directory}`,
          ],
        ),
        ['Get started', '/material-x/get-started/'],
        ['Watch on GitHub', REPOSITORY],
      ]),
    );
  });

  it("should have Get started's links with scripts disabled", async () => {
    const links = await readLinks('material-x/get-started/');

    expect(new Set(links.map(([, href]) => href))).toEqual(
      new Set([
        REPOSITORY,
        '/material-x/components/',
        '/material-x/spec/',
        '/storybook/',
        '/api/',
      ]),
    );
  });
});

describe('SR2: no jump, no flash', () => {
  // The chrome is the rows G5's and PL-3's.
  const HIDE_CHROME =
    'body > mx-top-app-bar, .frame > mx-navigation-rail, body > mx-navigation-bar { visibility: hidden; }';
  const compare = (path: string, state: 'off' | 'held', width: number) =>
    compareWithUpgraded(
      browser,
      `${server.url}${path}`,
      state,
      { width, height: 900 },
      { style: HIDE_CHROME },
    );

  for (const path of CONTENT_PAGES) {
    for (const width of [599, 1280]) {
      for (const state of ['off', 'held'] as const) {
        it(
          `should draw the elements on /${path} at ${width}px, ${state}, as upgraded`,
          async () => {
            await expect(compare(path, state, width)).resolves.toEqual({
              animations: [],
              boxes: [],
              images: [],
            });
          },
          COMPARISON_TIMEOUT,
        );
      }
    }
  }
});
