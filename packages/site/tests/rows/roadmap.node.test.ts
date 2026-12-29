/**
 * The Roadmap page (`repo:RD-169`): rows RM1 to RM11 of
 * `.plan/site-roadmap-1/site-roadmap-plan.md`, read from the built site and
 * from the site built with the roadmap's fixture, `tests/fixture/roadmap/`,
 * in the engine of the project. RM5 also holds CG3 of
 * `.plan/site-categories-1/site-categories-plan.md` (`repo:RD-258`), and Home's
 * HM3 that Home draws the same map.
 */
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { PNG } from 'pngjs';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  COMPONENT_ELEMENTS,
  NO_COMPONENT,
} from '../../src/components/elements.ts';
import {
  readDeclaredElements,
  readStatuses,
  STATUS_LABELS,
} from '../../src/components/status.ts';
import {
  joinRoadmap,
  readEntries,
  readReading,
  type Entry,
  type Reading,
} from '../../src/roadmap/roadmap.ts';
import { readCopy } from '../../src/spec/copy.ts';
import { CATEGORIES } from '../support/categories.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { DIST, ENGINE, launchBrowser, openPage } from '../support/site.ts';
import {
  COMPARISON_TIMEOUT,
  compareWithUpgraded,
} from '../support/snapshot.ts';
import {
  attribute,
  COPY,
  type Element,
  find,
  findAll,
  hasClass,
  PAGES,
  textOf,
} from '../support/spec.ts';

const SITE = resolve(import.meta.dirname, '../..');
const FIXTURE = resolve(SITE, 'tests/fixture/roadmap');
const FIXTURE_DIST = resolve(SITE, 'tests/fixture/dist/roadmap');
const REPOSITORY = 'https://github.com/ausginer/material-x';
const MANIFEST = resolve(SITE, '../material-x/custom-elements.json');

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

type Document5 = DefaultTreeAdapterMap['document'];

async function readRoadmapPage(dist: string): Promise<Document5> {
  return parse(await readFile(resolve(dist, 'roadmap/index.html'), 'utf8'));
}

const [
  built,
  fixture,
  entries,
  reading,
  fixtureEntries,
  fixtureReading,
  specCopy,
] = await Promise.all([
  readRoadmapPage(DIST),
  readRoadmapPage(FIXTURE_DIST),
  readEntries(SITE),
  readReading(SITE),
  readEntries(FIXTURE),
  readReading(FIXTURE),
  readCopy(COPY),
]);

/** The addresses of the spec copy's pages. */
const copy = new Set(PAGES.map(({ address }) => address));

const text = (node: Element) => textOf(node).replaceAll(/\s+/gu, ' ').trim();

/** The issue of each card under `node`, in document order. */
function cardIssues(node: DefaultTreeAdapterMap['parentNode']): number[] {
  return findAll(node, (element) => hasClass(element, 'card-issue')).map(
    (link) => Number(text(link).slice(1)),
  );
}

/** Each column's and _Recently shipped_'s cards, by their issues. */
function readPlaces(document: Document5) {
  const section = (selector: (element: Element) => boolean) =>
    cardIssues(find(document, selector)!);
  const column = (name: string) =>
    section(
      (element) => attribute(element, 'aria-labelledby') === `column-${name}`,
    );

  return {
    now: column('now'),
    next: column('next'),
    later: column('later'),
    shipped: section((element) => hasClass(element, 'roadmap-shipped')),
  };
}

describe('RM1: columns', () => {
  it('should place each fixture entry by its reading, in the order of roadmap.json, and the six closed most recently, newest first', () => {
    expect(readPlaces(fixture)).toEqual({
      now: [2, 1],
      next: [3, 4, 7, 8],
      later: [5, 6],
      shipped: [17, 16, 15, 14, 13, 12],
    });
  });

  it('should leave out the entry closed as not planned', () => {
    expect(cardIssues(fixture)).not.toContain(20);
  });

  it('should show six shipped cards with the real files', () => {
    expect(readPlaces(built).shipped).toHaveLength(6);
  });
});

describe('RM2: cards', () => {
  for (const [name, document, list] of [
    ['real', built, entries],
    ['fixture', fixture, fixtureEntries],
  ] as const) {
    it(`should give each ${name} card its entry's title, summary, issue link and spec link`, async () => {
      const cards = findAll(document, (element) =>
        hasClass(element, 'roadmap-card'),
      );
      const read = cards.map((card) => {
        const issue = Number(
          text(find(card, (element) => hasClass(element, 'card-issue'))!).slice(
            1,
          ),
        );
        const spec = find(card, (element) => hasClass(element, 'card-spec'));

        return {
          issue,
          title: text(find(card, ({ tagName }) => tagName === 'h3')!),
          summary: text(find(card, ({ tagName }) => tagName === 'p')!),
          issueHref: attribute(
            find(card, (element) => hasClass(element, 'card-issue'))!,
            'href',
          ),
          specHref: spec ? attribute(spec, 'href') : undefined,
        };
      });
      const byIssue = new Map<number, Entry>(
        list.map((entry) => [entry.issue, entry]),
      );

      expect(read).toEqual(
        read.map(({ issue }) => {
          const { title, summary, page } = byIssue.get(issue)!;

          return {
            issue,
            title,
            summary,
            issueHref: `${REPOSITORY}/issues/${issue}`,
            specHref: page ? `/material-x/spec/${page}/` : undefined,
          };
        }),
      );

      // Each spec link's page is in the build.
      await Promise.all(
        read.flatMap(({ specHref }) =>
          specHref
            ? [
                access(
                  resolve(
                    DIST,
                    specHref.slice('/material-x/'.length),
                    'index.html',
                  ),
                ),
              ]
            : [],
        ),
      );
    });
  }

  it("should name the elements of the fixture's shipped component with elements", () => {
    const badges = findAll(fixture, (element) =>
      hasClass(element, 'roadmap-card'),
    ).find((card) => cardIssues(card)[0] === 13)!;
    const elements = find(badges, (element) =>
      hasClass(element, 'card-elements'),
    )!;

    expect(
      findAll(elements, ({ tagName }) => tagName === 'code').map(text),
    ).toEqual(['mx-badge']);
  });
});

describe("RM3: the reading's date", () => {
  /** The date that the page's paragraph gives. */
  function readDate(document: Document5) {
    const time = find(
      find(document, (element) => hasClass(element, 'roadmap-intro'))!,
      ({ tagName }) => tagName === 'time',
    )!;

    return [attribute(time, 'datetime'), text(time)];
  }

  it("should give the real reading's date", () => {
    expect(readDate(built)).toEqual([
      reading.date,
      new Date(`${reading.date}T00:00:00Z`).toLocaleDateString('en', {
        dateStyle: 'long',
        timeZone: 'UTC',
      }),
    ]);
  });

  it("should give the fixture reading's date", () => {
    expect(readDate(fixture)).toEqual(['2025-03-04', 'March 4, 2025']);
  });
});

describe('RM4: the build refuses a mismatch', () => {
  const one: Entry = { issue: 1, title: 'One', summary: 'One.' };
  const readingOf = (...issues: number[]): Reading => ({
    date: '2025-03-04',
    issues: issues.map((issue) => ({
      issue,
      status: 'In progress',
      state: 'open',
      stateReason: null,
      closedAt: null,
    })),
  });

  it('should fail the build on two entries with one issue', () => {
    expect(inject('roadmapFailOutput')).toContain(
      'Two roadmap entries name #1',
    );
  });

  it('should refuse an entry without a reading', () => {
    expect(() => joinRoadmap([one], readingOf(), copy)).toThrow(
      'The roadmap entry for #1 has no reading',
    );
  });

  it('should refuse a reading of an issue that no entry names', () => {
    expect(() => joinRoadmap([one], readingOf(1, 2), copy)).toThrow(
      'The roadmap reading has #2, which no entry names',
    );
  });

  it('should refuse two entries with one issue', () => {
    expect(() => joinRoadmap([one, one], readingOf(1), copy)).toThrow(
      'Two roadmap entries name #1',
    );
  });

  it('should refuse an entry that names an address outside the copy', () => {
    expect(() =>
      joinRoadmap(
        [{ ...one, page: 'components/segmented-buttons' }],
        readingOf(1),
        copy,
      ),
    ).toThrow(
      "The roadmap entry for #1 names components/segmented-buttons, which the spec copy doesn't hold",
    );
  });

  // `readStatuses` is what the build calls, through `readComponentStates`,
  // to give each component its status, so the row reads the build's refusal
  // and not only the check's.
  it("should refuse a mapping that names an element the manifest doesn't declare", async () => {
    const declared = await readDeclaredElements(MANIFEST);
    const roadmap = {
      date: '2025-03-04',
      columns: { now: [], next: [], later: [] },
      shipped: [],
    };

    expect(() =>
      readStatuses({ components: [], pages: [] }, roadmap, declared, {
        'components/tabs': ['mx-not-an-element'],
      }),
    ).toThrow(
      "components/tabs names mx-not-an-element, which material-x's custom elements manifest doesn't declare: change it in packages/site/src/components/elements.ts",
    );
  });
});

type MapRow = Readonly<{ category: string; glyphs: string[] }>;

/** The map's rows, each with its glyphs' text, and the counts. */
function readMap(document: Document5) {
  const map = find(document, (element) => hasClass(element, 'coverage'))!;

  return {
    rows: findAll(map, (element) => hasClass(element, 'coverage-group')).map(
      (group): MapRow => ({
        category: text(find(group, ({ tagName }) => tagName === 'h3')!),
        glyphs: findAll(group, (element) =>
          hasClass(element, 'glyph-text'),
        ).map(text),
      }),
    ),
    available: text(
      find(map, (element) => hasClass(element, 'coverage-available'))!,
    ),
    inProgress: text(
      find(map, (element) => hasClass(element, 'coverage-in-progress'))!,
    ),
  };
}

describe("RM5: the components' status", () => {
  const fixtureRoadmap = joinRoadmap(fixtureEntries, fixtureReading, copy);

  it("should draw each of the 35 components in its category's row, by title, with the categories in order", () => {
    const { rows } = readMap(built);

    expect(rows.flatMap(({ glyphs }) => glyphs)).toHaveLength(35);
    expect(
      rows.map(({ category, glyphs }) => [
        category,
        glyphs.map((glyph) => glyph.split(':')[0]),
      ]),
    ).toEqual(CATEGORIES);
  });

  // The mapping is the row's own, so a unit that gives a component elements
  // changes none of these statuses.
  it("should give a component with elements available, and the others their entries' statuses", () => {
    const states = readStatuses(
      specCopy,
      fixtureRoadmap,
      new Set(['mx-button']),
      { 'components/buttons': ['mx-button'] },
    );

    expect(
      Object.fromEntries(
        states.map(({ address, status }) => [address, status]),
      ),
    ).toMatchObject({
      'components/buttons': 'available',
      'components/time-pickers': 'in-progress',
      'components/fab-menu': 'planned',
      'components/date-pickers': 'not-started',
    });
  });

  it("should draw each component of the fixture's page with the status that the site's mapping gives it", async () => {
    const states = readStatuses(
      specCopy,
      fixtureRoadmap,
      await readDeclaredElements(MANIFEST),
    );

    expect(states).toHaveLength(35);
    expect(readMap(fixture).rows.flatMap(({ glyphs }) => glyphs)).toEqual(
      states.map(({ title, status }) => `${title}: ${STATUS_LABELS[status]}`),
    );
  });

  it('should count the available components over 35, and those in progress', () => {
    for (const document of [built, fixture]) {
      const { rows, available, inProgress } = readMap(document);
      const glyphs = rows.flatMap(({ glyphs: list }) => list);
      const count = (status: string) =>
        glyphs.filter((glyph) => glyph.endsWith(`: ${status}`)).length;

      expect([available, inProgress]).toEqual([
        `${count('available')}/35`,
        String(count('in progress')),
      ]);
    }
  });
});

// The texts are the row's own, because RM5 takes them from the map that the
// page draws with. The legend has every status, whichever the components have.
describe("#1231: the statuses' texts", () => {
  it('should give each status its own text in the legend', () => {
    const legend = find(built, (element) =>
      hasClass(element, 'coverage-legend'),
    )!;

    expect(
      findAll(legend, ({ tagName }) => tagName === 'li').map((item) => [
        attribute(
          find(item, (element) => hasClass(element, 'glyph'))!,
          'data-status',
        ),
        text(item),
      ]),
    ).toEqual([
      ['available', 'available'],
      ['in-progress', 'in progress'],
      ['planned', 'planned'],
      ['not-started', 'not started'],
    ]);
  });
});

describe('RM6: every element is classified', () => {
  it("should give each element of material-x's manifest to a component or list it as none", async () => {
    const declared = await readDeclaredElements(MANIFEST);
    const classified = new Set([
      ...Object.values(COMPONENT_ELEMENTS).flat(),
      ...NO_COMPONENT,
    ]);

    expect(
      [...declared].filter((tag) => !classified.has(tag)),
      'Classify each element in packages/site/src/components/elements.ts',
    ).toEqual([]);
  });
});

/** `/roadmap/` at `width`. */
async function openRoadmap(
  width: number,
  { javaScriptEnabled = true, ...context }: BrowserContextOptions = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
    ...context,
  });
  await page.goto(`${server.url}roadmap/`);

  if (javaScriptEnabled) {
    await page.waitForFunction(() => customElements.get('mx-card'));
  }

  return page;
}

describe('RM7: the map without color', () => {
  it("should give each glyph's component and status as text in the accessibility tree", async () => {
    const page = await openRoadmap(1280);

    try {
      const snapshot = await page.locator('.coverage-groups').ariaSnapshot();
      const glyphs = readMap(built).rows.flatMap(({ glyphs: list }) => list);

      expect(glyphs).toHaveLength(35);
      expect(
        glyphs.filter((glyph) => !snapshot.includes(`- listitem: "${glyph}"`)),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  it('should tell each pair of statuses apart by a property that is not a color', async () => {
    const page = await openRoadmap(1280);

    try {
      const styles = await page.evaluate(() =>
        [...document.querySelectorAll('.coverage-legend .glyph')].map(
          (glyph) => {
            const style = getComputedStyle(glyph);

            return `${style.borderTopStyle} ${style.backgroundImage === 'none' ? 'none' : style.backgroundImage.split('(')[0]}`;
          },
        ),
      );

      expect(styles).toHaveLength(4);
      expect(new Set(styles).size).toBe(4);
    } finally {
      await page.context().close();
    }
  });
});

/** The count of pixels that differ in two drawings of one size. */
function countDifferences(first: PNG, second: PNG): number {
  let count = 0;

  for (let at = 0; at < first.data.length; at += 4) {
    if (
      [at, at + 1, at + 2].some(
        (channel) =>
          Math.abs(first.data[channel]! - second.data[channel]!) > 32,
      )
    ) {
      count += 1;
    }
  }

  return count;
}

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(ENGINE === 'webkit')(
  '#1042: the glyphs in forced colors',
  () => {
    for (const colorScheme of ['light', 'dark'] as const) {
      const context = { colorScheme, forcedColors: 'active' } as const;

      // One glyph in one place, because glyphs in different places are at
      // different fractions of a pixel, so two equal ones differ too.
      it(`should draw one glyph differently in each status in the ${colorScheme} scheme`, async () => {
        const page = await openRoadmap(1280, context);

        try {
          const glyph = page.locator('.coverage-legend .glyph').first();
          const drawings: Array<readonly [status: string, image: PNG]> = [];

          await glyph.scrollIntoViewIfNeeded();

          for (const status of Object.keys(STATUS_LABELS)) {
            // oxlint-disable-next-line no-await-in-loop -- one status at a time
            await glyph.evaluate((element, name) => {
              (element as HTMLElement).dataset['status'] = name;
            }, status);
            // oxlint-disable-next-line no-await-in-loop -- one status at a time
            drawings.push([status, PNG.sync.read(await glyph.screenshot())]);
          }

          // A screenshot can turn the emulation off.
          await expect(
            page.evaluate(() => matchMedia('(forced-colors: active)').matches),
          ).resolves.toBe(true);
          expect(drawings).toHaveLength(4);
          expect(
            drawings.flatMap(([status, image], index) =>
              drawings
                .slice(index + 1)
                .filter(
                  ([, other]) =>
                    countDifferences(image, other) < image.data.length / 4 / 10,
                )
                .map(([other]) => `${status} as ${other}`),
            ),
          ).toEqual([]);
        } finally {
          await page.context().close();
        }
      });

      it(`should keep the half fill of in progress and the dot of planned in the ${colorScheme} scheme`, async () => {
        const page = await openRoadmap(1280, context);

        try {
          await expect(
            page
              .locator('.coverage-legend .glyph')
              .evaluateAll((glyphs) =>
                glyphs.map(
                  (glyph) =>
                    getComputedStyle(glyph).backgroundImage.split('(')[0],
                ),
              ),
          ).resolves.toEqual([
            'none',
            'linear-gradient',
            'radial-gradient',
            'none',
          ]);
        } finally {
          await page.context().close();
        }
      });

      it(`should draw each glyph in the page's text color in the ${colorScheme} scheme`, async () => {
        const page = await openRoadmap(1280, context);

        try {
          const [text, ...glyphs] = await page.evaluate(() => [
            getComputedStyle(document.body).color,
            ...[...document.querySelectorAll('.coverage-legend .glyph')].map(
              (glyph) => getComputedStyle(glyph).borderTopColor,
            ),
          ]);

          expect(glyphs).toEqual([text, text, text, text]);
        } finally {
          await page.context().close();
        }
      });
    }
  },
);

describe('RM8: links before the script', () => {
  it('should hold each issue and spec link as an <a> with its href, and Open the map as a link, with scripts disabled', async () => {
    const page = await openRoadmap(1280, { javaScriptEnabled: false });

    try {
      const links = await page.evaluate(() =>
        [...document.querySelectorAll('.card-links > *')].map((link) => [
          link.localName,
          link.getAttribute('href'),
        ]),
      );
      const map = page.getByRole('link', { name: 'Open the map' });

      expect(links.length).toBeGreaterThan(0);
      expect(links.filter(([name, href]) => name !== 'a' || !href)).toEqual([]);
      await expect(
        map.evaluate((link) => (link as HTMLAnchorElement).href),
      ).resolves.toBe(`${server.url}components/`);
    } finally {
      await page.context().close();
    }
  });
});

describe('RM9: columns by window', () => {
  /** How the three columns lie: stacked _Now_ first, side by side, or neither. */
  function readLayout(page: Page) {
    return page.evaluate(() => {
      const [now, next, later] = ['now', 'next', 'later'].map((name) =>
        document
          .querySelector(`[aria-labelledby="column-${name}"]`)!
          .getBoundingClientRect(),
      ) as [DOMRect, DOMRect, DOMRect];

      if (now.bottom <= next.top && next.bottom <= later.top) {
        return 'stacked';
      }

      return now.top === next.top &&
        next.top === later.top &&
        now.right <= next.left &&
        next.right <= later.left
        ? 'side by side'
        : 'neither';
    });
  }

  for (const javaScriptEnabled of [true, false]) {
    for (const [width, layout] of [
      [599, 'stacked'],
      [700, 'stacked'],
      [840, 'side by side'],
      [1280, 'side by side'],
    ] as const) {
      it(`should lay out the columns ${layout} at ${width}px${javaScriptEnabled ? '' : ', scripts off'}`, async () => {
        const page = await openRoadmap(width, { javaScriptEnabled });

        try {
          await expect(readLayout(page)).resolves.toBe(layout);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('RM10: no jump, no flash, no runtime', () => {
  /**
   * Whether a difference's key is an element of the page's own: a card, or
   * _Open the map_. The chrome is G5's and PL-3's, and the top app bar has 3
   * link buttons before it. G2 reads the page's scripts.
   */
  const isPage = (key: string) =>
    key.startsWith('mx-card ') ||
    /^mx-link-button #(?:[3-9]|\d{2,}) /u.test(key);

  async function comparePage(width: number, state: 'off' | 'held') {
    const { animations, boxes, images } = await compareWithUpgraded(
      browser,
      `${server.url}roadmap/`,
      state,
      { width, height: 900 },
    );

    return {
      animations,
      boxes: boxes.filter(isPage),
      images: images.filter(isPage),
    };
  }

  for (const width of [599, 1280]) {
    for (const state of ['off', 'held'] as const) {
      it(
        `should draw the cards and Open the map at ${width}px, ${state}, as upgraded`,
        async () => {
          await expect(comparePage(width, state)).resolves.toEqual({
            animations: [],
            boxes: [],
            images: [],
          });
        },
        COMPARISON_TIMEOUT,
      );
    }
  }
});

describe('RM11: search', () => {
  // Of the roadmap's text, _recolored_ is only in the theme picker's
  // summary. Pagefind also finds the words that share its stem, as Home's.
  it("should find /roadmap/ by a word of an entry's summary alone, in the section Roadmap", async () => {
    const page = await openRoadmap(1280);

    try {
      await page.keyboard.press('Control+K');
      await page.keyboard.type('recolored');
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector('mx-search-view [role="status"]')!
                .textContent,
          ),
        )
        .toMatch(/result/u);

      await expect(
        page.evaluate(() =>
          [
            ...document.querySelectorAll('mx-search-view mx-list-link-item'),
          ].map((item) => [
            item.getAttribute('href'),
            item.querySelector('[slot="overline"]')?.textContent.trim(),
          ]),
        ),
      ).resolves.toContainEqual(['/material-x/roadmap/', 'Roadmap']);
    } finally {
      await page.context().close();
    }
  });
});
