/**
 * The Components page and the component pages (`repo:RD-172`): rows CP1 to
 * CP6, CC1 to CC16, CS1 and CG1 to CG4 of
 * `.plan/site-components-1/site-components-plan.md`, read from the built
 * site, from the site built with the roadmap's fixture and from functions of
 * the build, in the engine of the project. CP1, CP4, CC9 and CC10 also hold
 * CG1 and CG2 of `.plan/site-categories-1/site-categories-plan.md`
 * (`repo:RD-258`), and the rows of #1163 the rest of CG2 and CG5. The rows
 * S19 to S21 of `.plan/scroll-field-1/scroll-field-plan.md` (`repo:RD-262`) are
 * here too: CP1 and CG1 hold them with the rows of #956, and `/roadmap/`'s RM5
 * and the spec pages' SP12 hold the rest of S19. RC1 to RC4 are those of
 * `.plan/site-replaced-components-1/site-replaced-components-plan.md`
 * (`repo:RD-272`).
 */
import { execFileSync } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import fonts from '../../fonts/fonts.json' with { type: 'json' };
import { COMPONENT_CATEGORIES } from '../../src/components/categories.ts';
import {
  checkContent,
  readContentEntries,
  type ContentFacts,
  type ContentFile,
} from '../../src/components/content.ts';
import {
  readControls,
  readDeclarations,
  type Declaration,
} from '../../src/components/declarations.ts';
import { COMPONENT_ELEMENTS } from '../../src/components/elements.ts';
import { COMPONENT_ICONS } from '../../src/components/icons.ts';
import { hasPage, tilePath } from '../../src/components/pages.ts';
import { ABSENT } from '../../src/components/playground-values.ts';
import {
  readDeclaredElements,
  readStatuses,
} from '../../src/components/status.ts';
import {
  checkSections,
  findStories,
  readStories,
} from '../../src/components/stories.ts';
import {
  joinRoadmap,
  readEntries,
  readReading,
} from '../../src/roadmap/roadmap.ts';
import { findChanges } from '../../src/snapshot/page.ts';
import { readCopy } from '../../src/spec/copy.ts';
import { SEEDS } from '../../src/theme/seeds.ts';
import { CATEGORIES } from '../support/categories.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  listPages,
  openPage,
  openPicker,
  waitForFonts,
} from '../support/site.ts';
import {
  compareWithUpgraded,
  type LoadState,
  openState,
} from '../support/snapshot.ts';
import {
  attribute,
  COPY,
  type Element as Element5,
  find,
  findAll,
  FIXTURE_DIST as SPEC_FIXTURE_DIST,
  hasClass,
  textOf,
} from '../support/spec.ts';
import {
  findCutPreviews,
  readTileLayout,
  readTiles,
} from '../support/tiles.ts';

const SITE = resolve(import.meta.dirname, '../..');
const MATERIAL_X = resolve(SITE, '../material-x');
const MANIFEST = resolve(MATERIAL_X, 'custom-elements.json');
const FIXTURE_DIST = resolve(SITE, 'tests/fixture/dist/roadmap');
const REPOSITORY = 'https://github.com/ausginer/material-x';
const BASE = '/';
const BUTTONS = 'components/buttons';
const SCROLL_FIELDS = 'components/scroll-fields';
const BUTTONS_PATH = `material-x/${BUTTONS}`;
const SCROLL_FIELDS_PATH = `material-x/${SCROLL_FIELDS}`;

/** One frame of a component page's tabs, as `openWithScripts` records it. */
type TabFrame = Readonly<{
  loading: boolean;
  /**
   * How far the load is with the section bar's script: `before` the parser adds
   * it, `inside` while it is in the page and hasn't run, as when the page stops
   * inside its text, or `after` it has run. A page that stops after the
   * script's end tag is at `after`, with no section parsed.
   */
  stage: 'before' | 'inside' | 'after';
  /** The length of the script's text that the parser has added. */
  scriptLength: number;
  /** Whether the frame draws the tabs: the bar and its tabs are visible. */
  bar: boolean;
  shown: readonly string[];
  current: readonly string[];
  drawn: readonly string[];
}>;

type Document5 = DefaultTreeAdapterMap['document'];

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

async function readPage(path: string, dist: string = DIST): Promise<Document5> {
  return parse(await readFile(resolve(dist, path, 'index.html'), 'utf8'));
}

// The run's directory is the repository's root or the site's, so each reader
// is given its path.
const [copy, planned, reading, declared, declarations, content] =
  await Promise.all([
    readCopy(COPY),
    readEntries(SITE),
    readReading(SITE),
    readDeclaredElements(MANIFEST),
    readDeclarations(MANIFEST),
    readContentEntries(resolve(SITE, 'src/components/content')),
  ]);
const roadmap = joinRoadmap(
  planned,
  reading,
  new Set(copy.pages.map(({ address }) => address)),
);
// Each entry's file is relative to the site's root, as in the build.
const entries = new Map(
  [...content].map(([name, { file, entry }]) => [
    name,
    { file: relative(SITE, resolve(file)), entry },
  ]),
);
const states = readStatuses(copy, roadmap, declared);
const withPage = states.filter(hasPage);
/** The components with a page by category, in `repo:RD-258`'s order. */
const withPageByCategory = CATEGORIES.map(
  ([category, titles]) =>
    [
      category,
      titles.flatMap(
        (title) => withPage.find((state) => state.title === title) ?? [],
      ),
    ] as const,
);
const nameOf = (address: string) => address.slice(address.lastIndexOf('/') + 1);
const [index, fixtureIndex, buttons] = await Promise.all([
  readPage('material-x/components'),
  readPage('material-x/components', FIXTURE_DIST),
  readPage(BUTTONS_PATH),
]);
const pages = new Map(
  await Promise.all(
    withPage.map(
      async ({ address }) =>
        [address, await readPage(`material-x/${address}`)] as const,
    ),
  ),
);

const text = (node: Element5) => textOf(node).replaceAll(/\s+/gu, ' ').trim();
const byClass = (node: DefaultTreeAdapterMap['parentNode'], name: string) =>
  findAll(node, (element) => hasClass(element, name));

/** The names of the sections of `address`'s page, in order. */
const ids = (address: string) =>
  byClass(pages.get(address)!, 'component-section').map((section) =>
    attribute(section, 'id')!,
  );

const STATUS_TITLES = {
  available: 'Available',
  'in-progress': 'In progress',
  planned: 'Planned',
  'not-started': 'Not started',
} as const;

describe('CP1: tiles', () => {
  it('should draw the six categories in order, each with its count of available components and its components by title', () => {
    expect(
      byClass(index, 'components-group').map((section) => [
        text(find(section, ({ tagName }) => tagName === 'h2')!),
        readTiles(section).map(({ name }) => name),
      ]),
    ).toEqual(
      CATEGORIES.map(([category, titles]) => [
        `${category} ${states.filter(({ title, status }) => titles.includes(title) && status === 'available').length} of ${titles.length} available`,
        titles,
      ]),
    );
  });

  it('should draw a tile for each of the 35 components, with its glyph, name, status and first element', () => {
    expect(states).toHaveLength(35);
    expect(
      readTiles(index).map(({ name, status, tag, glyph }) => ({
        name,
        status,
        tag,
        glyph,
      })),
    ).toEqual(
      states.map(({ title, status, elements }) => ({
        name: title,
        status: STATUS_TITLES[status],
        tag: elements[0] ?? null,
        glyph: status,
      })),
    );
  });
});

describe('RC1: the components that the spec copy leaves out', () => {
  it("should be no component of the site, which has the copy's 34 entries whose page it holds", () => {
    const held = new Set(copy.pages.map(({ address }) => address));

    expect(copy.components).toHaveLength(34);
    expect(copy.components.filter(({ address }) => !held.has(address))).toEqual(
      [],
    );
    expect(copy.replaced).toEqual([
      { title: 'Segmented buttons', instead: 'components/button-groups' },
      { title: 'Navigation drawer', instead: 'components/navigation-rail' },
    ]);
  });

  it.each([
    ['/material-x/components/', 'material-x/components'],
    ['/roadmap/', 'roadmap'],
    ['Home', 'material-x'],
  ])('should have no tile and no glyph on %s', async (_, path) => {
    const document = await readPage(path);
    const drawn = [
      ...byClass(document, 'tile'),
      ...byClass(document, 'glyph-text'),
    ].map(text);

    expect(drawn.length).toBeGreaterThan(0);
    expect(
      drawn.filter((each) => /segmented button|navigation drawer/iu.test(each)),
    ).toEqual([]);
  });
});

describe('CP2: where a tile leads', () => {
  const tiles = readTiles(index);

  it('should lead each tile of a component with a page to that page, and each other one to its spec page, which exist', async () => {
    expect(tiles.map(({ href }) => href)).toEqual(
      states.map((state) => `${BASE}${tilePath(state)}`),
    );
    await Promise.all(
      tiles.map(({ href }) =>
        access(resolve(DIST, href!.slice(BASE.length), 'index.html')),
      ),
    );
  });

  it('should hold each tile as a link with its href, with scripts disabled', async () => {
    const page = await openComponents(1280, { javaScriptEnabled: false });

    try {
      const links = await page.evaluate(() =>
        [...document.querySelectorAll('mx-link-card.tile')].map(
          (card) =>
            card.shadowRoot?.querySelector('a')?.getAttribute('href') ?? null,
        ),
      );

      expect(links).toEqual(tiles.map(({ href }) => href));
    } finally {
      await page.context().close();
    }
  });
});

/** Loads `path` in `page`, and waits until its elements are defined. */
async function load(page: Page, path: string): Promise<void> {
  await page.goto(`${server.url}${path}`);
  await page.waitForFunction(
    () =>
      customElements.get('mx-link-card') &&
      customElements.get('mx-connected-button-group') &&
      customElements.get('mx-link-tabs'),
  );
  await waitForFonts(page);
}

/**
 * `/material-x/components/` at `width`, with its elements defined.
 */
async function openComponents(
  width: number,
  {
    javaScriptEnabled = true,
    hasTouch = false,
    path = 'material-x/components/',
  } = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
    hasTouch,
  });

  if (javaScriptEnabled) {
    await load(page, path);
  } else {
    await page.goto(`${server.url}${path}`);
    await waitForFonts(page);
  }

  return page;
}

/** The choices of the filter and of the playground's controls. */
const CHOICES =
  '.status-filter mx-switch-button, .control mx-switch-button, .control mx-switch';

/**
 * Scrolls `choice` to the middle of the window and of each area around it that
 * a visitor can scroll, and reads whether it is then whole in the window and in
 * each area that clips it. It leaves an `overflow: hidden` area as it is,
 * because only a script scrolls one.
 */
function bringIntoView(choice: Locator): Promise<boolean> {
  return choice.evaluate((element) => {
    // A choice's host may have no box of its own.
    const box = element.shadowRoot!.querySelector('.host') ?? element;
    const page = document.documentElement;
    const clips: Element[] = [];

    for (
      let area: Element = element;
      area !== document.body;
      area =
        area.assignedSlot ??
        area.parentElement ??
        (area.getRootNode() as ShadowRoot).host
    ) {
      const { display, overflowX, overflowY } = getComputedStyle(area);

      if (
        display !== 'contents' &&
        (overflowX !== 'visible' || overflowY !== 'visible')
      ) {
        clips.push(area);
      }
    }

    const middle = ({ left, right, top, bottom }: DOMRect) =>
      [(left + right) / 2, (top + bottom) / 2] as const;

    for (const area of clips) {
      const { overflowX, overflowY } = getComputedStyle(area);
      const [x, y] = middle(box.getBoundingClientRect());
      const [areaX, areaY] = middle(area.getBoundingClientRect());

      area.scrollBy({
        left: /auto|scroll/u.test(overflowX) ? x - areaX : 0,
        top: /auto|scroll/u.test(overflowY) ? y - areaY : 0,
        behavior: 'instant',
      });
    }

    const [x, y] = middle(box.getBoundingClientRect());

    page.scrollBy({
      left: x - page.clientWidth / 2,
      top: y - page.clientHeight / 2,
      behavior: 'instant',
    });

    const { left, right, top, bottom } = box.getBoundingClientRect();

    return [
      new DOMRect(0, 0, page.clientWidth, page.clientHeight),
      ...clips.map((area) => area.getBoundingClientRect()),
    ].every(
      (area) =>
        left >= area.left - 0.5 &&
        right <= area.right + 0.5 &&
        top >= area.top - 0.5 &&
        bottom <= area.bottom + 0.5,
    );
  });
}

/**
 * Scrolls to each choice of the filter or of the playground's controls as a
 * visitor can, and presses it, the last of a group first, so that each press
 * changes it.
 */
async function pressChoices(page: Page): Promise<void> {
  const choices = page.locator(CHOICES);

  for (let at = (await choices.count()) - 1; at >= 0; at -= 1) {
    const choice = choices.nth(at);
    const isChecked = () =>
      choice.evaluate(
        (element) => (element as HTMLElement & { checked: boolean }).checked,
      );
    // oxlint-disable-next-line no-await-in-loop -- one press at a time
    const before = await isChecked();

    expect(
      // oxlint-disable-next-line no-await-in-loop -- one choice at a time
      await bringIntoView(choice),
      // oxlint-disable-next-line no-await-in-loop -- one choice at a time
      `${page.url()}: ${await choice.textContent()} in view`,
    ).toBe(true);
    // oxlint-disable-next-line no-await-in-loop -- one press at a time
    await choice.click();
    // oxlint-disable-next-line no-await-in-loop -- read after the press
    const isSwitch = await choice.evaluate(
      ({ localName }) => localName === 'mx-switch',
    );
    // oxlint-disable-next-line no-await-in-loop -- read after the press
    expect(await isChecked()).toBe(isSwitch ? !before : true);
  }
}

describe('CP3: previews', () => {
  it("should hold each page's entry's preview in its tile, inert, and the placeholder with its icon in each other tile", () => {
    const tiles = readTiles(index);

    expect(
      tiles.map(({ preview }) => ({
        inert: attribute(preview, 'inert') !== undefined,
        placeholder: attribute(
          byClass(preview, 'tile-placeholder')[0] ?? preview,
          'data-icon',
        ),
      })),
    ).toEqual(
      states.map((state) =>
        hasPage(state)
          ? { inert: true, placeholder: undefined }
          : { inert: false, placeholder: COMPONENT_ICONS[state.address] },
      ),
    );
  });

  it("should keep each preview's elements out of the tab order", async () => {
    const page = await openComponents(1280);

    try {
      // An element that takes focus is a tab stop unless it is inert.
      const stops = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.tile-preview *')]
          .filter((element) => {
            element.focus();
            return document.activeElement === element;
          })
          .map(({ localName }) => localName),
      );

      expect(stops).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  it("should keep each tile's name to its component's name and status", async () => {
    const page = await openComponents(1280);
    const expected = states.map(
      ({ title, status }) => `${title} ${STATUS_TITLES[status]}`,
    );

    try {
      // Only Chromium gives its own tree. Playwright computes the names in the
      // others, and doesn't read `inert`.
      if (ENGINE === 'chromium') {
        const session = await page.context().newCDPSession(page);
        const { nodes } = await session.send('Accessibility.getFullAXTree');

        expect(
          nodes
            .filter(({ role }) => role?.value === 'link')
            .map(({ name }) => String(name?.value)),
        ).toEqual(expect.arrayContaining(expected));
      } else {
        const counts = await Promise.all(
          expected.map((name) =>
            page.getByRole('link', { name, exact: true }).count(),
          ),
        );

        expect(expected.filter((_, at) => counts[at] !== 1)).toEqual([]);
      }
    } finally {
      await page.context().close();
    }
  });

  it("should follow the tile's link on a click on its preview", async () => {
    const page = await openComponents(1280);

    try {
      // An inert element takes no pointer event, so the press is at its
      // place and reaches the card.
      const box = (await page
        .locator(`.tile[href="${BASE}${BUTTONS_PATH}/"] .tile-preview`)
        .boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForURL(`${server.url}material-x/components/buttons/`);
    } finally {
      await page.context().close();
    }
  });
});

describe('CP4: the filter', () => {
  /** The shown tiles' statuses and the shown categories. */
  function readShown(page: Page) {
    return page.evaluate(() => ({
      tiles: [...document.querySelectorAll<HTMLElement>('.tiles > li')]
        .filter((item) => item.checkVisibility())
        .map((item) => item.dataset['status']),
      categories: [
        ...document.querySelectorAll<HTMLElement>('.components-group'),
      ]
        .filter((section) => section.checkVisibility())
        .map((section) =>
          section.querySelector('h2')!.firstChild!.textContent!.trim(),
        ),
    }));
  }

  it("should choose All on load, with each choice's count its tiles' count", async () => {
    const page = await openComponents(1280);

    try {
      const choices = await page.evaluate(() => ({
        value: document.querySelector<HTMLElement & { value: string }>(
          '.status-filter',
        )!.value,
        counts: [
          ...document.querySelectorAll('.status-filter mx-switch-button'),
        ].map((button) => [
          button.getAttribute('value'),
          Number(button.querySelector('.filter-count')!.textContent),
        ]),
      }));
      const count = (status: string) =>
        states.filter((state) => state.status === status).length;

      expect(choices).toEqual({
        value: 'all',
        counts: [
          ['all', 35],
          ...Object.keys(STATUS_TITLES).map((status) => [
            status,
            count(status),
          ]),
        ],
      });
    } finally {
      await page.context().close();
    }
  });

  it('should show only the tiles of the chosen status and their categories, then every tile again', async () => {
    const page = await openComponents(1280);
    // A status that has tiles. Those of the available ones are in each category.
    const { status: chosen } =
      states.find(({ status }) => status !== 'available') ?? states[0]!;
    const shown = states.filter(({ status }) => status === chosen);

    try {
      await page
        .getByRole('switch', {
          name: new RegExp(`^${STATUS_TITLES[chosen]}`, 'u'),
        })
        .click();
      await expect(readShown(page)).resolves.toEqual({
        tiles: shown.map(() => chosen),
        categories: CATEGORIES.filter(([, titles]) =>
          shown.some(({ title }) => titles.includes(title)),
        ).map(([category]) => category),
      });

      await page.getByRole('switch', { name: /^All/u }).click();
      await expect(readShown(page)).resolves.toEqual({
        tiles: states.map(({ status }) => status),
        categories: CATEGORIES.map(([category]) => category),
      });
    } finally {
      await page.context().close();
    }
  });

  it('should show every tile with scripts disabled', async () => {
    const page = await openComponents(1280, { javaScriptEnabled: false });

    try {
      await expect(readShown(page)).resolves.toMatchObject({
        tiles: states.map(({ status }) => status),
      });
    } finally {
      await page.context().close();
    }
  });

  it('should show All again after a reload', async () => {
    const page = await openComponents(1280);

    try {
      await page.getByRole('switch', { name: /^Not started/u }).click();
      await page.reload();
      await page.waitForFunction(() =>
        customElements.get('mx-connected-button-group'),
      );
      await expect(readShown(page)).resolves.toMatchObject({
        tiles: states.map(({ status }) => status),
      });
    } finally {
      await page.context().close();
    }
  });
});

describe('CP6: whole previews', () => {
  for (const width of [360, 599, 840, 1280]) {
    it(`should draw each tile in its column and each preview whole at ${width}px`, async () => {
      const page = await openComponents(width);

      try {
        const cut = await findCutPreviews(page, '.tiles');

        expect(cut).toEqual([]);
      } finally {
        await page.context().close();
      }
    });

    it(`should give each card its cell's box, 12px from the next card in both directions, at ${width}px (#816)`, async () => {
      const page = await openComponents(width);

      try {
        const { misfit, columns, rows, wrapped } = await readTileLayout(
          page,
          '.tiles',
        );

        expect(misfit).toEqual([]);
        expect(rows.length).toBeGreaterThan(0);
        expect(new Set([...columns, ...rows])).toEqual(new Set([12]));

        // A row of four with a name on two lines, whose other cards would
        // otherwise end above it.
        if (width === 1280) {
          expect(wrapped.length).toBeGreaterThan(0);
          expect(columns.length).toBeGreaterThan(0);
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('#1086: the examples in the tiles', () => {
  const previewOf = (name: string) =>
    `.tile[href="${BASE}material-x/components/${name}/"] .tile-preview`;

  it('should draw the label of the select in the tile of Menus', async () => {
    const page = await openComponents(1280);

    try {
      const label = await page.evaluate((selector) => {
        const preview = document.querySelector(selector)!;
        const slotted = preview.querySelector('mx-select > [slot="label"]');

        if (!slotted) {
          return null;
        }

        const area = preview.getBoundingClientRect();
        const box = slotted.getBoundingClientRect();

        return {
          text: slotted.textContent,
          isDrawn:
            slotted.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }) &&
            box.width > 0 &&
            box.height > 0,
          isInside:
            box.left >= area.left &&
            box.right <= area.right &&
            box.top >= area.top &&
            box.bottom <= area.bottom,
        };
      }, previewOf('menus'));

      expect(label).toEqual({ text: 'Fruit', isDrawn: true, isInside: true });
    } finally {
      await page.context().close();
    }
  });

  for (const width of [360, 1280]) {
    it(`should draw a whole mx-snackbar in the tile of Snackbar, as an open one, at ${width}px`, async () => {
      const page = await openComponents(width);

      try {
        const read = await page.evaluate(async (selector) => {
          const preview = document.querySelector(selector)!;
          const example =
            preview.querySelector<HTMLElementTagNameMap['mx-snackbar']>(
              'mx-snackbar',
            );

          if (!example) {
            return null;
          }

          const readLook = (snackbar: Element) => {
            const container =
              snackbar.shadowRoot!.querySelector('[part="impl"]')!;
            const { backgroundColor, borderRadius, boxShadow, color, opacity } =
              getComputedStyle(container);
            const box = container.getBoundingClientRect();
            const message = document.createRange();
            message.selectNodeContents(
              [...snackbar.childNodes].find((node) =>
                node.textContent!.trim(),
              )!,
            );
            const text = message.getBoundingClientRect();

            return {
              backgroundColor,
              borderRadius,
              boxShadow,
              color,
              opacity,
              textStart: Math.round(text.left - box.left),
              textOffCenter: Math.round(
                text.top + text.height / 2 - (box.top + box.height / 2),
              ),
            };
          };
          const area = preview.getBoundingClientRect();
          const container = example.shadowRoot!.querySelector('[part="impl"]')!;
          const box = container.getBoundingClientRect();
          const inTile = {
            isVisible: container.checkVisibility(),
            isWhole:
              box.width > 0 &&
              box.left >= area.left &&
              box.right <= area.right &&
              box.top >= area.top &&
              box.bottom <= area.bottom,
            isSilent:
              example.closest('[inert]')?.getAttribute('aria-hidden') ===
              'true',
            look: readLook(example),
          };

          const open = example.cloneNode(true) as typeof example;
          document.body.append(open);
          open.show();
          await Promise.all(
            open.shadowRoot!.getAnimations().map(({ finished }) => finished),
          );

          return { inTile, open: readLook(open) };
        }, previewOf('snackbar'));

        expect(read?.inTile).toEqual({
          isVisible: true,
          isWhole: true,
          isSilent: true,
          look: read?.open,
        });
        expect(read?.open).toMatchObject({
          opacity: '1',
          textStart: 16,
          textOffCenter: 0,
        });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should draw the cards in the tiles of Cards and Dialogs with the padding and the color that they have outside a tile', async () => {
    const page = await openComponents(1280);

    try {
      const looks = await page.evaluate(
        (selectors) =>
          selectors.map((selector) => {
            const card = document.querySelector(`${selector} > mx-card`)!;
            const outside = card.cloneNode(true) as Element;
            document.querySelector('main')!.append(outside);

            const [inTile, expected] = [card, outside].map((each) => {
              const { backgroundColor, padding } = getComputedStyle(each);
              return { backgroundColor, padding };
            });

            return { inTile, expected };
          }),
        ['cards', 'dialogs'].map(previewOf),
      );

      expect(looks.map(({ inTile }) => inTile)).toEqual(
        looks.map(({ expected }) => expected),
      );
    } finally {
      await page.context().close();
    }
  });
});

describe("CP5: the sources' line", () => {
  const readDate = (document: Document5) => {
    const time = find(
      byClass(document, 'components-sources')[0]!,
      ({ tagName }) => tagName === 'time',
    )!;
    return [attribute(time, 'datetime'), text(time)];
  };

  it("should give the real reading's date", async () => {
    const { date } = await readReading(SITE);

    expect(readDate(index)).toEqual([
      date,
      new Date(`${date}T00:00:00Z`).toLocaleDateString('en', {
        dateStyle: 'long',
        timeZone: 'UTC',
      }),
    ]);
  });

  it("should give the fixture reading's date", () => {
    expect(readDate(fixtureIndex)).toEqual(['2025-03-04', 'March 4, 2025']);
  });
});

describe('CC1: routes', () => {
  it('should build a page for each component with a page, and no other route under /material-x/components/', async () => {
    const files = await readdir(resolve(DIST, 'material-x/components'), {
      recursive: true,
    });
    const built = files
      .filter((file) => file.endsWith('index.html'))
      .map((file) => `components/${file}`.replace(/\/?index\.html$/u, ''))
      .sort();

    expect(built).toEqual(
      ['components', ...withPage.map(({ address }) => address)].sort(),
    );
    expect(withPage).toHaveLength(35);
  });

  it('should give no page to a component that a fixture mapping gives no element, and lead its tile to its spec page', () => {
    const { [BUTTONS]: _, ...mapping } = COMPONENT_ELEMENTS;
    const fixture = readStatuses(copy, roadmap, declared, mapping);
    const fixtureButtons = fixture.find(({ address }) => address === BUTTONS)!;

    expect(hasPage(fixtureButtons)).toBe(false);
    expect(tilePath(fixtureButtons)).toBe(`material-x/spec/${BUTTONS}/`);
  });
});

/** The header card's rows: each element, its import and its size. */
function readHeader(document: Document5) {
  const card = byClass(document, 'component-header')[0]!;
  const rows = findAll(
    find(card, ({ tagName }) => tagName === 'tbody')!,
    ({ tagName }) => tagName === 'tr',
  );

  return {
    elements: rows.map((row) =>
      findAll(row, ({ tagName }) => tagName === 'td').map(text),
    ),
    status: text(findAll(card, ({ tagName }) => tagName === 'dd')[0]!),
    links: Object.fromEntries(
      [
        'spec-link',
        'spec-markdown-link',
        'storybook-link',
        'source-link',
        'original-link',
      ].map((name) => [name, attribute(byClass(card, name)[0]!, 'href')]),
    ),
  };
}

describe('CC2: the header card', () => {
  it("should list Buttons' elements with their imports, its status, and its links", async () => {
    const stories = await readFile(
      resolve(MATERIAL_X, 'src/button/button.stories.tsx'),
      'utf8',
    );
    const title = /title: '(?<title>[^']+)'/u.exec(stories)!.groups!['title']!;
    const { elements, status, links } = readHeader(buttons);

    expect(elements.map(([tag, line]) => [tag, line])).toEqual([
      ['mx-button', "import '@ydinjs/material-x/button/button.js';"],
      ['mx-link-button', "import '@ydinjs/material-x/button/link-button.js';"],
      [
        'mx-switch-button',
        "import '@ydinjs/material-x/button/switch-button.js';",
      ],
    ]);
    expect(status).toBe('Available');
    expect(links).toEqual({
      'spec-link': `${BASE}material-x/spec/components/buttons/`,
      'spec-markdown-link': `${BASE}material-x/spec/components/buttons.md`,
      'storybook-link': `${BASE}storybook/?path=/docs/${title.toLowerCase().replaceAll(/[^a-z0-9]+/gu, '-')}--docs`,
      'source-link': `${REPOSITORY}/tree/main/packages/material-x/src/button/`,
      'original-link': copy.pages.find(({ address }) => address === BUTTONS)!
        .tabs[0]!.url,
    });
  });
});

describe('CC3: sizes', () => {
  it("should give each element's size on each page as size-limit gives its row, in kB to one decimal", () => {
    const stdout = execFileSync(
      resolve(MATERIAL_X, 'node_modules/.bin/size-limit'),
      ['--json'],
      { cwd: MATERIAL_X, encoding: 'utf8' },
    );
    const sizes = new Map(
      (JSON.parse(stdout) as Array<{ name: string; size: number }>).map(
        ({ name, size }) => [name, size],
      ),
    );
    const read = [...pages].flatMap(([address, document]) =>
      readHeader(document).elements.map(([tag, , size]) => [
        address,
        tag,
        size,
      ]),
    );

    expect(read).toEqual(
      withPage.flatMap(({ address, elements }) =>
        elements.map((tag) => {
          const row = declarations
            .get(tag)!
            .path.replace(/^src\//u, '')
            .replace(/\.ts$/u, '');

          return [address, tag, `${(sizes.get(row)! / 1000).toFixed(1)} kB`];
        }),
      ),
    );
  });
});

/**
 * The section bar's tabs show one section at a time in their place (#852,
 * `repo:RD-190`). These rows read Buttons, whose sections are, in order, 624px,
 * 764px, 3,521px and 236px high at 1280px.
 */
describe('CC4: the section bar', () => {
  it("should link its tabs to the page's sections in order, without tabs for sections a page leaves out", () => {
    for (const [address, document] of pages) {
      const tabs = findAll(
        document,
        ({ tagName }) => tagName === 'mx-link-tab',
      );
      const sections = byClass(document, 'component-section').map(
        (section) => `#${attribute(section, 'id')}`,
      );

      expect(
        tabs.map((tab) => attribute(tab, 'href')),
        address,
      ).toEqual(sections);
      expect(sections.slice(0, 1), address).toEqual(['#playground']);
      expect(sections.at(-1), address).toBe('#accessibility');
    }

    expect(
      findAll(
        pages.get('components/app-bars')!,
        ({ tagName }) => tagName === 'mx-link-tab',
      ).map(text),
    ).toEqual(['Playground', 'Tokens', 'Accessibility']);
  });

  /** The window's height, and the tabs' place in it after a scroll. */
  const HEIGHT = 900;
  const BAR = 200;
  const TOP_BAR = 64;
  const LOW = 600;

  /**
   * The sections that the page displays, the tabs with `aria-current`, the
   * tabs' place in the window and the address.
   */
  async function readView(page: Page) {
    return await page.evaluate(() => {
      const href = (tab: Element) => tab.getAttribute('href');

      return {
        shown: [...document.querySelectorAll('.component-section')]
          .filter((section) => getComputedStyle(section).display !== 'none')
          .map(({ id }) => id),
        current: [...document.querySelectorAll('.section-bar mx-link-tab')]
          .filter((tab) => tab.getAttribute('aria-current') === 'true')
          .map(href),
        marked: document.querySelectorAll(
          '.section-bar mx-link-tab[aria-current]',
        ).length,
        bar: Math.round(
          document.querySelector('.section-bar')!.getBoundingClientRect().top,
        ),
        hash: location.hash,
      };
    });
  }

  /** What `readView` reads with `id`'s section shown, at `hash`. */
  const view = (id: string, hash: string, bar: number) => ({
    shown: [id],
    current: [`#${id}`],
    marked: 1,
    bar,
    hash,
  });

  /**
   * Scrolls the page so that the tabs' top is about `BAR` px down the window,
   * and returns their place as `readView` reads it. WebKit scrolls by whole
   * pixels from a fractional place.
   */
  const scrollToBar = (page: Page) =>
    page.evaluate((top) => {
      const bar = document.querySelector('.section-bar')!;

      scrollBy(0, bar.getBoundingClientRect().top - top);

      return Math.round(bar.getBoundingClientRect().top);
    }, BAR);

  const tab = (page: Page, id: string) =>
    page.locator(`.section-bar mx-link-tab[href="#${id}"]`);

  /** A press on each tab, Tokens before the shorter Accessibility. */
  const PRESSES = ['tokens', 'accessibility', 'variants', 'playground'];

  /**
   * `/material-x/components/buttons/` with its module scripts held, which never
   * arrive, refused, or served.
   */
  async function openWithScripts(
    script: 'held' | 'refused' | 'served',
    {
      hash = '',
      height = HEIGHT,
      site = server,
      media = 'screen',
      addition,
    }: Readonly<{
      hash?: string;
      height?: number;
      site?: SiteServer;
      media?: 'screen' | 'print';
      /** Runs before the page's own scripts, as an extension's script does. */
      addition?: () => void;
    }> = {},
  ): Promise<Page> {
    const page = await openPage(browser, {
      viewport: { width: 1280, height },
    });
    const context = page.context();

    await page.emulateMedia({ media });

    await context.route(
      ({ origin }) => origin !== new URL(site.url).origin,
      (route) => route.abort(),
    );

    if (script !== 'served') {
      await context.route(/\/_astro\/.*\.js$/u, async (route) => {
        if (script === 'refused') {
          await route.abort();
        }
      });
    }

    if (addition) {
      await context.addInitScript(addition);
    }

    // Each frame's displayed sections, from the page's first frame, and its
    // tabs: those with `aria-current`, and those drawn as selected, whose
    // indicator is drawn. A frame of the tabs counts the sections that it
    // draws, so not those of a page that waits for its fonts
    // (`repo:RD-183`), whose parts have `opacity: 0`.
    await context.addInitScript(() => {
      const frames: string[][] = [];
      const tabFrames: TabFrame[] = [];
      const record = () => {
        const shown = [...document.querySelectorAll('.component-section')]
          .filter((section) => getComputedStyle(section).display !== 'none')
          .map(({ id }) => id);
        const tabs = [...document.querySelectorAll('.section-bar mx-link-tab')];
        const href = (tab: Element) => tab.getAttribute('href')!;
        const bar = document.querySelector('.section-bar');
        const isVisible = (element: Element | null | undefined) =>
          element?.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }) ?? false;
        const script = document.querySelector('.section-bar + style + script');
        let stage: TabFrame['stage'] = 'before';

        // The script sets the history entry's state from `null` in the run
        // that ends the hold on the tabs, so no frame comes between the two.
        // The first section doesn't tell that the script has run: a page that
        // stops after the script's end tag draws the tabs without it.
        if (history.state !== null) {
          stage = 'after';
        } else if (script) {
          stage = 'inside';
        }

        frames.push(shown);
        tabFrames.push({
          loading: document.readyState === 'loading',
          stage,
          scriptLength: script?.textContent.length ?? 0,
          // A tab's host is `display: contents`, and its link is its box.
          bar:
            isVisible(bar) &&
            tabs.some((tab) => isVisible(tab.shadowRoot?.querySelector('a'))),
          shown: shown.filter((id) =>
            document.getElementById(id)!.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }),
          ),
          current: tabs
            .filter((tab) => tab.hasAttribute('aria-current'))
            .map(href),
          drawn: tabs
            .filter((tab) =>
              tab.shadowRoot?.querySelector('.indicator')?.checkVisibility({
                opacityProperty: true,
                visibilityProperty: true,
              }),
            )
            .map(href),
        });
        requestAnimationFrame(record);
      };

      Object.defineProperty(window, '__frames', { value: frames });
      Object.defineProperty(window, '__tabFrames', { value: tabFrames });
      requestAnimationFrame(record);
    });
    // A held module script holds `DOMContentLoaded` too.
    await page.goto(`${site.url}${BUTTONS_PATH}/${hash}`, {
      waitUntil: 'commit',
    });
    await page.waitForSelector('#accessibility', { state: 'attached' });

    if (script === 'served') {
      await page.waitForFunction(() => customElements.get('mx-link-tabs'));
    }

    return page;
  }

  it('should show the section of each pressed tab in place of the other one, with its address, from a scrolled page', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      await expect(readView(page)).resolves.toMatchObject({
        shown: ['playground'],
        current: ['#playground'],
        marked: 1,
        hash: '',
      });
      const bar = await scrollToBar(page);

      for (const id of PRESSES) {
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await tab(page, id).click();
        // oxlint-disable-next-line no-await-in-loop -- read after the press
        expect(await readView(page), `pressed ${id}`).toEqual(
          view(id, `#${id}`, bar),
        );
      }
    } finally {
      await page.context().close();
    }
  });

  // Only Chromium scrolls to the section on Back and Forward unless the page
  // sets `scrollRestoration` to `manual`. Firefox and WebKit leave the page
  // where it is either way, so this row reads that setting in Chromium alone.
  it('should show the section of the address that Back and Forward return to, with the tabs in place', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      const bar = await scrollToBar(page);

      for (const id of PRESSES) {
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await tab(page, id).click();
      }

      const steps = [
        ['back', view('variants', '#variants', bar)],
        ['back', view('accessibility', '#accessibility', bar)],
        ['back', view('tokens', '#tokens', bar)],
        ['back', view('playground', '', bar)],
        ['forward', view('tokens', '#tokens', bar)],
        ['forward', view('accessibility', '#accessibility', bar)],
      ] as const;

      for (const [step, expected] of steps) {
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        await (step === 'back' ? page.goBack() : page.goForward());
        // oxlint-disable-next-line no-await-in-loop -- read after the step
        expect(await readView(page), step).toEqual(expected);
      }
    } finally {
      await page.context().close();
    }
  });

  it("should show the whole tab of the address's section in a bar too narrow for its tabs (#1174)", async () => {
    const page = await openPage(browser, {
      viewport: { width: 320, height: 800 },
    });

    try {
      await page.goto(
        `${server.url}material-x/components/buttons/#accessibility`,
      );
      await page.waitForFunction(() => customElements.get('mx-link-tabs'));
      await waitForFonts(page);

      await expect(
        page.locator('.section-bar').evaluate(async (host) => {
          await new Promise((resolve) => {
            requestAnimationFrame(() => {
              requestAnimationFrame(resolve);
            });
          });

          const bar = host.shadowRoot!.querySelector('.bar')!;
          const selected = host.querySelector('mx-link-tab[selected]')!;
          const view = bar.getBoundingClientRect();
          const box = selected
            .shadowRoot!.querySelector('.host')!
            .getBoundingClientRect();

          return {
            href: selected.getAttribute('href'),
            scrolls: bar.scrollWidth > bar.clientWidth,
            // An engine can end a scroll at a whole pixel.
            cut: [view.left - box.left, box.right - view.right].map((side) =>
              Math.floor(Math.max(0, side)),
            ),
          };
        }),
      ).resolves.toEqual({
        href: '#accessibility',
        scrolls: true,
        cut: [0, 0],
      });
    } finally {
      await page.context().close();
    }
  });

  it('should show the section of a tab opened in a new browser tab', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      const [opened] = await Promise.all([
        page.context().waitForEvent('page'),
        tab(page, 'tokens').click({ modifiers: ['ControlOrMeta'] }),
      ]);

      await opened.waitForLoadState('load');
      await expect(readView(page)).resolves.toMatchObject({
        shown: ['playground'],
        hash: '',
      });
      await expect(readView(opened)).resolves.toMatchObject({
        shown: ['tokens'],
        current: ['#tokens'],
        hash: '#tokens',
      });
    } finally {
      await page.context().close();
    }
  });

  it("should keep the playground's subject, controls and code after a change, another tab and Back", async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });
    const readPlayground = () =>
      page.evaluate(() => ({
        subject: document.querySelector('.playground-instance > mx-button')!
          .outerHTML,
        code: document.querySelector('.code-block')!.textContent,
        checked: [
          ...document.querySelectorAll<HTMLElement & { checked: boolean }>(
            '.control mx-switch-button, .control mx-switch',
          ),
        ].map(({ checked }) => checked),
      }));

    try {
      await page
        .locator('.control [data-attribute="color"] mx-switch-button')
        .filter({ hasText: 'Tonal' })
        .click();
      await page
        .locator('.control mx-switch[data-attribute="disabled"]')
        .click();
      const changed = await readPlayground();

      expect(changed.code).toContain('color="tonal" disabled');

      await tab(page, 'tokens').click();
      await page.goBack();

      await expect(readView(page)).resolves.toMatchObject({
        shown: ['playground'],
      });
      await expect(readPlayground()).resolves.toEqual(changed);
    } finally {
      await page.context().close();
    }
  });

  for (const script of ['held', 'refused', 'served'] as const) {
    for (const [hash, id, target] of [
      ['#tokens', 'tokens', '#tokens'],
      ['#accessibility-title', 'accessibility', '#accessibility-title'],
    ] as const) {
      it(`should draw only the section of ${hash} on a load, with the tabs and its start in the window, with the script ${script}`, async () => {
        // The tabs begin below this window's end. With the script held,
        // Chromium and WebKit don't scroll to the element that the address
        // names, and the page's scroll at the end of parsing does. Firefox
        // scrolls to it itself, so the held rows read that scroll in Chromium
        // and WebKit alone.
        const page = await openWithScripts(script, { hash, height: LOW });

        try {
          // The page settles while the script is held.
          await page.waitForTimeout(1000);

          const read = await readView(page);
          const frames = await page.evaluate(
            () => (window as unknown as { __frames: string[][] }).__frames,
          );
          const [bar, start] = await page.evaluate(
            (selector) =>
              [
                document.querySelector('.section-bar')!,
                document.querySelector(selector)!,
              ].map((element) => {
                const { top, bottom } = element.getBoundingClientRect();
                return [top, bottom] as const;
              }),
            target,
          );

          expect(read).toMatchObject({
            shown: [id],
            current: [`#${id}`],
            marked: 1,
            hash,
          });
          expect(
            frames.filter((shown) => shown.length > 0 && shown.join() !== id),
          ).toEqual([]);
          expect(bar![0]).toBeGreaterThanOrEqual(TOP_BAR - 1);
          expect(start![0]).toBeGreaterThanOrEqual(bar![1]);
          expect(start![0]).toBeLessThan(LOW);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  for (const [hash, id] of [
    ['#tokens', 'tokens'],
    ['#accessibility-title', 'accessibility'],
  ] as const) {
    it(`should draw no other section while the page of ${hash} arrives in parts, with the script held`, async () => {
      // A pause before each section, so that the engine draws the page
      // before the section that the address names has arrived. The page has no
      // `<link rel="expect">`, with which an engine that supports it draws none
      // of these frames: the row reads them as an engine without the link draws
      // them, and as WebKit draws them once a stall passes its limit on the
      // block.
      const parts = await serveSite(DIST, undefined, {
        isWithoutExpect: true,
        splitPage: (html) =>
          [...html.matchAll(/<section /gu)].map(({ index }) => index),
        pause: 200,
      });
      const page = await openWithScripts('held', { hash, site: parts });

      try {
        await page.waitForTimeout(500);

        const frames = await page.evaluate(
          () => (window as unknown as { __frames: string[][] }).__frames,
        );

        await expect(readView(page)).resolves.toMatchObject({
          shown: [id],
          hash,
        });
        expect(
          frames.filter((shown) => shown.length > 0 && shown.join() !== id),
        ).toEqual([]);
      } finally {
        await Promise.all([page.context().close(), parts.close()]);
      }
    });
  }

  it('should show the section that holds the element of an address changed on the page, with the tabs and the element in the window', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      // From the page's end, where the tabs are above the window. Firefox and
      // WebKit scroll to the element while its section is still hidden, which
      // scrolls nowhere, and the page's scroll after the change does. Chromium
      // shows the section at `popstate`, before its own scroll, so this row
      // reads the page's scroll in Firefox and WebKit alone.
      await page.evaluate(() => {
        scrollTo(0, document.documentElement.scrollHeight);
        location.hash = '#accessibility-title';
      });
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('#accessibility')!)
            .display !== 'none',
      );

      const [bar, heading] = await page.evaluate(() =>
        ['.section-bar', '#accessibility-title'].map((selector) => {
          const { top, bottom } = document
            .querySelector(selector)!
            .getBoundingClientRect();
          return [top, bottom] as const;
        }),
      );

      await expect(readView(page)).resolves.toMatchObject({
        shown: ['accessibility'],
        current: ['#accessibility'],
        hash: '#accessibility-title',
      });
      expect(bar![0]).toBeGreaterThanOrEqual(TOP_BAR - 1);
      expect(heading![0]).toBeGreaterThanOrEqual(bar![1]);
      expect(heading![0]).toBeLessThan(HEIGHT);
    } finally {
      await page.context().close();
    }
  });

  for (const script of ['held', 'refused'] as const) {
    it(`should show the section of a pressed tab with the script ${script}`, async () => {
      const page = await openWithScripts(script);

      try {
        await page.waitForTimeout(500);
        const bar = await scrollToBar(page);
        // Until it upgrades, the tab's host draws no box, and WebKit draws no
        // frame while a module script is held, so Playwright never finds the
        // link stable.
        await tab(page, 'tokens').locator('a').click({ force: true });

        await expect(readView(page)).resolves.toEqual(
          view('tokens', '#tokens', bar),
        );
      } finally {
        await page.context().close();
      }
    });
  }

  /**
   * The frames of `page` that draw a tab as selected other than the tab of
   * the section shown, or of `hash` while no section is shown, or whose tab
   * with `aria-current` isn't the one drawn (`repo:RD-200` property 1).
   */
  async function readWrongTabs(page: Page, hash: string) {
    const frames = await page.evaluate(
      () => (window as unknown as { __tabFrames: TabFrame[] }).__tabFrames,
    );

    return frames.filter(({ shown, current, drawn }) => {
      if (shown.length === 0) {
        return drawn.length > 0 && drawn.join() !== hash;
      }

      return (
        shown.length !== 1 ||
        drawn.join() !== `#${shown[0]}` ||
        current.join() !== drawn.join()
      );
    });
  }

  /**
   * A server that sends Buttons in parts, with a pause after the tabs, one
   * after the section bar's script, and one inside the section of `id`, after
   * the element that `id` names. The page has no `<link rel="expect">`, with
   * which an engine that supports it draws no frame at these pauses: the rows
   * read those frames as an engine without the link draws them, and as WebKit
   * draws them once a stall passes its limit on the block.
   */
  const serveInParts = (id: string) =>
    serveSite(DIST, undefined, {
      isWithoutExpect: true,
      splitPage: (html) => {
        const tabsEnd = html.indexOf('</mx-link-tabs>') + 15;
        const scriptEnd = html.indexOf('</script>', tabsEnd) + 9;
        const named = html.indexOf(`id="${id}"`);
        const inside = html.indexOf('>', html.indexOf('</', named)) + 1;

        return [tabsEnd, scriptEnd, inside];
      },
      pause: 200,
    });

  // The page's tabs draw the selection that `selected` and `aria-current`
  // give only once they upgrade. Before it, the snapshot draws them from its
  // marker, which the section bar's script moves with them. An engine draws
  // frames while the page parses as it chooses, so a whole load may have no
  // frame that is drawn too early. The loads in parts give each engine frames
  // in between: they pause after the tabs, after the section bar's script and
  // after the element that names the section.
  //
  // A script that shows the section as its element arrives, and selects its
  // tab only in the observer's callback, fails these rows in WebKit alone. The
  // readings suggest the reason: WebKit can draw a frame after the parser adds
  // the element and before that callback, and Chromium and Firefox don't.
  for (const script of ['held', 'refused', 'served'] as const) {
    for (const [hash, tabHash, id] of [
      ['', '#playground', 'playground-title'],
      ['#playground-title', '#playground', 'playground-title'],
      ['#tokens', '#tokens', 'tokens'],
      ['#accessibility-title', '#accessibility', 'accessibility-title'],
    ] as const) {
      for (const inParts of [false, true]) {
        it(`should draw as selected only the tab of the section shown in each frame of a load of ${hash || 'the bare address'}${inParts ? ' that arrives in parts' : ''}, with the script ${script}`, async () => {
          const site = inParts ? await serveInParts(id) : undefined;
          const page = await openWithScripts(script, { hash, site });

          try {
            await page.waitForTimeout(800);

            await expect(readView(page)).resolves.toMatchObject({
              current: [tabHash],
            });
            await expect(readWrongTabs(page, tabHash)).resolves.toEqual([]);

            // The section is shown once its element has arrived, before the
            // rest of the page.
            if (inParts) {
              await expect(
                page.evaluate(
                  (shown) =>
                    (
                      window as unknown as { __tabFrames: TabFrame[] }
                    ).__tabFrames.some(
                      (frame) => frame.loading && frame.shown.join() === shown,
                    ),
                  tabHash.slice(1),
                ),
              ).resolves.toBe(true);
            }
          } finally {
            await page.context().close();

            await site?.close();
          }
        });
      }
    }

    it(`should draw as selected only the tab of the section shown in each frame of a press on Tokens, with the script ${script}`, async () => {
      const page = await openWithScripts(script);

      try {
        await page.waitForTimeout(500);
        await scrollToBar(page);
        await tab(page, 'tokens').locator('a').click({ force: true });
        await page.waitForTimeout(500);

        await expect(readView(page)).resolves.toMatchObject({
          shown: ['tokens'],
        });
        await expect(readWrongTabs(page, '#playground')).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }

  /**
   * The attributes of each tab, as the page has them and as the build wrote
   * them, in no order.
   */
  async function readTabTags(page: Page) {
    const html = await readFile(`${DIST}/${BUTTONS_PATH}/index.html`, 'utf8');

    return await page.evaluate((built) => {
      const read = (root: Document) =>
        [...root.querySelectorAll('.section-bar mx-link-tab')].map((tab) =>
          Object.fromEntries(
            [...tab.attributes].map(({ name, value }) => [name, value]),
          ),
        );

      return {
        live: read(document),
        built: read(new DOMParser().parseFromString(built, 'text/html')),
      };
    }, html);
  }

  it('should leave the tabs as the build wrote them at an address without a fragment, with the script held (`repo:RD-201` property 1)', async () => {
    const page = await openWithScripts('held');

    try {
      await page.waitForTimeout(500);

      const { live, built } = await readTabTags(page);

      expect(live).toEqual(built);
    } finally {
      await page.context().close();
    }
  });

  // While the page parses, the script can't tell this id from one still to
  // come, so it may select no tab until the page is parsed (`repo:RD-201`).
  for (const script of ['held', 'served'] as const) {
    for (const inParts of [false, true]) {
      it(`should end a load of an id in no section${inParts ? ' that arrives in parts' : ''} with the tabs as the build wrote them and the playground shown, with the script ${script}`, async () => {
        const site = inParts
          ? await serveInParts('accessibility-title')
          : undefined;
        const page = await openWithScripts(script, {
          hash: '#no-such-id',
          site,
        });

        try {
          await page.waitForTimeout(800);

          await expect(readView(page)).resolves.toMatchObject({
            shown: ['playground'],
            current: ['#playground'],
          });
          await expect(readWrongTabs(page, '#playground')).resolves.toEqual([]);

          const { live, built } = await readTabTags(page);

          expect(live).toEqual(built);
        } finally {
          await page.context().close();

          await site?.close();
        }
      });
    }
  }

  /**
   * A server that sends Buttons in parts, with a pause inside the text of the
   * section bar's script that outlasts the page's wait for its fonts
   * (`repo:RD-183`), whose end is a script's write. The page has no
   * `<link rel="expect">`, for the reason that `serveInParts` gives.
   */
  const serveInScript = () =>
    serveSite(DIST, undefined, {
      isWithoutExpect: true,
      splitPage: (html) => {
        const start = html.indexOf('<script', html.indexOf('</mx-link-tabs>'));
        const end = html.indexOf('</script>', start);

        return [Math.round((start + end) / 2)];
      },
      pause: 1000,
    });

  /** The frames that `openWithScripts` recorded on `page`. */
  const readTabFrames = (page: Page) =>
    page.evaluate(
      () => (window as unknown as { __tabFrames: TabFrame[] }).__tabFrames,
    );

  /**
   * The frames that `openWithScripts` recorded on `page` while the parser was
   * inside the text of the section bar's script. Firefox can also draw a frame
   * between the end of the text and the script's run, on a page that doesn't
   * stall, so a frame with the whole text isn't one of them.
   */
  const readStalledFrames = (page: Page) =>
    page.evaluate(() => {
      const { length } = document.querySelector(
        '.section-bar + style + script',
      )!.textContent;

      return (
        window as unknown as { __tabFrames: TabFrame[] }
      ).__tabFrames.filter(
        ({ stage, scriptLength }) =>
          stage === 'inside' && scriptLength < length,
      );
    });

  // The parser adds the section bar's script at its start tag and runs it at
  // its end tag, so the tabs as built would mark Playground over no section
  // while the HTML stalls between the two (`repo:RD-202` property 1).
  for (const script of ['held', 'refused', 'served'] as const) {
    for (const [hash, tabHash] of [
      ['', '#playground'],
      ['#tokens', '#tokens'],
    ] as const) {
      it(`should draw no tab while the page of ${hash || 'the bare address'} stalls inside the section bar's script, and then as selected only the tab of the section shown, with the script ${script}`, async () => {
        const site = await serveInScript();
        const page = await openWithScripts(script, { hash, site });

        try {
          await page.waitForTimeout(800);
          const frames = await readTabFrames(page);

          expect(await readStalledFrames(page)).not.toEqual([]);
          expect(
            frames.filter(({ stage, bar }) => stage !== 'after' && bar),
          ).toEqual([]);
          await expect(readWrongTabs(page, tabHash)).resolves.toEqual([]);
          await expect(readView(page)).resolves.toMatchObject({
            current: [tabHash],
          });
        } finally {
          await page.context().close();

          await site.close();
        }
      });
    }
  }

  it('should draw the tabs with scripts disabled (`repo:RD-202` property 1)', async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/`,
      javaScriptEnabled: false,
    });

    try {
      await expect(
        page.evaluate(() =>
          [
            document.querySelector('.section-bar')!,
            // A tab's host is `display: contents`, and its link is its box.
            ...[...document.querySelectorAll('.section-bar mx-link-tab')].map(
              (tab) => tab.shadowRoot!.querySelector('a')!,
            ),
          ].every((element) =>
            element.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }),
          ),
        ),
      ).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it("should draw the tabs in print while the page stalls inside the section bar's script (`repo:RD-202` property 1)", async () => {
    const site = await serveInScript();
    const page = await openWithScripts('held', { site, media: 'print' });

    try {
      const frames = await readStalledFrames(page);

      expect(frames.some(({ bar }) => bar)).toBe(true);
    } finally {
      await page.context().close();

      await site.close();
    }
  });

  it("should leave every node and attribute of the page's light DOM as the build wrote it at an address without a fragment, once the section bar's script has run, with the script held (`repo:RD-202` property 2)", async () => {
    const page = await openWithScripts('held');

    try {
      // The end of the wait for the fonts removes its attribute.
      await page.waitForFunction(
        () => !document.documentElement.hasAttribute('data-fonts'),
      );
      const built = await readFile(
        `${DIST}/${BUTTONS_PATH}/index.html`,
        'utf8',
      );
      // The light DOM that the build wrote, without the declarative roots,
      // which the running page holds as shadow roots.
      const written = await page.evaluate(
        (html) => Document.parseHTMLUnsafe(html).documentElement.outerHTML,
        built,
      );

      await expect(page.evaluate(findChanges, written)).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  /**
   * The tabs in the last frame that `openWithScripts` recorded on `page`,
   * after at least one more frame.
   */
  const readDrawnTabs = async (page: Page) => {
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          // The recorder's callback may run after this one in the next frame,
          // and has run by the frame after it.
          requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
          });
        }),
    );

    return (await readTabFrames(page)).at(-1);
  };

  /** What `readDrawnTabs` reads with `id`'s section shown. */
  const drawnTabs = (id: string) => ({
    bar: true,
    shown: [id],
    current: [`#${id}`],
    drawn: [`#${id}`],
  });

  // The section bar's script runs again on each of these steps, and a run that
  // held the tabs again would leave the section shown without its tabs.
  it('should draw the tabs, and as selected only the tab of the section shown, after each step of Back and Forward (`repo:RD-202` property 2)', async () => {
    const page = await openWithScripts('served');

    try {
      await waitForFonts(page);

      for (const id of PRESSES) {
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await tab(page, id).click();
      }

      for (const [step, id] of [
        ['back', 'variants'],
        ['back', 'accessibility'],
        ['back', 'tokens'],
        ['back', 'playground'],
        ['forward', 'tokens'],
        ['forward', 'accessibility'],
      ] as const) {
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        await (step === 'back' ? page.goBack() : page.goForward());
        // oxlint-disable-next-line no-await-in-loop -- read after the step
        expect(await readDrawnTabs(page), `${step} to ${id}`).toMatchObject(
          drawnTabs(id),
        );
      }
    } finally {
      await page.context().close();
    }
  });

  it('should draw the tabs, and as selected only the tab of the section shown, after the address changes on the page to that of an element in a section (`repo:RD-202` property 2)', async () => {
    const page = await openWithScripts('served');

    try {
      await waitForFonts(page);
      await page.evaluate(() => {
        location.hash = '#accessibility-title';
      });
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector('#accessibility')!)
            .display !== 'none',
      );

      await expect(readDrawnTabs(page)).resolves.toMatchObject(
        drawnTabs('accessibility'),
      );
    } finally {
      await page.context().close();
    }
  });

  /**
   * Adds an empty style before and after each style of the page as the parser
   * adds it, as Dark Reader adds one after it, and records the page's errors.
   */
  const addStyles = () => {
    const errors: string[] = [];
    const added = new Set<Node>();

    Object.defineProperty(window, '__errors', { value: errors });
    addEventListener('error', ({ message }) => {
      errors.push(message);
    });
    new MutationObserver((records) => {
      for (const node of records.flatMap(({ addedNodes }) => [...addedNodes])) {
        if (node instanceof HTMLStyleElement && !added.has(node)) {
          const before = document.createElement('style');
          const after = document.createElement('style');

          added.add(before).add(after);
          node.before(before);
          node.after(after);
        }
      }
    }).observe(document, { childList: true, subtree: true });
  };

  for (const [hash, id] of [
    ['', 'playground'],
    ['#tokens', 'tokens'],
    ['#accessibility-title', 'accessibility'],
  ] as const) {
    it(`should draw the tabs, and only the section of ${hash || 'the bare address'} with its tab selected, on a load, after a press on a tab and after Back, when an extension adds styles beside the page's own (#1263)`, async () => {
      const page = await openWithScripts('served', {
        hash,
        addition: addStyles,
      });

      try {
        await waitForFonts(page);
        const loaded = await readDrawnTabs(page);
        await tab(page, 'variants').click();
        const pressed = await readDrawnTabs(page);
        await page.goBack();
        const returned = await readDrawnTabs(page);

        expect({ loaded, pressed, returned }).toMatchObject({
          loaded: drawnTabs(id),
          pressed: drawnTabs('variants'),
          returned: drawnTabs(id),
        });
        await expect(
          page.evaluate(
            () => (window as unknown as { __errors: string[] }).__errors,
          ),
        ).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }

  it('should show every section in order with scripts disabled, and a tab should lead to its section', async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/`,
      javaScriptEnabled: false,
    });

    try {
      await expect(readView(page)).resolves.toMatchObject({
        shown: ids(BUTTONS),
      });
      await expect(
        page.evaluate(() =>
          [...document.querySelectorAll('.section-bar mx-link-tab')].map(
            (link) => link.shadowRoot?.querySelector('a')?.getAttribute('href'),
          ),
        ),
      ).resolves.toEqual(ids(BUTTONS).map((id) => `#${id}`));

      await tab(page, 'tokens').click();
      await expect(
        page.evaluate(() => [
          location.hash,
          Math.round(
            document.querySelector('#tokens')!.getBoundingClientRect().top,
          ),
        ]),
      ).resolves.toEqual(['#tokens', TOP_BAR + 80]);
    } finally {
      await page.context().close();
    }
  });

  it('should show every section in order in print', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      await tab(page, 'tokens').click();
      await page.emulateMedia({ media: 'print' });

      await expect(readView(page)).resolves.toMatchObject({
        shown: ids(BUTTONS),
      });
    } finally {
      await page.context().close();
    }
  });

  /**
   * The box of each element in the instances of the Variants section, their
   * roots' included, from the section's start.
   */
  function readVariants(page: Page) {
    return page.evaluate(async () => {
      await document.fonts.ready;
      const section = document.querySelector('#variants')!;
      const origin = section.getBoundingClientRect();
      const boxes: string[] = [];
      const walk = (root: ParentNode) => {
        for (const element of root.querySelectorAll('*')) {
          const { x, y, width, height } = element.getBoundingClientRect();

          // A host or a slot without a box of its own is at the window's
          // origin.
          if (width === 0 && height === 0) {
            continue;
          }

          boxes.push(
            `${element.localName} ${[x - origin.x, y - origin.y, width, height].map((value) => Math.round(value)).join()}`,
          );

          if (element.shadowRoot) {
            walk(element.shadowRoot);
          }
        }
      };

      for (const instance of section.querySelectorAll('.variant-instance')) {
        walk(instance);
      }

      return boxes;
    });
  }

  it('should draw the instances of Variants after a press as on a load of #variants', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      await tab(page, 'variants').click();
      // The instances' transitions end.
      await page.waitForTimeout(500);
      const pressed = await readVariants(page);

      await page.goto('about:blank');
      await load(page, `${BUTTONS_PATH}/#variants`);
      await page.waitForTimeout(500);

      expect(pressed.length).toBeGreaterThan(0);
      await expect(readVariants(page)).resolves.toEqual(pressed);
    } finally {
      await page.context().close();
    }
  });
});

/** Each control of the playground: its attribute and its choices' labels. */
function readControlsOf(document: Document5) {
  return byClass(document, 'control').map((control) => {
    const group = find(
      control,
      ({ tagName }) => tagName === 'mx-connected-button-group',
    );

    return group
      ? [
          attribute(group, 'data-attribute'),
          readChoices(group).map(([label]) => label),
        ]
      : [
          attribute(
            find(control, ({ tagName }) => tagName === 'mx-switch')!,
            'data-attribute',
          ),
          null,
        ];
  });
}

/** Each choice of a control's group: its label and its value. */
function readChoices(group: Element5) {
  return findAll(group, ({ tagName }) => tagName === 'mx-switch-button').map(
    (choice) => [text(choice), attribute(choice, 'value')] as const,
  );
}

describe('CC5: controls from the manifest', () => {
  const button = declarations.get('mx-button')!;
  const { entry } = entries.get('buttons')!;

  it("should draw a control for each attribute of mx-button that is a union or a boolean, less the entry's, each keyword once in the type's order", () => {
    expect(readControlsOf(buttons)).toEqual([
      ['color', ['Filled', 'Outlined', 'Elevated', 'Text', 'Tonal']],
      ['size', ['Xsmall', 'Small', 'Medium', 'Large', 'Xlarge']],
      ['shape', ['Round', 'Square']],
      ['disabled', null],
    ]);
  });

  it('should give the choices of filled, small and round no value', () => {
    const groups = new Map(
      findAll(
        buttons,
        ({ tagName }) => tagName === 'mx-connected-button-group',
      ).map((group) => [attribute(group, 'data-attribute'), group]),
    );

    expect(
      ['color', 'size', 'shape'].map((name) =>
        readChoices(groups.get(name)!).filter(([, value]) => value === ABSENT),
      ),
    ).toEqual([[['Filled', ABSENT]], [['Small', ABSENT]], [['Round', ABSENT]]]);
  });

  it('should give the control a value that a fixture manifest adds to color', () => {
    const fixture: Declaration = {
      ...button,
      attributes: button.attributes.map((declared) =>
        declared.name === 'color'
          ? { ...declared, type: `${declared.type}|"fixture"` }
          : declared,
      ),
    };
    const color = readControls(fixture, entry).find(
      ({ attribute: name }) => name === 'color',
    )!;

    expect(color.choices!.map(({ value }) => value)).toEqual([
      null,
      'outlined',
      'elevated',
      'text',
      'tonal',
      'fixture',
    ]);
  });

  it('should have a control for error only where error draws something, and a note about it on the other pages (#1086)', () => {
    const read = (name: string) => {
      const document = pages.get(`components/${name}`)!;

      return {
        name,
        hasControl: readControlsOf(document).some(
          ([controlled]) => controlled === 'error',
        ),
        notes: findAll(
          byClass(document, 'notes')[0]!,
          ({ tagName }) => tagName === 'p',
        )
          .map(text)
          .filter((note) => note.startsWith('error ')),
      };
    };

    expect(
      [
        'switch',
        'radio-button',
        'sliders',
        'checkbox',
        'text-fields',
        'menus',
      ].map(read),
    ).toEqual([
      ...[
        ['switch', 'switch'],
        ['radio-button', 'radio button'],
        ['sliders', 'slider'],
      ].map(([name, element]) => ({
        name,
        hasControl: false,
        notes: [
          `error marks the ${element} as invalid for assistive technology, and draws nothing.`,
        ],
      })),
      ...['checkbox', 'text-fields', 'menus'].map((name) => ({
        name,
        hasControl: true,
        notes: [],
      })),
    ]);
    expect(read('scroll-fields')).toEqual({
      name: 'scroll-fields',
      hasControl: true,
      notes: [
        'error marks the field as invalid for assistive technology, and draws the error colors only while the number is typed.',
      ],
    });
  });
});

describe('CC6: a control changes the subject', () => {
  /** The subject's attributes and the code's start tag. */
  function readSubject(page: Page) {
    return page.evaluate(() => {
      const subject = document.querySelector('.playground-instance mx-button')!;

      return {
        color: subject.getAttribute('color'),
        disabled: subject.hasAttribute('disabled'),
        code: document.querySelector('.playground-tag')!.textContent,
      };
    });
  }

  // Playwright's roles don't read ElementInternals, so the controls are found
  // by their attribute.
  const choice = (page: Page, attribute: string, label: string) =>
    page
      .locator(`.control [data-attribute="${attribute}"] mx-switch-button`)
      .filter({ hasText: label });

  it('should set color="tonal", remove it by Filled, and set disabled on the subject and in the code', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      await choice(page, 'color', 'Tonal').click();
      await expect(readSubject(page)).resolves.toEqual({
        color: 'tonal',
        disabled: false,
        code: '<mx-button size="medium" color="tonal">',
      });

      await choice(page, 'color', 'Filled').click();
      await expect(readSubject(page)).resolves.toEqual({
        color: null,
        disabled: false,
        code: '<mx-button size="medium">',
      });

      await page
        .locator('.control mx-switch[data-attribute="disabled"]')
        .click();
      await expect(readSubject(page)).resolves.toEqual({
        color: null,
        disabled: true,
        code: '<mx-button size="medium" disabled>',
      });
    } finally {
      await page.context().close();
    }
  });

  it('should copy the code as shown', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS_PATH}/` });

    try {
      await page.evaluate(() => {
        const copied: string[] = [];
        Object.defineProperty(window, '__copied', { value: copied });
        navigator.clipboard.writeText = (value: string) => {
          copied.push(value);
          return Promise.resolve();
        };
      });
      await choice(page, 'color', 'Tonal').click();
      await page.getByRole('button', { name: 'Copy the code' }).click();

      await expect(
        page.evaluate(
          () => (window as unknown as { __copied: string[] }).__copied,
        ),
      ).resolves.toEqual([
        '<mx-button size="medium" color="tonal">\n  <mx-icon slot="icon">send</mx-icon>\n  Send\n</mx-button>',
      ]);
    } finally {
      await page.context().close();
    }
  });

  it("should show the entry's markup as the code with scripts disabled", async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/`,
      javaScriptEnabled: false,
    });

    try {
      await expect(
        page.evaluate(() => document.querySelector('.code-block')!.textContent),
      ).resolves.toBe(entries.get('buttons')!.entry.playground.markup);
    } finally {
      await page.context().close();
    }
  });
});

describe('CC7: variants', () => {
  it("should draw a row for each controlled attribute with a choice, one labeled instance for each choice, the default's without the attribute", () => {
    const rows = byClass(buttons, 'variant').map((variant) => ({
      label: text(find(variant, ({ tagName }) => tagName === 'h3')!),
      instances: findAll(variant, ({ tagName }) => tagName === 'li').map(
        (item) => ({
          label: text(byClass(item, 'variant-label')[0]!),
          attribute: (() => {
            const subject = find(
              item,
              ({ tagName }) => tagName === 'mx-button',
            )!;
            // The snapshot's marker is the build's, not the entry's.
            return subject.attrs
              .filter(({ name }) => !name.startsWith('data-snapshot'))
              .map(({ name, value }) => `${name}=${value}`);
          })(),
        }),
      ),
    }));

    expect(
      rows.map(({ label, instances }) => [
        label,
        instances.map((i) => i.label),
      ]),
    ).toEqual([
      ['Color', ['Filled', 'Outlined', 'Elevated', 'Text', 'Tonal']],
      ['Size', ['Xsmall', 'Small', 'Medium', 'Large', 'Xlarge']],
      ['Shape', ['Round', 'Square']],
    ]);
    expect(
      rows.map(({ instances }) =>
        instances.map(({ attribute: attrs }) => attrs),
      ),
    ).toEqual([
      [
        ['size=medium'],
        ['size=medium', 'color=outlined'],
        ['size=medium', 'color=elevated'],
        ['size=medium', 'color=text'],
        ['size=medium', 'color=tonal'],
      ],
      [['size=xsmall'], [], ['size=medium'], ['size=large'], ['size=xlarge']],
      [['size=medium'], ['size=medium', 'shape=square']],
    ]);
  });

  it("should draw each variant instance's subject on every component page", async () => {
    const page = await openComponents(1280);

    try {
      for (const { address } of withPage) {
        // oxlint-disable-next-line no-await-in-loop -- one page at a time
        await load(page, `material-x/${address}/#variants`);
        // oxlint-disable-next-line no-await-in-loop -- read after the load
        const empty = await page.evaluate(() => {
          const { subject: tag } =
            document.querySelector<HTMLElement>('.playground')!.dataset;

          return [...document.querySelectorAll('.variant-instance')]
            .filter((instance) => {
              const subject = instance.querySelector(tag!)!;

              return ![
                subject,
                ...(subject.shadowRoot?.querySelectorAll('*') ?? []),
              ].some((element) => {
                const { width, height } = element.getBoundingClientRect();
                return width > 0 && height > 0;
              });
            })
            .map(({ outerHTML }) => outerHTML);
        });

        expect(empty, address).toEqual([]);
      }
    } finally {
      await page.context().close();
    }
  }, 180_000);

  it('should give no Variants to a subject that only a script opens, nor a tab for them', () => {
    for (const name of [
      'bottom-sheets',
      'date-pickers',
      'dialogs',
      'side-sheets',
      'snackbar',
    ]) {
      expect(ids(`components/${name}`), name).toEqual([
        'playground',
        'tokens',
        'accessibility',
      ]);
      expect(
        findAll(
          pages.get(`components/${name}`)!,
          ({ tagName }) => tagName === 'mx-link-tab',
        ).map(text),
        name,
      ).toEqual(['Playground', 'Tokens', 'Accessibility']);
    }
  });

  it('should give no Variants to the text field, whose inputmode changes nothing that it draws, nor a tab for them (#747)', () => {
    expect(ids('components/text-fields')).toEqual([
      'playground',
      'tokens',
      'accessibility',
    ]);
    expect(
      findAll(
        pages.get('components/text-fields')!,
        ({ tagName }) => tagName === 'mx-link-tab',
      ).map(text),
    ).toEqual(['Playground', 'Tokens', 'Accessibility']);
  });
});

describe('CC8: tokens', () => {
  it("should hold each set's tokens on every component page as tproc's store gives them: full name, value, and resolved value or color role", async () => {
    const [{ default: store }, { toCSSValue }] = await Promise.all([
      import('@ydinjs/tproc/store/index.js'),
      import('@ydinjs/tproc/processToken.js'),
    ]);

    type Value = ReturnType<typeof toCSSValue>;
    type Selected = ReturnType<typeof store.select>;
    type Tree = NonNullable<NonNullable<Selected>['entry']>['referenceTree'];

    const write = (value: Value): string => {
      if (value === null) {
        return 'no CSS value';
      }

      return typeof value === 'object'
        ? Object.entries(value)
            .map(([key, part]) => `${key}: ${write(part)}`)
            .join(', ')
        : String(value);
    };
    const css = (value: unknown) =>
      write(toCSSValue(value as Parameters<typeof toCSSValue>[0]));
    const namesOf = ({ tokenName, childNodes = [] }: Tree): string[] => [
      tokenName,
      ...childNodes.flatMap(namesOf),
    ];
    const none = 'no value in the rendered context';
    const resolvedOf = (type: string | undefined, selected: Selected) => {
      const entry = selected?.entry;
      const role =
        type === 'COLOR' && entry
          ? namesOf(entry.referenceTree).find((name) =>
              name.startsWith('md.sys.color.'),
            )
          : undefined;

      if (role) {
        return role;
      }

      if (entry?.resolvedCustomCompositeValue) {
        return Object.entries(entry.resolvedCustomCompositeValue.properties)
          .map(([key, { resolvedValue }]) => `${key}: ${css(resolvedValue)}`)
          .join(', ');
      }

      return entry?.resolvedValue ? css(entry.resolvedValue) : none;
    };

    for (const { address } of withPage) {
      const tables = byClass(pages.get(address)!, 'token-set').map((table) => ({
        set: text(
          find(
            find(table, ({ tagName }) => tagName === 'h3')!,
            ({ tagName }) => tagName === 'code',
          )!,
        ),
        rows: findAll(
          find(table, ({ tagName }) => tagName === 'tbody')!,
          ({ tagName }) => tagName === 'tr',
        ).map((row) => {
          const [sample] = byClass(row, 'color-sample');

          return [
            ...findAll(row, ({ tagName }) => tagName === 'td').map(text),
            sample ? attribute(sample, 'style') : null,
          ];
        }),
      }));

      expect(tables, address).toEqual(
        entries.get(nameOf(address))!.entry.tokenSets.map((set) => ({
          set,
          rows: store.getSet(set)!.tokens.map((token) => {
            const selected = store.select(token);
            const value = selected ? css(selected.value) : none;
            const resolved = resolvedOf(token.tokenValueType, selected);

            return [
              token.tokenName,
              store.isTokenDeprecated(token) ? `deprecated, ${value}` : value,
              resolved,
              resolved.startsWith('md.sys.color.')
                ? `--sample-color: var(--${resolved.replaceAll('.', '-')})`
                : null,
            ].map((cell) => cell?.replaceAll(/\s+/gu, ' ').trim() ?? null);
          }),
        })),
      );
    }
  });

  it("should show the regular FAB's token set on the FAB page, and not the small FAB's, which mx-fab doesn't draw (#881)", () => {
    const sets = byClass(
      pages.get('components/floating-action-button')!,
      'token-set',
    ).map((table) =>
      text(
        find(
          find(table, ({ tagName }) => tagName === 'h3')!,
          ({ tagName }) => tagName === 'code',
        )!,
      ),
    );

    expect(sets).toContain('md.comp.fab');
    expect(sets).not.toContain('md.comp.fab.small');
  });

  it("should draw a color's sample in its role's color, in the light and the dark scheme", async () => {
    async function readSamples(scheme: 'light' | 'dark') {
      const page = await openPage(browser, {
        viewport: { width: 1280, height: 900 },
        colorScheme: scheme,
      });

      try {
        await page.goto(`${server.url}${BUTTONS_PATH}/`);
        const samples = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.color-sample')].map(
            (sample) => {
              const role = sample.nextElementSibling!.textContent.trim();
              const probe = document.createElement('span');
              probe.style.color = `var(--${role.replaceAll('.', '-')})`;
              document.body.append(probe);
              const expected = getComputedStyle(probe).color;
              probe.remove();

              return [getComputedStyle(sample).backgroundColor, expected];
            },
          ),
        );

        return samples;
      } finally {
        await page.context().close();
      }
    }

    for (const samples of await Promise.all([
      readSamples('light'),
      readSamples('dark'),
    ])) {
      expect(samples.length).toBeGreaterThan(0);
      expect(samples.filter(([drawn, expected]) => drawn !== expected)).toEqual(
        [],
      );
    }
  });

  it("should copy each row's token's full name", async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/#tokens`,
    });

    try {
      await page.evaluate(() => {
        const copied: string[] = [];
        Object.defineProperty(window, '__copied', { value: copied });
        navigator.clipboard.writeText = (value: string) => {
          copied.push(value);
          return Promise.resolve();
        };
      });
      const names = await page.evaluate(() =>
        [...document.querySelectorAll('.token-table tbody tr')]
          .slice(0, 3)
          .map((row) => row.querySelector('code')!.textContent),
      );

      for (const name of names) {
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await page
          .getByRole('button', { name: `Copy ${name}`, exact: true })
          .click();
      }

      await expect(
        page.evaluate(
          () => (window as unknown as { __copied: string[] }).__copied,
        ),
      ).resolves.toEqual(names);
    } finally {
      await page.context().close();
    }
  });
});

describe("The set's part of a token's name (repo:RD-289 property 5)", () => {
  /** The code of each token's name in `table`, in order. */
  const nameCodesOf = (table: Element5) =>
    findAll(
      find(table, ({ tagName }) => tagName === 'tbody')!,
      ({ tagName }) => tagName === 'tr',
    ).map((row) => find(row, ({ tagName }) => tagName === 'code')!);
  const quietPartsOf = (node: DefaultTreeAdapterMap['parentNode']) =>
    byClass(node, 'token-set-part').map(textOf);

  it('should be apart in each name of the first column on every component page, as the set of the heading and a dot, and nowhere else', async () => {
    const { default: store } = await import('@ydinjs/tproc/store/index.js');
    const reading = withPage.map(({ address }) => {
      const page = pages.get(address)!;
      const tables = byClass(page, 'token-set').map((table) => ({
        set: text(
          find(
            find(table, ({ tagName }) => tagName === 'h3')!,
            ({ tagName }) => tagName === 'code',
          )!,
        ),
        names: nameCodesOf(table).map((code) => [
          textOf(code),
          quietPartsOf(code),
        ]),
      }));

      return { address, tables, count: quietPartsOf(page).length };
    });

    expect(reading.flatMap(({ tables }) => tables).length).toBeGreaterThan(30);
    expect(reading).toEqual(
      reading.map(({ address, tables }) => {
        const expected = tables.map(({ set }) => ({
          set,
          names: store
            .getSet(set)!
            .tokens.map(({ tokenName }) => [tokenName, [`${set}.`]]),
        }));

        return {
          address,
          tables: expected,
          count: expected.reduce((sum, { names }) => sum + names.length, 0),
        };
      }),
    );
  });

  /** The colors of the first name in the tables of `area` on a page. */
  async function readColors(
    path: string,
    area: string,
    colorScheme: 'light' | 'dark',
  ) {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
      colorScheme,
    });

    try {
      await page.goto(`${server.url}${path}`);

      return await page
        .locator(`${area} td:first-child .token-set-part`)
        .first()
        .evaluate((part) => ({
          quiet: getComputedStyle(part).color,
          rest: getComputedStyle(part.parentElement!).color,
        }));
    } finally {
      await page.context().close();
    }
  }

  for (const scheme of ['light', 'dark'] as const) {
    it(`should have the color that it has on a spec page, and not the color of the name's rest, in the ${scheme} scheme`, async () => {
      const [component, spec] = await Promise.all([
        readColors(`${BUTTONS_PATH}/#tokens`, '.token-table', scheme),
        readColors(`material-x/spec/${BUTTONS}/`, '.spec-article', scheme),
      ]);

      expect(component).toEqual(spec);
      expect(component.quiet).not.toBe(component.rest);
    });
  }

  it('should let a reader select a name whole', async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/#tokens`,
    });

    try {
      const { selected, token } = await page
        .locator('.token-table .token-set-part')
        .first()
        .evaluate((part) => {
          const code = part.closest('code')!;
          const selection = getSelection()!;
          selection.selectAllChildren(code);

          return {
            selected: selection.toString(),
            token: code.querySelector('button')!.dataset['token'],
          };
        });

      expect(selected).toBe(token);
    } finally {
      await page.context().close();
    }
  });
});

describe('CC9: previous and next', () => {
  it("should lead each page's previous and next to its neighbors through all the categories, and the ends to /material-x/components/", () => {
    const ordered = withPageByCategory.flatMap(([, members]) => members);
    // An element's root on the page can have the same classes, as the date
    // picker's buttons do.
    const read = ordered.map(({ address }) => {
      const [neighbors] = byClass(pages.get(address)!, 'neighbors');

      return ['previous', 'next'].map((name) =>
        attribute(byClass(neighbors!, name)[0]!, 'href'),
      );
    });
    const path = (index: number) =>
      ordered[index]
        ? `${BASE}material-x/components/${nameOf(ordered[index].address)}/`
        : `${BASE}material-x/components/`;

    expect(ordered).toHaveLength(withPage.length);
    expect(read).toEqual(ordered.map((_, at) => [path(at - 1), path(at + 1)]));
  });

  for (const width of [360, 599]) {
    it(`should draw the two links side by side and equally wide, each title inside its card's padding, on every component page at ${width}px (#1086)`, async () => {
      const page = await openComponents(width);

      try {
        for (const { address } of withPage) {
          // oxlint-disable-next-line no-await-in-loop -- one page at a time
          await load(page, `material-x/${address}/`);
          // oxlint-disable-next-line no-await-in-loop -- read after the load
          const links = await page.evaluate(() => {
            const cards = ['previous', 'next'].map((name) => {
              const link = document.querySelector(`.${name}`)!;
              const card = link.shadowRoot!.querySelector('a')!;
              const { paddingLeft, paddingRight } = getComputedStyle(card);
              const box = card.getBoundingClientRect();
              const title = document.createRange();
              title.selectNodeContents(link.querySelector('.neighbor-title')!);
              const text = title.getBoundingClientRect();

              return {
                box,
                isTitleInside:
                  text.left >=
                    box.left + Number.parseFloat(paddingLeft) - 0.5 &&
                  text.right <=
                    box.right - Number.parseFloat(paddingRight) + 0.5 &&
                  text.top >= box.top &&
                  text.bottom <= box.bottom,
              };
            });
            const [previous, next] = cards.map(({ box }) => box);

            return {
              isOneRow:
                previous!.top === next!.top && previous!.right < next!.left,
              isEquallyWide: Math.abs(previous!.width - next!.width) <= 0.5,
              areTitlesInside: cards.map(({ isTitleInside }) => isTitleInside),
            };
          });

          expect(links, address).toEqual({
            isOneRow: true,
            isEquallyWide: true,
            areTitlesInside: [true, true],
          });
        }
      } finally {
        await page.context().close();
      }
    }, 180_000);
  }
});

describe('CC10: the tree', () => {
  it('should list the components with a page under their categories, the current one current in an open category', () => {
    for (const [address, document] of pages) {
      const tree = byClass(document, 'component-tree')[0]!;
      const groups = byClass(tree, 'tree-group').map((group) => ({
        group: text(byClass(group, 'tree-group-title')[0]!),
        open: attribute(group, 'open') !== undefined,
        links: findAll(group, ({ tagName }) => tagName === 'a').map((link) => [
          attribute(link, 'href'),
          attribute(link, 'aria-current') ?? null,
        ]),
      }));

      expect(groups, address).toEqual(
        withPageByCategory.map(([group, members]) => ({
          group,
          open: members.some((member) => member.address === address),
          links: members.map((member) => [
            `${BASE}material-x/components/${nameOf(member.address)}/`,
            member.address === address ? 'page' : null,
          ]),
        })),
      );
    }
  });

  it("should hold each of the tree's links as an <a> with its href, with scripts disabled", async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS_PATH}/`,
      javaScriptEnabled: false,
    });

    try {
      const links = await page.evaluate(() =>
        [...document.querySelectorAll('.component-tree li > *')].map((link) => [
          link.localName,
          link.getAttribute('href'),
        ]),
      );

      expect(links).toHaveLength(withPage.length);
      expect(links.filter(([name, href]) => name !== 'a' || !href)).toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});

describe("#1163: a component page's category", () => {
  it("should be its stamp, and its breadcrumb, which leads to the category's heading on /material-x/components/", () => {
    const headings = new Map(
      byClass(index, 'components-group').map((section) => {
        const heading = find(section, ({ tagName }) => tagName === 'h2')!;

        return [
          `${BASE}material-x/components/#${attribute(heading, 'id')}`,
          text(heading).replace(/ \d+ of \d+ available$/u, ''),
        ];
      }),
    );

    for (const [category, members] of withPageByCategory) {
      for (const { address } of members) {
        const document = pages.get(address)!;
        const [, breadcrumb] = findAll(
          byClass(document, 'breadcrumbs')[0]!,
          ({ tagName }) => tagName === 'a',
        );

        expect(
          {
            stamp: text(byClass(document, 'stamp-group')[0]!),
            breadcrumb: text(breadcrumb!),
            heading: headings.get(attribute(breadcrumb!, 'href')!),
          },
          address,
        ).toEqual({
          stamp: category,
          breadcrumb: category,
          heading: category,
        });
      }
    }
  });
});

describe('#1163: the build refuses other sections in Storybook', async () => {
  const stories = await readStories([...declarations.values()], MATERIAL_X);
  /** The stories with `title` as the title of `file`. */
  const retitled = (file: string, title: string) =>
    new Map(
      [...stories].map(([dir, own]) => [
        dir,
        own.map((each) => (each.file === file ? { file, title } : each)),
      ]),
    );

  it("should pass the real stories, and find those of each component's first element", () => {
    expect(() => {
      checkSections(states, declarations, stories);
    }).not.toThrow();
    expect(
      states.filter(
        ({ elements: [first] }) =>
          first !== undefined &&
          !findStories(declarations.get(first)!, stories),
      ),
    ).toEqual([]);
  });

  it("should refuse the stories of an element that isn't its component's first, naming the component, the file and both sections", () => {
    expect(() => {
      checkSections(
        states,
        declarations,
        retitled('src/select/select.stories.tsx', 'Text input/Select'),
      );
    }).toThrow(
      'components/menus is in Selection, and packages/material-x/src/select/select.stories.tsx is in Text input: change the title of the stories, or the category in packages/site/src/components/categories.ts',
    );
  });

  it('should refuse a title without a section', () => {
    expect(() => {
      checkSections(
        states,
        declarations,
        retitled('src/tabs/tabs.stories.tsx', 'Tabs'),
      );
    }).toThrow(
      'components/tabs is in Navigation, and packages/material-x/src/tabs/tabs.stories.tsx is in Tabs:',
    );
  });

  // The build itself finds the files here, so the row fails when its search
  // leaves this one out.
  it('should fail the build for a story file that is named after no element', () => {
    expect(inject('categoriesFailOutput')).toContain(
      'components/cards is in Communication, and packages/material-x/src/card/interactive-card.stories.tsx is in Containment:',
    );
  });

  // The build's own search reads the fixture's files, so the row fails when it
  // leaves such a file out or gives it a title.
  it.each([
    ['without a title', 'untitled'],
    ['whose title is a variable', 'variable'],
  ])('should refuse a story file %s, naming the file', async (_, name) => {
    await expect(
      readStories(
        [{ path: `src/${name}/${name}.ts`, attributes: [] }],
        resolve(SITE, 'tests/fixture/stories'),
      ),
    ).rejects.toThrow(
      `material-x's src/${name}/${name}.stories.tsx has no title`,
    );
  });

  it('should refuse a component without a category', () => {
    const { 'components/carousel': _, ...categories } = COMPONENT_CATEGORIES;

    expect(() =>
      readStatuses(copy, roadmap, declared, COMPONENT_ELEMENTS, categories),
    ).toThrow(
      'components/carousel has no category: add it in packages/site/src/components/categories.ts',
    );
  });
});

describe('#956: a component page that the _Components_ page leaves out', () => {
  const ALL_BUTTONS = 'components/all-buttons';

  it('should be a component of the site when it has a category', () => {
    const tiles = readTiles(index);
    const at = tiles.findIndex(({ name }) => name === 'Scroll fields');
    const document = pages.get(SCROLL_FIELDS)!;

    expect(copy.components.map(({ address }) => address)).not.toContain(
      SCROLL_FIELDS,
    );
    expect(tiles.slice(at - 1, at + 2).map(({ name }) => name)).toEqual([
      'Radio button',
      'Scroll fields',
      'Sliders',
    ]);
    expect(tiles[at]).toMatchObject({
      status: 'Available',
      tag: 'mx-scroll-field',
      href: `${BASE}material-x/components/scroll-fields/`,
    });
    expect(
      ['previous', 'next'].map((name) =>
        attribute(byClass(document, name)[0]!, 'href'),
      ),
    ).toEqual([
      `${BASE}material-x/components/radio-button/`,
      `${BASE}material-x/components/sliders/`,
    ]);
    expect(readHeader(document).links['storybook-link']).toBe(
      `${BASE}storybook/?path=/docs/selection-scroll-field--docs`,
    );
  });

  it('should be none without a category, and All buttons is the only such page', () => {
    const addresses = new Set(states.map(({ address }) => address));

    expect(
      copy.pages
        .map(({ address }) => address)
        .filter(
          (address) =>
            address.startsWith('components/') && !addresses.has(address),
        ),
      'Give a new component a category in packages/site/src/components/categories.ts',
    ).toEqual([ALL_BUTTONS]);
    expect(readTiles(index).map(({ name }) => name)).not.toContain(
      'All buttons',
    );
  });

  it.each(['components/not-a-page', 'styles/typography'])(
    'should be refused when the copy has no component page %s',
    (address) => {
      expect(copy.pages.some((page) => page.address === address)).toBe(
        address === 'styles/typography',
      );
      expect(() =>
        readStatuses(copy, roadmap, declared, COMPONENT_ELEMENTS, {
          ...COMPONENT_CATEGORIES,
          [address]: 'Actions',
        }),
      ).toThrow(
        `${address} isn't a component whose page the spec copy holds: remove it from packages/site/src/components/categories.ts`,
      );
    },
  );
});

/** An address of the copy's _Components_ page whose page it leaves out. */
const LEFT_OUT = 'components/navigation-drawer';

// `readStatuses` and `checkContent` are what the build calls, so each row
// reads the build's refusal and not only the check's.
describe('RC2: the build refuses an address that is no component', () => {
  it('should refuse a mapping with an entry for it', () => {
    expect(() =>
      readStatuses(copy, roadmap, declared, {
        ...COMPONENT_ELEMENTS,
        [LEFT_OUT]: ['mx-navigation-rail'],
      }),
    ).toThrow(
      `${LEFT_OUT} isn't a component whose page the spec copy holds: remove it from packages/site/src/components/elements.ts`,
    );
  });

  it('should refuse categories with an entry for it', () => {
    expect(() =>
      readStatuses(copy, roadmap, declared, COMPONENT_ELEMENTS, {
        ...COMPONENT_CATEGORIES,
        [LEFT_OUT]: 'Navigation',
      }),
    ).toThrow(
      `${LEFT_OUT} isn't a component whose page the spec copy holds: remove it from packages/site/src/components/categories.ts`,
    );
  });
});

describe('RC4: the text on a component that Material 3 replaced', () => {
  it.each([
    ['components/navigation-rail', 'Navigation drawer'],
    ['components/button-groups', 'Segmented buttons'],
  ])(
    'should follow the summary on /%s/, name %s, and be indexed by Pagefind',
    (address, title) => {
      const body = byClass(pages.get(address)!, 'component-body')[0]!;
      const paragraph = byClass(body, 'component-replaces')[0]!;
      const siblings = body.childNodes.filter(
        (node): node is Element5 => 'tagName' in node,
      );
      const around: Element5[] = [];

      for (
        let node: DefaultTreeAdapterMap['parentNode'] | null = paragraph;
        node && 'tagName' in node;
        node = node.parentNode
      ) {
        around.push(node);
      }

      expect(siblings.indexOf(paragraph)).toBe(
        siblings.indexOf(byClass(body, 'component-summary')[0]!) + 1,
      );
      expect(text(paragraph).toLowerCase()).toContain(title.toLowerCase());
      expect(attribute(body, 'data-pagefind-body')).toBeDefined();
      expect(
        around.filter(
          (element) => attribute(element, 'data-pagefind-ignore') !== undefined,
        ),
      ).toEqual([]);
    },
  );
});

describe('CC11: the build refuses a mismatch', () => {
  const facts: ContentFacts = {
    pages: withPage,
    addresses: states.map(({ address }) => address),
    replaced: copy.replaced,
    attributes: new Map(
      [...declarations].map(([tag, { attributes }]) => [tag, attributes]),
    ),
    hasTokenSet: (name) => name.startsWith('md.comp.'),
    icons: COMPONENT_ICONS,
    dir: 'src/components/content',
    iconsFile: 'src/components/icons.ts',
  };
  const without = (name: string) =>
    new Map([...entries].filter(([each]) => each !== name));
  const changed = (entry: Partial<ContentFile['entry']>) =>
    new Map([
      ...entries,
      [
        'buttons',
        {
          ...entries.get('buttons')!,
          entry: { ...entries.get('buttons')!.entry, ...entry },
        },
      ],
    ]);

  it('should fail the build without the entries, naming the component and the file', () => {
    expect(inject('contentFailOutput')).toContain(
      'components/button-groups has a page and no content entry: write packages/site/tests/fixture/content-fail/button-groups.ts',
    );
  });

  it('should pass the real entries', () => {
    expect(() => {
      checkContent(entries, facts);
    }).not.toThrow();
  });

  it('should refuse a component with a page and no entry', () => {
    expect(() => {
      checkContent(without('buttons'), facts);
    }).toThrow(
      'components/buttons has a page and no content entry: write packages/site/src/components/content/buttons.ts',
    );
  });

  it('should refuse an entry of a component without a page', () => {
    expect(() => {
      checkContent(entries, {
        ...facts,
        pages: withPage.filter(({ address }) => address !== BUTTONS),
      });
    }).toThrow(
      'components/buttons has no page, and packages/site/src/components/content/buttons.ts is its content entry: remove it',
    );
  });

  it("should refuse a subject that isn't one of the component's elements", () => {
    expect(() => {
      checkContent(
        changed({
          playground: { subject: 'mx-fab', markup: '<mx-fab></mx-fab>' },
        }),
        facts,
      );
    }).toThrow(
      "components/buttons's playground has the subject mx-fab, which isn't one of its elements: change packages/site/src/components/content/buttons.ts",
    );
  });

  it("should refuse an attribute that the subject doesn't declare", () => {
    expect(() => {
      checkContent(changed({ omitted: ['fixture'] }), facts);
    }).toThrow(
      "components/buttons's content entry names the attribute fixture, which mx-button doesn't declare: change packages/site/src/components/content/buttons.ts",
    );
  });

  it("should refuse a default of color outside mx-button's type", () => {
    expect(() => {
      checkContent(
        changed({
          defaults: {
            ...entries.get('buttons')!.entry.defaults,
            color: 'fixture',
          },
        }),
        facts,
      );
    }).toThrow(
      "components/buttons's content entry names fixture as the default of color, which isn't a literal of mx-button's color: change packages/site/src/components/content/buttons.ts",
    );
  });

  it('should refuse a default and a label for the absence of color', () => {
    expect(() => {
      checkContent(changed({ absences: { color: 'Filled' } }), facts);
    }).toThrow(
      "components/buttons's content entry names a default and a label for the absence of color: change packages/site/src/components/content/buttons.ts",
    );
  });

  it("should refuse Filled as the label of color's absence with no default of color", () => {
    expect(() => {
      checkContent(
        changed({
          absences: { color: 'Filled' },
          defaults: { size: 'small', shape: 'round' },
        }),
        facts,
      );
    }).toThrow(
      "components/buttons's control of color has two choices labeled Filled: change packages/site/src/components/content/buttons.ts",
    );
  });

  it("should refuse a token set that tproc's store doesn't hold", () => {
    expect(() => {
      checkContent(changed({ tokenSets: ['fixture.set'] }), facts);
    }).toThrow(
      "components/buttons's content entry names the token set fixture.set, which tproc's store doesn't hold: change packages/site/src/components/content/buttons.ts",
    );
  });

  it("should refuse a playground whose subject lacks an attribute whose absence the entry doesn't offer (#848)", () => {
    const fab = entries.get('extended-fab')!;

    expect(() => {
      checkContent(
        new Map([
          ...entries,
          [
            'extended-fab',
            {
              ...fab,
              entry: {
                ...fab.entry,
                playground: {
                  subject: 'mx-fab',
                  markup: '<mx-fab>Compose</mx-fab>',
                },
              },
            },
          ],
        ]),
        facts,
      );
    }).toThrow(
      "components/extended-fab's playground gives mx-fab no extended, whose absence the entry doesn't offer: change packages/site/src/components/content/extended-fab.ts",
    );
  });

  it('should refuse an icon of an address that is no component (RC2)', () => {
    expect(() => {
      checkContent(entries, {
        ...facts,
        icons: { ...COMPONENT_ICONS, [LEFT_OUT]: 'menu_open' },
      });
    }).toThrow(
      `${LEFT_OUT} isn't a component whose page the spec copy holds: remove it from packages/site/src/components/icons.ts`,
    );
  });

  it.each([
    ['no text', undefined],
    ["a text without the drawer's title", 'Material 3 replaced it.'],
  ])(
    "should refuse the navigation rail's entry with %s (RC3)",
    (_, replaces) => {
      const rail = entries.get('navigation-rail')!;

      expect(() => {
        checkContent(
          new Map([
            ...entries,
            [
              'navigation-rail',
              { ...rail, entry: { ...rail.entry, replaces } },
            ],
          ]),
          facts,
        );
      }).toThrow(
        "components/navigation-rail replaces Navigation drawer, which its content entry's replaces doesn't name: change packages/site/src/components/content/navigation-rail.ts",
      );
    },
  );

  it('should refuse the text in the entry of a component that replaces none (RC3)', () => {
    expect(() => {
      checkContent(changed({ replaces: 'Segmented buttons.' }), facts);
    }).toThrow(
      "components/buttons's content entry has a replaces, and the spec copy leaves out no component for it: remove it from packages/site/src/components/content/buttons.ts",
    );
  });

  it('should refuse a component without an icon', () => {
    const { 'components/carousel': _, ...icons } = COMPONENT_ICONS;

    expect(() => {
      checkContent(entries, { ...facts, icons });
    }).toThrow(
      'components/carousel has no icon: add it in packages/site/src/components/icons.ts',
    );
  });
});

describe('CC12: columns', () => {
  const PAGES = [
    'material-x/components/',
    ...withPage.map(({ address }) => `material-x/${address}/`),
  ];

  /** Whether the tree is beside the article, or a closed disclosure above it. */
  function readComponentLayout(page: Page) {
    return page.evaluate(() => {
      const tree =
        document.querySelector<HTMLDetailsElement>('.component-tree')!;
      const body = document
        .querySelector('.component-body')!
        .getBoundingClientRect();
      const box = tree.getBoundingClientRect();

      if (box.right <= body.left && box.top <= body.top) {
        return 'beside';
      }

      return box.bottom <= body.top && !tree.open ? 'above, closed' : 'neither';
    });
  }

  /** The count of the tiles' columns in the first group. */
  function readTileColumns(page: Page) {
    return page.evaluate(
      () =>
        new Set(
          [...document.querySelectorAll('.tiles')[0]!.children].map(
            (item) => item.getBoundingClientRect().left,
          ),
        ).size,
    );
  }

  for (const javaScriptEnabled of [true, false]) {
    const off = javaScriptEnabled ? '' : ', scripts off';

    for (const [width, layout] of [
      [599, 'above, closed'],
      [700, 'above, closed'],
      [840, 'beside'],
      [1280, 'beside'],
    ] as const) {
      it(`should lay out /material-x/components/buttons/ ${layout} at ${width}px${off}`, async () => {
        const page = await openComponents(width, {
          path: `${BUTTONS_PATH}/`,
          javaScriptEnabled,
        });

        try {
          await expect(readComponentLayout(page)).resolves.toBe(layout);
        } finally {
          await page.context().close();
        }
      });
    }

    for (const [width, many] of [
      [360, false],
      [600, true],
    ] as const) {
      it(`should lay out the tiles in ${many ? 'more than one column' : 'one column'} at ${width}px${off}`, async () => {
        const page = await openComponents(width, { javaScriptEnabled });

        try {
          const columns = await readTileColumns(page);

          expect(many ? columns > 1 : columns === 1).toBe(true);
          expect(
            await page.evaluate(() =>
              Math.min(
                ...[...document.querySelectorAll('.tile')].map(
                  (tile) => tile.getBoundingClientRect().width,
                ),
              ),
            ),
          ).toBeGreaterThanOrEqual(200);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  for (const width of [360, 412, 599]) {
    it(`should keep each page as wide as a ${width}px window, with every choice in reach`, async () => {
      const page = await openComponents(width);
      const overflow = () =>
        page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );

      try {
        for (const path of PAGES) {
          // oxlint-disable-next-line no-await-in-loop -- one page at a time
          await load(page, path);
          // oxlint-disable-next-line no-await-in-loop -- read after the load
          expect(await overflow(), path).toBe(0);
          // oxlint-disable-next-line no-await-in-loop -- one page at a time
          await pressChoices(page);
          // oxlint-disable-next-line no-await-in-loop -- read after the presses
          expect(await overflow(), `${path} after its choices`).toBe(0);
        }
      } finally {
        await page.context().close();
      }
    }, 300_000);

    it(`should keep each choice's label, its count included, on one line at ${width}px`, async () => {
      const page = await openComponents(width);
      const broken: string[] = [];

      try {
        for (const path of PAGES) {
          // oxlint-disable-next-line no-await-in-loop -- one page at a time
          await load(page, path);
          // oxlint-disable-next-line no-await-in-loop -- read after the load
          const labels = await page.evaluate(() =>
            [...document.querySelectorAll('.choices mx-switch-button')]
              .filter((choice) => {
                const label = document.createRange();
                label.selectNodeContents(choice);
                const boxes = [...label.getClientRects()].filter(
                  (box) => box.width > 1,
                );

                // Boxes of one line overlap, whatever their fonts.
                return (
                  Math.max(...boxes.map(({ top }) => top)) >=
                  Math.min(...boxes.map(({ bottom }) => bottom))
                );
              })
              .map((choice) => choice.textContent.trim()),
          );
          broken.push(...labels.map((label) => `/${path}: ${label}`));
        }

        expect(broken).toEqual([]);
      } finally {
        await page.context().close();
      }
    }, 120_000);
  }

  for (const path of ['material-x/components/', `${BUTTONS_PATH}/`]) {
    it(`should show the last choice's focus indicator whole at the end of each row of choices on /${path} at 360px`, async () => {
      const page = await openComponents(360, { path });

      try {
        const rows = page.locator('.choices');

        expect(await rows.count()).toBeGreaterThan(0);

        for (const row of await rows.all()) {
          // oxlint-disable-next-line no-await-in-loop -- one focus at a time
          await row.locator('mx-switch-button').first().click();
          // oxlint-disable-next-line no-await-in-loop -- one focus at a time
          await page.keyboard.press('End');
          // oxlint-disable-next-line no-await-in-loop -- read after the press
          const { isLast, indicator, room } = await row.evaluate(
            async (area) => {
              const last = [...area.querySelectorAll('mx-switch-button')].at(
                -1,
              )!;
              const button = last.shadowRoot!.querySelector('.host')!;
              await Promise.allSettled(
                button.getAnimations().map(({ finished }) => finished),
              );
              area.scrollTo({ left: area.scrollWidth, behavior: 'instant' });

              const { outlineOffset, outlineStyle, outlineWidth } =
                getComputedStyle(button);
              const outer = area.getBoundingClientRect();
              const inner = button.getBoundingClientRect();

              return {
                isLast: document.activeElement === last,
                indicator:
                  outlineStyle === 'none'
                    ? 0
                    : Number.parseFloat(outlineWidth) +
                      Number.parseFloat(outlineOffset),
                room: Math.min(
                  inner.left - outer.left,
                  outer.right - inner.right,
                  inner.top - outer.top,
                  outer.bottom - inner.bottom,
                ),
              };
            },
          );

          expect(isLast).toBe(true);
          expect(indicator).toBeGreaterThan(0);
          expect(room).toBeGreaterThanOrEqual(indicator);
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

/**
 * A button of the open subject, in its markup or in its own root, but for a
 * bottom sheet's drag handle, which changes the sheet's height.
 */
const SUBJECT_BUTTONS = 'button:visible:not(.handle)';

describe('CC13: opening and closing', () => {
  type Press = (page: Page, target: Locator) => Promise<void>;

  const ways: Readonly<Record<string, Press>> = {
    'a mouse': (_, target) => target.click(),
    touch: (_, target) => target.tap(),
    'a keyboard': (_, target) => target.press('Enter'),
  };

  for (const [way, press] of Object.entries(ways)) {
    for (const [name, tag, layout, buttonCount] of [
      ['bottom-sheets', 'mx-bottom-sheet', null, 8],
      ['dialogs', 'mx-dialog', null, 2],
      ['dialogs', 'mx-dialog', 'full-screen', 2],
      ['side-sheets', 'mx-side-sheet', null, 3],
      ['snackbar', 'mx-snackbar', null, 1],
    ] as const) {
      it(`should open ${layout ? `a ${layout}` : 'the'} ${tag} by Show, close it by each of its buttons and open it again, by ${way}`, async () => {
        const page = await openComponents(1280, {
          path: `material-x/components/${name}/`,
          hasTouch: way === 'touch',
        });

        try {
          const subject = page.locator(`.playground-instance ${tag}`);
          // The native button in the element's root, which takes the focus.
          const show = page.locator('.playground-show button');
          const isOpen = () =>
            subject.evaluate(
              (element) => (element as HTMLElement & { open: boolean }).open,
            );
          const buttons = subject.locator(SUBJECT_BUTTONS);

          if (layout) {
            await page
              .locator(`.control mx-switch-button[value="${layout}"]`)
              .click();
          }

          await expect(isOpen()).resolves.toBe(false);
          await press(page, show);
          await expect.poll(isOpen).toBe(true);
          await expect(buttons.count()).resolves.toBe(buttonCount);

          for (let at = 0; at < buttonCount; at += 1) {
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await press(page, buttons.nth(at));
            // oxlint-disable-next-line no-await-in-loop -- read after the press
            await expect.poll(isOpen).toBe(false);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await press(page, show);
            // oxlint-disable-next-line no-await-in-loop -- read after the press
            await expect.poll(isOpen).toBe(true);
          }
        } finally {
          await page.context().close();
        }
      });
    }
  }

  for (const [way, press] of Object.entries(ways)) {
    it(`should change the bottom sheet's height by its handle, and leave it open as a modal sheet, by ${way}`, async () => {
      const page = await openComponents(1280, {
        path: 'material-x/components/bottom-sheets/',
        hasTouch: way === 'touch',
      });

      try {
        const dialog = page.locator('.playground-instance dialog');
        const read = () =>
          dialog.evaluate((element) => ({
            height: element.getBoundingClientRect().height,
            isModal: element.matches(':modal'),
          }));

        await press(page, page.locator('.playground-show button'));
        await expect.poll(read).toEqual({ height: 450, isModal: true });

        const handle = page.locator('.playground-instance .handle');
        await press(page, handle);
        await expect.poll(async () => (await read()).height).toBe(498);
        await press(page, handle);
        await expect.poll(read).toEqual({ height: 450, isModal: true });
      } finally {
        await page.context().close();
      }
    });
  }

  for (const [way, press] of Object.entries(ways)) {
    it(`should open the date picker by Show, keep it open at a day, and close it by each of its actions, by ${way}`, async () => {
      const page = await openComponents(1280, {
        path: 'material-x/components/date-pickers/',
        hasTouch: way === 'touch',
      });

      try {
        const subject = page.locator(
          '.playground-instance mx-modal-date-picker',
        );
        const show = page.locator('.playground-show button');
        const read = () =>
          subject.evaluate((element) => {
            const { open, value } = element as HTMLElement & {
              open: boolean;
              value: unknown;
            };

            return [open, String(value)];
          });

        await press(page, show);
        await expect.poll(read).toEqual([true, '2025-08-17']);
        await press(page, subject.getByLabel('Tuesday, August 5, 2025'));
        await expect(read()).resolves.toEqual([true, '2025-08-17']);
        await press(page, subject.locator('.cancel button'));
        await expect.poll(read).toEqual([false, '2025-08-17']);

        await press(page, show);
        await press(page, subject.getByLabel('Tuesday, August 5, 2025'));
        await press(page, subject.locator('.confirm button'));
        await expect.poll(read).toEqual([false, '2025-08-05']);
      } finally {
        await page.context().close();
      }
    });
  }

  it('should draw Show on those five pages alone', () => {
    expect(
      [...pages]
        .filter(
          ([, document]) => byClass(document, 'playground-show').length > 0,
        )
        .map(([address]) => address)
        .sort(),
    ).toEqual([
      'components/bottom-sheets',
      'components/date-pickers',
      'components/dialogs',
      'components/side-sheets',
      'components/snackbar',
    ]);
  });
});

/**
 * Presses on an instance's elements, in order, each with the markup that the
 * instance and the code have after it: `changes` are the entry's start tags
 * and what each has become.
 */
type InstancePress = Readonly<{
  press: (page: Page) => Promise<void>;
  changes: ReadonlyArray<readonly [tag: string, changed: string]>;
}>;

const pressOn =
  (selector: string, at = 0, options?: Parameters<Locator['click']>[0]) =>
  (page: Page): Promise<void> =>
    page.locator(`.playground-instance ${selector}`).nth(at).click(options);

const item = (selected: boolean) =>
  `<mx-navigation-item href="#playground"${selected ? ' selected' : ''}>`;
const navigation: readonly InstancePress[] = [
  {
    press: pressOn('mx-navigation-item', 1),
    changes: [
      [item(true), item(false)],
      [item(false), item(true)],
    ],
  },
];
const pressControl =
  (attribute: string) =>
  (page: Page): Promise<void> =>
    page.locator(`.control [data-attribute="${attribute}"]`).click();
const secondRadio: InstancePress = {
  press: pressOn('mx-radio', 1),
  changes: [
    ['value="small" checked>', 'value="small">'],
    ['value="large">', 'value="large" checked>'],
  ],
};
const CHECKED = '<mx-checkbox tabindex="0" checked>';
const UNCHECKED = '<mx-checkbox tabindex="0">';

const FILTER_CHIP = `<mx-filter-chip>
    <mx-icon`;
const SELECTED_FILTER_CHIP = `<mx-filter-chip selected>
    <mx-icon`;

const INSTANCE_PRESSES: Readonly<Record<string, readonly InstancePress[]>> = {
  checkbox: [
    { press: pressOn('mx-checkbox'), changes: [[CHECKED, UNCHECKED]] },
    { press: pressOn('mx-checkbox'), changes: [[CHECKED, CHECKED]] },
    {
      press: pressControl('indeterminate'),
      changes: [[CHECKED, '<mx-checkbox tabindex="0" checked indeterminate>']],
    },
    { press: pressOn('mx-checkbox'), changes: [[CHECKED, UNCHECKED]] },
  ],
  chips: [
    {
      press: pressOn('mx-filter-chip'),
      changes: [[FILTER_CHIP, SELECTED_FILTER_CHIP]],
    },
    { press: pressOn('mx-filter-chip'), changes: [] },
    {
      press: pressControl('selected'),
      changes: [[FILTER_CHIP, SELECTED_FILTER_CHIP]],
    },
    {
      press: pressOn('mx-filter-chip', 1),
      changes: [
        [FILTER_CHIP, SELECTED_FILTER_CHIP],
        ['<mx-filter-chip>Places', '<mx-filter-chip selected>Places'],
      ],
    },
  ],
  switch: [
    {
      press: pressOn('mx-switch'),
      changes: [
        ['<mx-switch tabindex="0" checked>', '<mx-switch tabindex="0">'],
      ],
    },
    { press: pressOn('mx-switch'), changes: [] },
  ],
  'radio-button': [
    secondRadio,
    { press: pressOn('mx-radio', 0), changes: [] },
    secondRadio,
    { press: pressControl('checked'), changes: [] },
    {
      press: pressControl('checked'),
      changes: [['value="small" checked>', 'value="small">']],
    },
  ],
  menus: [
    {
      press: async (page) => {
        await pressOn('mx-select')(page);
        // The option is in the window, and its menu is still growing. Playwright
        // scrolls the page when it tries such a press again, and Chromium moves
        // the menu a frame later, so the press would miss the option (#826).
        await pressOn('mx-option', 1, { scroll: 'none' })(page);
      },
      changes: [
        [
          '<mx-select tabindex="0" value="apple">',
          '<mx-select tabindex="0" value="pear">',
        ],
      ],
    },
  ],
  tabs: [
    {
      press: pressOn('mx-tab', 1),
      changes: [
        ['<mx-tab selected>', '<mx-tab>'],
        ['<mx-tab>pnpm', '<mx-tab selected>pnpm'],
      ],
    },
  ],
  // The number that a visitor chooses is the field's own, and no attribute.
  'scroll-fields': [
    {
      press: async (page) => {
        const field = page.locator('.playground-instance mx-scroll-field');
        await field.press('ArrowDown');
        await expect
          .poll(() =>
            field.evaluate(
              (element: Element & { value?: number }) => element.value,
            ),
          )
          .toBe(41);
      },
      changes: [],
    },
  ],
  // The time is the picker's own too, and so is the mode that its button chose.
  'time-pickers': [
    {
      press: async (page) => {
        const picker = page.locator('.playground-instance mx-time-picker');
        const read = () =>
          picker.evaluate((element: Element & { value?: unknown }) =>
            String(element.value),
          );
        await picker.getByRole('radio', { name: 'PM' }).click();
        await expect.poll(read).toBe('19:30:00');
        await picker.getByRole('button').click();
        await expect.poll(() => picker.getByRole('textbox').count()).toBe(2);
        await expect(read()).resolves.toBe('19:30:00');
      },
      changes: [],
    },
  ],
  'navigation-bar': navigation,
  'navigation-rail': navigation,
};

describe("CC14: the instance's state", () => {
  /** The playground's code, instance, and subject's controls. */
  function readState(page: Page) {
    return page.evaluate(() => {
      const playground = document.querySelector<HTMLElement>('.playground')!;
      const code = playground.querySelector('.code-block')!.textContent;
      const template = document.createElement('template');
      template.innerHTML = code;
      const elements = playground.querySelectorAll('.playground-instance *');
      const subject = playground.querySelector(
        `.playground-instance ${playground.dataset['subject']}`,
      )!;

      return {
        code,
        // Each attribute that the code has and the instance hasn't, and each
        // boolean one of a state that the instance alone has.
        differences: [...template.content.querySelectorAll('*')].flatMap(
          (shown, at) =>
            [
              ...shown.getAttributeNames(),
              'checked',
              'selected',
              'indeterminate',
            ]
              .filter(
                (name) =>
                  shown.getAttribute(name) !== elements[at]!.getAttribute(name),
              )
              .map((name) => `${shown.localName} ${name}`),
        ),
        controls: [
          ...playground.querySelectorAll<HTMLElement & { checked: boolean }>(
            '.control mx-switch[data-attribute]',
          ),
        ]
          .filter(
            ({ checked, dataset }) =>
              checked !== subject.hasAttribute(dataset['attribute']!),
          )
          .map(({ dataset }) => dataset['attribute']),
      };
    });
  }

  for (const [name, presses] of Object.entries(INSTANCE_PRESSES)) {
    it(`should keep the state of each press in /material-x/components/${name}/'s playground, in its code and in its controls`, async () => {
      const page = await openComponents(1280, {
        path: `material-x/components/${name}/`,
      });
      const { markup } = entries.get(name)!.entry.playground;

      try {
        const address = page.url();
        await page.locator('.playground-instance').scrollIntoViewIfNeeded();

        for (const [at, { press, changes }] of presses.entries()) {
          // oxlint-disable-next-line no-await-in-loop -- read before the press
          const before = await page.evaluate(() => scrollY);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await press(page);
          // Each change is at a place of its own, the last of two equal tags.
          let expected = markup;

          for (const [tag, changed] of changes) {
            const start = expected.lastIndexOf(tag);
            expect(start, tag).not.toBe(-1);
            expected = `${expected.slice(0, start)}${changed}${expected.slice(start + tag.length)}`;
          }

          // oxlint-disable-next-line no-await-in-loop -- read after the press
          expect(await readState(page), `press ${at + 1}`).toEqual({
            code: expected,
            differences: [],
            controls: [],
          });
          expect(page.url()).toBe(address);

          if (name.startsWith('navigation')) {
            // oxlint-disable-next-line no-await-in-loop -- read after the press
            expect(await page.evaluate(() => scrollY)).toBe(before);
          }
        }
      } finally {
        await page.context().close();
      }
    });
  }

  it("should show the pressed tab's panel, and select in the pressed variant instance alone", async () => {
    const page = await openComponents(1280, {
      path: 'material-x/components/tabs/',
    });
    const readSelected = () =>
      page.evaluate(() =>
        [
          ...document.querySelectorAll(
            '.playground-instance, .variant-instance',
          ),
        ].map((instance) =>
          [...instance.querySelectorAll('mx-tab')].findIndex((tab) =>
            tab.hasAttribute('selected'),
          ),
        ),
      );
    const panels = page.locator('.playground-instance mx-tab-panel pre');

    try {
      const count = (await readSelected()).length;
      expect(count).toBeGreaterThan(2);

      await pressOn('mx-tab', 1)(page);
      await expect.poll(() => panels.nth(1).isVisible()).toBe(true);
      await expect(panels.nth(0).isVisible()).resolves.toBe(false);

      await page.locator('.section-bar mx-link-tab[href="#variants"]').click();
      await page
        .locator('.variant-instance')
        .nth(1)
        .locator('mx-tab')
        .nth(1)
        .click();
      await expect(readSelected()).resolves.toEqual(
        Array.from({ length: count }, (_, at) =>
          at === 0 || at === 2 ? 1 : 0,
        ),
      );
    } finally {
      await page.context().close();
    }
  });
});

describe("CC15: the tooltip's description", () => {
  const TOOLTIPS = 'components/tooltips';

  it("should not describe the playground's anchor with the tooltip's text, which is its name (#1028)", async () => {
    const page = await openComponents(1280, {
      path: `material-x/${TOOLTIPS}/`,
    });

    try {
      await expect(
        page.evaluate(() => {
          const anchor = document.querySelector(
            '.playground-instance mx-icon-button',
          )!;

          return [
            anchor.matches('mx-tooltip:defined > *'),
            anchor.ariaDescribedByElements?.length ?? 0,
          ];
        }),
      ).resolves.toEqual([true, 0]);
    } finally {
      await page.context().close();
    }
  });

  it('should have an empty aria-describedby on the anchor, in the HTML and in the code (#1028)', () => {
    const document = pages.get(TOOLTIPS)!;
    const anchor = find(
      byClass(document, 'playground-instance')[0]!,
      ({ tagName }) => tagName === 'mx-icon-button',
    )!;

    expect(attribute(anchor, 'aria-describedby')).toBe('');
    expect(textOf(byClass(document, 'code-block')[0]!)).toContain(
      'aria-describedby=""',
    );
  });
});

describe('CC16: width', () => {
  for (const width of [360, 1280]) {
    it(`should draw each slider and linear progress indicator at least 120px wide at ${width}px`, async () => {
      const page = await openComponents(width);

      try {
        for (const [path, count] of [
          ['material-x/components/', 2],
          ['material-x/components/sliders/', 6],
          ['material-x/components/progress-indicators/', 1],
        ] as const) {
          const widths: number[] = [];

          // A component page shows its playground, and its variants at their
          // address.
          for (const [hash, areas] of path === 'material-x/components/'
            ? [['', '.tile-preview']]
            : [
                ['', '.playground-instance'],
                ['#variants', '.variant-instance'],
              ]) {
            // oxlint-disable-next-line no-await-in-loop -- one page at a time
            await load(page, `${path}${hash}`);
            widths.push(
              // oxlint-disable-next-line no-await-in-loop -- read after the load
              ...(await page.evaluate(
                (selector) =>
                  [
                    ...document.querySelectorAll(
                      `:is(${selector}) :is(mx-slider, mx-linear-progress-indicator)`,
                    ),
                  ].map((element) => element.getBoundingClientRect().width),
                areas!,
              )),
            );
          }

          expect(widths.length, path).toBeGreaterThanOrEqual(count);
          expect(Math.min(...widths), path).toBeGreaterThanOrEqual(120);
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe("#824: the playground's text field", () => {
  const TEXT_FIELDS = 'components/text-fields';
  const FIELD = '.playground-instance > mx-text-field';

  it('should give the field no width in the markup or in the code', () => {
    const document = pages.get(TEXT_FIELDS)!;
    const field = find(
      byClass(document, 'playground-instance')[0]!,
      ({ tagName }) => tagName === 'mx-text-field',
    )!;

    expect(attribute(field, 'style')).toBeUndefined();
    expect(textOf(byClass(document, 'code-block')[0]!)).not.toMatch(
      /style|width/u,
    );
  });

  for (const width of [360, 1280]) {
    it(`should keep the field one width of at least 200px inside its area, with its label inside it, empty, typed and outlined, at ${width}px`, async () => {
      const page = await openComponents(width, {
        path: `material-x/${TEXT_FIELDS}/`,
      });
      const field = page.locator(FIELD);
      const outlined = page.locator(
        '.control mx-switch[data-attribute="outlined"]',
      );
      /**
       * The field's width, its area's content width, and whether its label is
       * inside it from side to side, once the label's transitions have ended.
       * An outlined field's floating label sits on the top of its outline.
       */
      const read = async (state: string) => ({
        state,
        ...(await field.evaluate(async (element) => {
          await new Promise((resolve) => {
            requestAnimationFrame(() => {
              requestAnimationFrame(resolve);
            });
          });
          await Promise.all(
            document
              .getAnimations()
              .filter(
                (animation) =>
                  animation.effect?.getComputedTiming().endTime !== Infinity,
              )
              .map((animation) => animation.finished.catch(() => null)),
          );

          const area = element.parentElement!;
          const { paddingLeft, paddingRight } = getComputedStyle(area);
          const box = element.getBoundingClientRect();
          const label = element
            .querySelector('[slot="label"]')!
            .getBoundingClientRect();

          return {
            width: box.width,
            area:
              area.clientWidth -
              Number.parseFloat(paddingLeft) -
              Number.parseFloat(paddingRight),
            labelInside:
              label.width > 0 &&
              label.left >= box.left - 0.5 &&
              label.right <= box.right + 0.5,
          };
        })),
      });

      try {
        await page.waitForFunction(() =>
          ['mx-text-field', 'mx-switch'].every((name) =>
            customElements.get(name),
          ),
        );

        const readings = [await read('filled, empty')];
        await field.locator('input').focus();

        for (const typed of ['a', 'nn@example.com']) {
          // oxlint-disable-next-line no-await-in-loop -- one letter at a time
          await page.keyboard.type(typed);
          // oxlint-disable-next-line no-await-in-loop -- read after the typing
          readings.push(await read(`filled, typed ${typed}`));
        }

        await outlined.click();
        readings.push(await read('outlined, typed'));
        await field.locator('input').fill('');
        await field.locator('input').blur();
        readings.push(await read('outlined, empty'));
        await outlined.click();
        readings.push(await read('filled again, empty'));

        const [first] = readings;

        expect(first!.width).toBeGreaterThanOrEqual(200);

        for (const reading of readings) {
          expect(reading).toEqual({
            state: reading.state,
            width: first!.width,
            area: first!.area,
            labelInside: true,
          });
          expect(reading.width, reading.state).toBeLessThanOrEqual(
            reading.area + 0.5,
          );
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('CS1: the status fact', () => {
  /** The spec page's _Material X_ fact: its text and its link. */
  async function readFact(address: string, dist?: string) {
    const document = await readPage(`material-x/spec/${address}`, dist);
    const fact = byClass(document, 'fact-status')[0]!;
    const link = find(fact, ({ tagName }) => tagName === 'a');

    return [
      text(find(fact, ({ tagName }) => tagName === 'dd')!),
      link ? attribute(link, 'href') : null,
    ];
  }

  it("should say available on Buttons' spec page and link its component page", async () => {
    await expect(readFact(BUTTONS)).resolves.toEqual([
      'Available',
      `${BASE}material-x/components/buttons/`,
    ]);
  });

  it("should say available on Scroll fields' spec page and link its component page, and give All buttons' no fact (#956)", async () => {
    await expect(readFact(SCROLL_FIELDS)).resolves.toEqual([
      'Available',
      `${BASE}material-x/components/scroll-fields/`,
    ]);
    expect(
      byClass(
        await readPage('material-x/spec/components/all-buttons'),
        'fact-status',
      ),
    ).toEqual([]);
  });

  // The fixture copy's component has no elements.
  it("should give a component's status as text with no link when it isn't available", async () => {
    await expect(
      readFact('components/fixture', SPEC_FIXTURE_DIST),
    ).resolves.toEqual([STATUS_TITLES['not-started'], null]);
  });
});

describe('CG1: no jump, no flash, no runtime', () => {
  /**
   * The keys that `readBoxes` gives the page's own elements, those in
   * `main`. The chrome is G5's and PL-3's.
   */
  async function readPageKeys(path: string): Promise<readonly string[]> {
    const page = await openComponents(1280, { path, javaScriptEnabled: false });

    try {
      return await page.evaluate(() => {
        const counts = new Map<string, number>();
        const keys: string[] = [];

        for (const host of document.querySelectorAll('*')) {
          if (host.shadowRoot) {
            const index = counts.get(host.localName) ?? 0;
            counts.set(host.localName, index + 1);

            if (host.closest('main')) {
              keys.push(`${host.localName} #${index}`);
            }
          }
        }

        return keys;
      });
    } finally {
      await page.context().close();
    }
  }

  const EVERY_SECTION =
    '.component-section { display: block !important; min-block-size: 0 !important; }';

  /** The differences of the page's own elements from the upgraded page. */
  async function comparePage(
    path: string,
    width: number,
    state: 'off' | 'held',
  ) {
    const [keys, { animations, boxes, images }] = await Promise.all([
      readPageKeys(path),
      compareWithUpgraded(
        browser,
        `${server.url}${path}`,
        state,
        { width, height: 900 },
        // With scripts disabled, a component page shows every section, and
        // with them one (`repo:RD-190`), so both show every section.
        state === 'off' ? { style: EVERY_SECTION } : {},
      ),
    ]);
    // A key is the host's, or one of the anchors in its root.
    const isPage = (key: string) => keys.includes(/^\S+ #\d+/u.exec(key)![0]);

    return {
      animations,
      boxes: boxes.filter(isPage),
      images: images.filter(isPage),
    };
  }

  for (const path of [
    'material-x/components/',
    `${BUTTONS_PATH}/`,
    `${SCROLL_FIELDS_PATH}/`,
    // The items' places come from a script (`repo:RD-256` property 2).
    'material-x/components/carousel/',
  ]) {
    for (const width of [599, 1280]) {
      for (const state of ['off', 'held'] as const) {
        it(`should draw /${path} at ${width}px, ${state}, as upgraded`, async () => {
          await expect(comparePage(path, width, state)).resolves.toEqual({
            animations: [],
            boxes: [],
            images: [],
          });
        }, 180_000);
      }
    }
  }

  /** `/<path>` in `state`, with every section of a component page shown. */
  function openSections(path: string, state: LoadState): Promise<Page> {
    return openState(
      browser,
      `${server.url}${path}`,
      state,
      { width: 1280, height: 900 },
      { style: EVERY_SECTION },
    );
  }

  /**
   * What each scroll field of `page` draws: its mode, its number and, for a
   * scrolled one, how far the number is from the field's middle.
   */
  function readFields(page: Page): Promise<string[]> {
    return page.evaluate(() => {
      const middle = (element: Element) => {
        const { top, bottom } = element.getBoundingClientRect();

        return (top + bottom) / 2;
      };

      return Array.from(
        document.querySelectorAll('mx-scroll-field'),
        ({ shadowRoot }) => {
          const text = shadowRoot!.querySelector<HTMLInputElement>('.text')!;

          if (text.checkVisibility()) {
            return `input: ${text.value}`;
          }

          const scroller = shadowRoot!.querySelector('.scroller')!;
          const chosen = scroller.querySelector('.chosen')!;
          const number = getComputedStyle(chosen, '::before').content;

          return `scroll: ${number} at ${Math.round(Math.abs(middle(chosen) - middle(scroller)))}`;
        },
      );
    });
  }

  // The comparison above passes on a field that is empty in both states.
  for (const [path, fields] of [
    ['material-x/components/', ['scroll: "40" at 0']],
    [
      `${SCROLL_FIELDS_PATH}/`,
      ['scroll: "40" at 0', 'scroll: "40" at 0', 'input: 40'],
    ],
  ] as const) {
    for (const state of ['off', 'held', 'on'] as const) {
      it(`should draw the number of each scroll field on /${path} in its middle, ${state}`, async () => {
        const page = await openSections(path, state);

        try {
          // An upgraded field goes to its number once its section has a box.
          await expect.poll(() => readFields(page)).toEqual(fields);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it('should carry no script but the chrome and the components entry', async () => {
    const pages = await Promise.all(
      ['material-x/components', BUTTONS_PATH].map(
        async (path) =>
          [
            path,
            await readFile(resolve(DIST, path, 'index.html'), 'utf8'),
          ] as const,
      ),
    );

    for (const [path, html] of pages) {
      const scripts = [
        ...html.matchAll(/<script\b[^>]*\bsrc="(?<src>[^"]+)"/gu),
      ].map(({ groups }) => groups!['src']!.replace(/\.[\w-]+\.js$/u, ''));

      expect(html, path).not.toContain('astro-island');
      expect(
        scripts.every((src) => src.includes('_astro/')),
        path,
      ).toBe(true);
    }
  });
});

describe('CG3: no finite animation on load', () => {
  /**
   * Records, as an init script, each animation of the document and of every
   * shadow root from the page's first frame, but a sheet's infinite CSS
   * animation (`repo:RD-175` property 1) and one on a scroll timeline
   * (`repo:RD-256`), as its host, target and name. It
   * reads every frame and at each animation's or transition's start, so one
   * that starts and ends between two reads still counts.
   */
  function recordAnimations(): void {
    const seen = new WeakSet<Animation>();
    const found: string[] = [];
    const roots = () => {
      const all: Array<Document | ShadowRoot> = [document];

      for (const root of all) {
        for (const element of root.querySelectorAll('*')) {
          if (element.shadowRoot) {
            all.push(element.shadowRoot);
          }
        }
      }

      return all;
    };
    const record = () => {
      for (const animation of roots().flatMap((root) => root.getAnimations())) {
        if (
          !seen.has(animation) &&
          !(animation.timeline instanceof ScrollTimeline) &&
          !(
            animation instanceof CSSAnimation &&
            animation.effect?.getComputedTiming().iterations === Infinity
          )
        ) {
          seen.add(animation);
          const target = (animation.effect as KeyframeEffect | null)?.target;
          const root = target?.getRootNode();
          const host = root instanceof ShadowRoot ? root.host : target;
          const name =
            animation instanceof CSSTransition
              ? animation.transitionProperty
              : animation instanceof CSSAnimation
                ? animation.animationName
                : animation.constructor.name;
          found.push(
            `${host?.localName ?? '?'} > ${target?.localName ?? '?'}: ${name}`,
          );
        }
      }
    };
    const loop = () => {
      record();
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);

    for (const type of ['animationstart', 'transitionrun']) {
      addEventListener(type, record, true);
    }

    Object.defineProperty(window, '__animations', { value: found });
  }

  /** Every page that the build writes, by its path under the base. */
  async function readPaths(): Promise<string[]> {
    const files = await listPages();

    return files
      .map((file) =>
        file.endsWith('index.html')
          ? file.slice(0, -'index.html'.length)
          : file,
      )
      .sort();
  }

  /**
   * The animations that each page in `state` runs from its first frame until
   * two frames after its load event, the end of its wait for the fonts and,
   * with scripts on, the definition of every material-x element.
   */
  async function readLoads(state: 'held' | 'on'): Promise<string[]> {
    const paths = await readPaths();
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });
    const found: string[] = [];

    try {
      await page.addInitScript(recordAnimations);

      if (state === 'held') {
        await page.addInitScript(() => {
          customElements.define = () => undefined;
        });
      }

      for (const path of paths) {
        // oxlint-disable-next-line no-await-in-loop -- one page at a time
        await page.goto(`${server.url}${path}`);
        // oxlint-disable-next-line no-await-in-loop -- read after the load
        const animations = await page.evaluate(async (areHeld) => {
          const frame = () =>
            new Promise((resolve) => {
              requestAnimationFrame(resolve);
            });
          const isUndefined = (root: Document | ShadowRoot): boolean =>
            [...root.querySelectorAll('*')].some(
              (element) =>
                (element.localName.startsWith('mx-') &&
                  !element.matches(':defined')) ||
                (element.shadowRoot !== null &&
                  isUndefined(element.shadowRoot)),
            );

          // The animations that the page's first drawn frame starts count too.
          const isPending = () =>
            window.__isWaiting!() || (!areHeld && isUndefined(document));

          while (isPending()) {
            // oxlint-disable-next-line no-await-in-loop -- each frame reads again
            await frame();
          }

          await frame();
          await frame();

          return (window as unknown as { __animations: string[] }).__animations;
        }, state === 'held');

        found.push(...animations.map((animation) => `/${path}: ${animation}`));
      }
    } finally {
      await page.context().close();
    }

    return found;
  }

  // Scripts off are read with the definitions held back, as a reader without
  // scripts sees the elements, so that the row's script reads the first frame.
  for (const state of ['held', 'on'] as const) {
    it(`should run no animation but a sheet's infinite one on any page's load, ${state === 'held' ? 'scripts off' : 'scripts on'}`, async () => {
      await expect(readLoads(state)).resolves.toEqual([]);
    }, 600_000);
  }
});

describe('CG4: every icon', () => {
  /**
   * The icons that the page draws and its icon font doesn't hold, now or, with
   * `choices`, after each of them too, pressed the last first.
   */
  function readMissing(page: Page, choices = '') {
    return page.evaluate(
      async ([selector, held]) => {
        const drawn = new Set<string>();
        const read = (root: Document | ShadowRoot) => {
          for (const element of root.querySelectorAll('*')) {
            if (element.localName === 'mx-icon') {
              drawn.add(element.textContent.trim());
            } else if (
              getComputedStyle(element).fontFamily.includes('Material Symbols')
            ) {
              for (const node of element.childNodes) {
                if (node instanceof Text) {
                  drawn.add(node.data.trim());
                }
              }
            }

            for (const pseudo of ['::before', '::after']) {
              const { content, fontFamily } = getComputedStyle(element, pseudo);

              if (fontFamily.includes('Material Symbols')) {
                const { groups } =
                  /^(?:"(?<name>[^"]*)"|attr\((?<from>[\w-]+)\))$/u.exec(
                    content,
                  ) ?? {};
                drawn.add(
                  groups?.['name'] ??
                    element.getAttribute(groups?.['from'] ?? '') ??
                    (content === 'none' ? '' : content),
                );
              }
            }

            if (element.shadowRoot) {
              read(element.shadowRoot);
            }
          }
        };

        read(document);

        if (selector) {
          for (const choice of [
            ...document.querySelectorAll<HTMLElement>(selector),
          ].reverse()) {
            choice.click();
            // oxlint-disable-next-line no-await-in-loop -- read after the press
            await new Promise((resolve) => {
              requestAnimationFrame(resolve);
            });
            read(document);
          }
        }

        drawn.delete('');

        return {
          missing: [...drawn].filter((name) => !held.includes(name)),
          count: drawn.size,
        };
      },
      [choices, fonts.icons] as const,
    );
  }

  it('should hold every icon of each page in the icon font, on load, after each choice and after each press on an instance', async () => {
    const page = await openComponents(1280);

    try {
      for (const path of [
        'material-x/components/',
        ...withPage.map(({ address }) => `material-x/${address}/`),
      ]) {
        const check = async (choices?: string) => {
          const { missing, count } = await readMissing(page, choices);
          expect(missing, path).toEqual([]);
          expect(count, path).toBeGreaterThan(5);
        };

        // oxlint-disable-next-line no-await-in-loop -- one page at a time
        await load(page, path);
        // oxlint-disable-next-line no-await-in-loop -- read after the load
        await check();

        const presses = INSTANCE_PRESSES[path.split('/').at(-2) ?? ''] ?? [];

        for (const { press } of presses) {
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await press(page);
          // oxlint-disable-next-line no-await-in-loop -- read after the press
          await check();
        }

        // oxlint-disable-next-line no-await-in-loop -- one page at a time
        await check(CHOICES);
      }
    } finally {
      await page.context().close();
    }
  }, 300_000);
});

describe('CG2: search', () => {
  async function search(word: string) {
    const page = await openComponents(1280);

    try {
      await page.keyboard.press('Control+K');
      await page.keyboard.type(word);
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector('mx-search-view [role="status"]')!
                .textContent,
          ),
        )
        .toMatch(/result/u);

      return await page.evaluate(() =>
        [...document.querySelectorAll('mx-search-view mx-list-link-item')].map(
          (item) => [
            item.getAttribute('href'),
            item.querySelector('[slot="overline"]')?.textContent.trim(),
          ],
        ),
      );
    } finally {
      await page.context().close();
    }
  }

  // _morph_ is only in Buttons' summary, among the site's own text.
  it('should find /material-x/components/buttons/ by a word of its summary, in the section Components', async () => {
    await expect(search('morph')).resolves.toContainEqual([
      `${BASE}material-x/components/buttons/`,
      'Components',
    ]);
  });

  // _md.comp.button.filled.container.color_ is in its token table and on the
  // spec pages.
  it('should find no component page by a word of its code or its token tables', async () => {
    const results = [
      ...(await search('mx-icon slot')),
      ...(await search('md.comp.button.filled.container.color')),
    ];

    expect(
      results.filter(([href]) =>
        href?.startsWith(`${BASE}material-x/components/`),
      ),
    ).toEqual([]);
  });
});

describe('#848: the extended FAB offers only its open and closed forms', () => {
  const fab = pages.get('components/extended-fab')!;

  it("should offer Open and Closed in the playground's control and in Variants, and draw every mx-fab with extended", () => {
    const row = byClass(fab, 'variant').find(
      (variant) =>
        text(find(variant, ({ tagName }) => tagName === 'h3')!) === 'Extended',
    )!;
    const fabs = findAll(fab, ({ tagName }) => tagName === 'mx-fab');

    expect({
      control: readControlsOf(fab).find(([name]) => name === 'extended'),
      variants: byClass(row, 'variant-label').map(text),
      fabs: fabs.length > 0,
      withoutExtended: fabs.filter(
        (element) => attribute(element, 'extended') === undefined,
      ).length,
    }).toEqual({
      control: ['extended', ['Open', 'Closed']],
      variants: ['Open', 'Closed'],
      fabs: true,
      withoutExtended: 0,
    });
  });

  it("should still offer the absence of Buttons' size, as its default's keyword", () => {
    const size = findAll(
      buttons,
      ({ tagName }) => tagName === 'mx-connected-button-group',
    ).find((group) => attribute(group, 'data-attribute') === 'size')!;

    expect(readChoices(size)).toEqual([
      ['Xsmall', 'xsmall'],
      ['Small', ABSENT],
      ['Medium', 'medium'],
      ['Large', 'large'],
      ['Xlarge', 'xlarge'],
    ]);
  });
});

describe('#853: the extended FAB opens to the right, to the left and down', () => {
  const fab = pages.get('components/extended-fab')!;
  const ENTRY_FABS = '.entry-row mx-fab';

  it('should add the row Directions to Variants: three closed FABs, labeled Right, Left and Down, in left-to-right text, right-to-left text and a vertical writing mode', () => {
    const rows = byClass(fab, 'entry-row');
    const items = rows.flatMap((row) =>
      findAll(row, ({ tagName }) => tagName === 'li'),
    );

    expect({
      rows: rows.map((row) =>
        text(find(row, ({ tagName }) => tagName === 'h3')!),
      ),
      instances: items.map((item) => {
        const instance = byClass(item, 'variant-instance')[0]!;
        const context = find(instance, () => true)!;
        const element = find(item, ({ tagName }) => tagName === 'mx-fab')!;

        return [
          text(byClass(item, 'variant-label')[0]!),
          attribute(context, 'dir') ?? attribute(context, 'style'),
          attribute(element, 'extended'),
          text(element),
        ];
      }),
    }).toEqual({
      rows: ['Directions'],
      instances: [
        ['Right', 'ltr', 'closed', 'edit Compose'],
        ['Left', 'rtl', 'closed', 'edit Compose'],
        ['Down', 'writing-mode: vertical-rl', 'closed', 'edit Compose'],
      ],
    });
  });

  type Box = readonly [
    left: number,
    top: number,
    width: number,
    height: number,
  ];

  type Extended = 'open' | 'closed';

  type Reading = Readonly<{
    extended: string | null;
    box: Box;
    icon: Box;
    label: Box;
    /** The rows, their instances and labels, and the page's headings. */
    others: readonly Box[];
  }>;

  /** Reads the FAB at `index` of the row, in the page's coordinates. */
  const read = (page: Page, index: number) =>
    page.evaluate(
      ([selector, at]): Reading => {
        const element = document.querySelectorAll(selector)[at]!;
        const boxOf = (node: Element): Box => {
          const { left, top, width, height } = node.getBoundingClientRect();
          return [left + scrollX, top + scrollY, width, height];
        };

        return {
          extended: element.getAttribute('extended'),
          box: boxOf(element.shadowRoot!.querySelector('[part="impl"]')!),
          icon: boxOf(element.querySelector('mx-icon')!),
          label: boxOf(element.shadowRoot!.querySelector('slot:not([name])')!),
          // A hidden section's elements have no box (`repo:RD-190`).
          others: [
            ...document.querySelectorAll(
              '.variant-row > li, .variant-instance, .variant-label, h1, h2, h3, .neighbors',
            ),
          ]
            .filter((node) => node.checkVisibility())
            .map(boxOf),
        };
      },
      [ENTRY_FABS, index] as const,
    );

  /**
   * Waits until the FAB at `index` has the `extended` value `expected`, its
   * motion has ended and a frame has been drawn after that end. After 5 s
   * without that value it waits for the other two alone, so that the row reads
   * the FAB as it is and fails with its state.
   */
  const settle = (page: Page, index: number, expected: Extended) =>
    page.evaluate(
      async ([selector, at, value]) => {
        const element = document.querySelectorAll(selector)[at]!;
        const deadline = performance.now() + 5000;
        let settledFrames = 0;

        // A callback runs before its frame is drawn, so the second settled
        // frame in a row shows that the first one was drawn. A box read before
        // that can be the one from before the motion's end.
        while (settledFrames < 2) {
          // oxlint-disable-next-line no-await-in-loop -- one frame at a time
          await new Promise((resolve) => {
            requestAnimationFrame(resolve);
          });
          const isSettled =
            (element.getAttribute('extended') === value ||
              performance.now() > deadline) &&
            element.shadowRoot!.getAnimations().length === 0;
          settledFrames = isSettled ? settledFrames + 1 : 0;
        }
      },
      [ENTRY_FABS, index, expected] as const,
    );

  /** The FAB's `extended` at each of `readings`, in order. */
  const listExtended = (...readings: readonly Reading[]) =>
    readings.map(({ extended }) => extended).join(', ');

  /**
   * Reads the FAB at `index` at each frame until `stop` is called: the
   * farthest that its icon moves from where it was, and its box at each frame.
   */
  const watch = async (page: Page, index: number) => {
    await page.evaluate(
      ([selector, at]) => {
        const element = document.querySelectorAll(selector)[at]!;
        const box = element.shadowRoot!.querySelector('[part="impl"]')!;
        const icon = element.querySelector('mx-icon')!;
        const start = icon.getBoundingClientRect();
        const frames: number[][] = [];
        const record = () => {
          const { left, top, right, bottom } = box.getBoundingClientRect();
          const now = icon.getBoundingClientRect();
          frames.push([
            left + scrollX,
            top + scrollY,
            right + scrollX,
            bottom + scrollY,
            Math.hypot(now.left - start.left, now.top - start.top),
          ]);
          (window as unknown as { frame: number }).frame =
            requestAnimationFrame(record);
        };

        (window as unknown as { frames: number[][] }).frames = frames;
        record();
      },
      [ENTRY_FABS, index] as const,
    );

    return () =>
      page.evaluate(() => {
        const state = window as unknown as {
          frame: number;
          frames: number[][];
        };
        cancelAnimationFrame(state.frame);
        return state.frames;
      });
  };

  /**
   * Moves a pen through Chromium's `Input.dispatchMouseEvent`, at the center of
   * the FAB at `target`: `over` it without touching, `press` on it, lifting
   * after, or `away` to the window's corner.
   */
  const movePen = async (
    page: Page,
    target: Locator,
    steps: ReadonlyArray<'over' | 'press' | 'away'>,
  ) => {
    const session = await page.context().newCDPSession(page);
    const { x, y, width, height } = (await target
      .locator('[part="impl"]')
      .boundingBox())!;
    const center = { x: x + width / 2, y: y + height / 2 };
    const send = (
      type: 'mouseMoved' | 'mousePressed' | 'mouseReleased',
      at: Readonly<{ x: number; y: number }>,
    ) =>
      session.send('Input.dispatchMouseEvent', {
        type,
        ...at,
        pointerType: 'pen',
        button: type === 'mouseMoved' ? 'none' : 'left',
        buttons: type === 'mousePressed' ? 1 : 0,
        ...(type === 'mouseMoved' ? {} : { clickCount: 1 }),
        ...(type === 'mousePressed' ? { force: 0.5 } : {}),
      });

    for (const step of steps) {
      if (step === 'press') {
        // oxlint-disable-next-line no-await-in-loop -- one event at a time
        await send('mousePressed', center);
        // oxlint-disable-next-line no-await-in-loop -- one event at a time
        await send('mouseReleased', center);
      } else {
        // oxlint-disable-next-line no-await-in-loop -- one event at a time
        await send('mouseMoved', step === 'over' ? center : { x: 0, y: 0 });
      }
    }

    await session.detach();
  };

  type Way = Readonly<{
    hasTouch: boolean;
    /** The one engine whose automation has the way's pointer. */
    onlyIn?: typeof ENGINE;
    /** Prepares the FAB, before the first reading. */
    prepare?: (page: Page, index: number) => Promise<void>;
    open: (page: Page, target: Locator) => Promise<void>;
    close: (page: Page, target: Locator) => Promise<void>;
  }>;

  const ways: Readonly<Record<string, Way>> = {
    'a pointer that hovers': {
      hasTouch: false,
      open: (_, target) => target.hover(),
      close: (page) => page.mouse.move(0, 0),
    },
    // The focus starts at the element before the FAB, and Tab moves it to the
    // FAB, then on.
    'the keyboard': {
      hasTouch: false,
      prepare: (page, index) =>
        (index === 0
          ? page.locator('.variant:not(.entry-row) mx-fab').last()
          : page.locator(ENTRY_FABS).nth(index - 1)
        ).evaluate((element) => {
          (element as HTMLElement).focus();
        }),
      open: (page) => page.keyboard.press('Tab'),
      close: (page) => page.keyboard.press('Tab'),
    },
    touch: {
      hasTouch: true,
      open: (_, target) => target.tap(),
      close: (_, target) => target.tap(),
    },
    'a pen that hovers': {
      hasTouch: false,
      onlyIn: 'chromium',
      open: (page, target) => movePen(page, target, ['over']),
      close: (page, target) => movePen(page, target, ['away']),
    },
    // Chromium's pen doesn't leave after it lifts, so it moves away, as a pen
    // that can't hover leaves.
    "a pen that can't hover": {
      hasTouch: false,
      onlyIn: 'chromium',
      open: (page, target) => movePen(page, target, ['press', 'away']),
      close: (page, target) => movePen(page, target, ['press', 'away']),
    },
  };

  const edges = ([left, top, width, height]: Box) => [
    left,
    top,
    left + width,
    top + height,
  ];
  const isSame = (a: readonly number[], b: readonly number[]) =>
    a.every((value, at) => Math.abs(value - b[at]!) <= 0.5);

  /** The edges that stay, by the side that the label opens to. */
  const STAYING = {
    right: { left: 0, top: 1 },
    left: { right: 2, top: 1 },
    down: { left: 0, top: 1 },
  } as const;

  for (const [
    way,
    { hasTouch, onlyIn, prepare, open, close },
  ] of Object.entries(ways)) {
    it.runIf(!onlyIn || onlyIn === ENGINE)(
      `should open each FAB to its side, its icon still and nothing else moving, and close it, by ${way}`,
      async () => {
        const page = await openComponents(1280, {
          path: 'material-x/components/extended-fab/#variants',
          hasTouch,
        });

        try {
          await page.evaluate(() => document.fonts.ready);
          await page.locator('.entry-row').scrollIntoViewIfNeeded();
          const results = [];

          for (const [index, side] of (
            ['right', 'left', 'down'] as const
          ).entries()) {
            const target = page.locator(ENTRY_FABS).nth(index);
            // oxlint-disable-next-line no-await-in-loop -- one FAB at a time
            await prepare?.(page, index);
            // oxlint-disable-next-line no-await-in-loop -- read after it settles
            await settle(page, index, 'closed');
            // oxlint-disable-next-line no-await-in-loop -- read in order
            const before = await read(page, index);
            // oxlint-disable-next-line no-await-in-loop -- read in order
            const stop = await watch(page, index);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await open(page, target);
            // oxlint-disable-next-line no-await-in-loop -- read after it settles
            await settle(page, index, 'open');
            // oxlint-disable-next-line no-await-in-loop -- read in order
            const frames = await stop();
            // oxlint-disable-next-line no-await-in-loop -- read in order
            const opened = await read(page, index);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await close(page, target);
            // oxlint-disable-next-line no-await-in-loop -- read after it settles
            await settle(page, index, 'closed');
            // oxlint-disable-next-line no-await-in-loop -- read in order
            const after = await read(page, index);
            const staying = Object.values(STAYING[side]);
            const [width, height] = [2, 3].map(
              (at) => opened.box[at]! - before.box[at]!,
            );

            results.push({
              side,
              extended: listExtended(before, opened, after),
              grows:
                side === 'down'
                  ? height! >= 24 && Math.abs(width!) <= 0.5
                  : width! >= 24 && Math.abs(height!) <= 0.5,
              staysAtItsEdges: [opened.box, ...frames].every((box) => {
                const at = box.length === 4 ? edges(box as Box) : box;
                return staying.every(
                  (edge) =>
                    Math.abs(at[edge] - edges(before.box)[edge]!) <= 0.5,
                );
              }),
              iconDrift:
                Math.max(
                  Math.hypot(
                    opened.icon[0] - before.icon[0],
                    opened.icon[1] - before.icon[1],
                  ),
                  ...frames.map((frame) => frame[4]!),
                ) <= 0.5,
              framesWhileOpening: frames.length > 2,
              labelDrawn: opened.label[2] > 0 && opened.label[3] > 0,
              othersStill:
                isSame(before.others.flat(), opened.others.flat()) &&
                isSame(before.others.flat(), after.others.flat()),
              closesAgain: isSame(before.box, after.box),
            });
          }

          expect(
            results,
            `\`extended\` at each reading: ${results
              .map(({ side, extended }) => `${side}: ${extended}`)
              .join('; ')}`,
          ).toEqual(
            (['right', 'left', 'down'] as const).map((side) => ({
              side,
              extended: 'closed, open, closed',
              grows: true,
              staysAtItsEdges: true,
              iconDrift: true,
              framesWhileOpening: true,
              labelDrawn: true,
              othersStill: true,
              closesAgain: true,
            })),
          );
        } finally {
          await page.context().close();
        }
      },
      60_000,
    );
  }

  /**
   * The ways in which a mouse comes to a release over a FAB, in order: `beside`
   * presses beside the FAB and moves onto it, `slip` presses on it, moves off
   * and back, and `outside` presses on it, moves off and releases outside it,
   * then presses beside it and moves onto it.
   */
  const RELEASES = ['beside', 'slip', 'outside'] as const;

  it('should open each FAB after a mouse is released over it, by a press beside it, a press on it that slips off and back, and a press on it released outside, and close it after the mouse leaves, with a click between', async () => {
    const page = await openComponents(1280, {
      path: 'material-x/components/extended-fab/#variants',
      hasTouch: false,
    });

    try {
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.entry-row').scrollIntoViewIfNeeded();

      for (const [index, side] of (
        ['right', 'left', 'down'] as const
      ).entries()) {
        const target = page.locator(ENTRY_FABS).nth(index);
        // oxlint-disable-next-line no-await-in-loop -- one FAB at a time
        const { x, y, width, height } = (await target
          .locator('[part="impl"]')
          .boundingBox())!;
        const center = { x: x + width / 2, y: y + height / 2 };
        const beside = { x: center.x, y: y - 12 };
        const moveTo = (point: Readonly<{ x: number; y: number }>) =>
          page.mouse.move(point.x, point.y, { steps: 5 });
        /** Waits for the FAB to settle, then reads it. */
        const readSettled = async (expected: Extended) => {
          await settle(page, index, expected);
          return await read(page, index);
        };
        const click = async () => {
          await page.mouse.down();
          await page.mouse.up();
          return await readSettled('open');
        };
        const leave = async () => {
          await page.mouse.move(0, 0, { steps: 5 });
          return await readSettled('closed');
        };
        /** Brings the mouse onto the FAB with its button held, by `way`. */
        const holdOver = async (way: (typeof RELEASES)[number]) => {
          if (way === 'beside') {
            await moveTo(beside);
            await page.mouse.down();
          } else {
            await moveTo(center);
            await page.mouse.down();
            await moveTo(beside);

            if (way === 'outside') {
              await page.mouse.up();
              await page.mouse.down();
            }
          }

          await moveTo(center);
        };

        // oxlint-disable-next-line no-await-in-loop -- one FAB at a time
        const before = await readSettled('closed');
        // oxlint-disable-next-line no-await-in-loop -- read in order
        const pressedBeside = await page.evaluate(
          ([selector, at, point]) =>
            !document
              .querySelectorAll(selector)
              [at]!.contains(document.elementFromPoint(point.x, point.y)),
          [ENTRY_FABS, index, beside] as const,
        );
        const staying = Object.values(STAYING[side]);
        /** The FAB is closed as it was before, and nothing else has moved. */
        const isClosed = ({ box, others }: Reading) =>
          isSame(box, before.box) &&
          isSame(others.flat(), before.others.flat());

        for (const way of RELEASES) {
          // oxlint-disable-next-line no-await-in-loop -- one move at a time
          await holdOver(way);
          // oxlint-disable-next-line no-await-in-loop -- let it settle, unread
          await settle(page, index, 'closed');
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const stop = await watch(page, index);
          // oxlint-disable-next-line no-await-in-loop -- one move at a time
          await page.mouse.up();
          // oxlint-disable-next-line no-await-in-loop -- read after it settles
          const released = await readSettled('open');
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const frames = await stop();
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const clicked = await click();
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const left = await leave();
          // oxlint-disable-next-line no-await-in-loop -- one move at a time
          await moveTo(center);
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const clickedAgain = await click();
          // oxlint-disable-next-line no-await-in-loop -- read in order
          const leftAgain = await leave();
          const [grownWidth, grownHeight] = [2, 3].map(
            (at) => released.box[at]! - before.box[at]!,
          );
          /** The FAB is open as it is after the release. */
          const isOpen = ({ box, icon, label, others }: Reading) =>
            isSame(box, released.box) &&
            isSame(icon, before.icon) &&
            label[2] > 0 &&
            label[3] > 0 &&
            isSame(others.flat(), before.others.flat());

          const extended = listExtended(
            before,
            released,
            clicked,
            left,
            clickedAgain,
            leftAgain,
          );

          // Compared here, because a FAB that doesn't open or close costs each
          // of these readings the whole wait.
          expect(
            {
              side,
              way,
              extended,
              pressedBeside,
              grows:
                side === 'down'
                  ? grownHeight! >= 24 && Math.abs(grownWidth!) <= 0.5
                  : grownWidth! >= 24 && Math.abs(grownHeight!) <= 0.5,
              staysAtItsEdges: [released.box, ...frames].every((box) => {
                const at = box.length === 4 ? edges(box as Box) : box;
                return staying.every(
                  (edge) =>
                    Math.abs(at[edge] - edges(before.box)[edge]!) <= 0.5,
                );
              }),
              iconDrift:
                Math.max(
                  Math.hypot(
                    released.icon[0] - before.icon[0],
                    released.icon[1] - before.icon[1],
                  ),
                  ...frames.map((frame) => frame[4]!),
                ) <= 0.5,
              openAfterRelease: isOpen(released),
              openAfterClick: isOpen(clicked),
              closedAfterLeaving: isClosed(left),
              openAfterHoverAndClick: isOpen(clickedAgain),
              closedAfterLeavingAgain: isClosed(leftAgain),
            },
            `\`extended\` at each reading: ${extended}`,
          ).toEqual({
            side,
            way,
            extended: 'closed, open, open, closed, open, closed',
            pressedBeside: true,
            grows: true,
            staysAtItsEdges: true,
            iconDrift: true,
            openAfterRelease: true,
            openAfterClick: true,
            closedAfterLeaving: true,
            openAfterHoverAndClick: true,
            closedAfterLeavingAgain: true,
          });
        }
      }
    } finally {
      await page.context().close();
    }
  }, 120_000);

  it('should draw each FAB whole in its instance, and give it the pointer at its center, when the page is laid out before the content of the vertical one arrives (#1088)', async () => {
    const rest = Promise.withResolvers<null>();
    const parts = await serveSite(DIST, undefined, {
      splitPage: (html) =>
        [...html.matchAll(/<[^<>]*writing-mode: vertical-rl[^<>]*>/gu)].map(
          ({ index, 0: tag }) => index + tag.length,
        ),
      pause: async (part) => {
        if (part === 0) {
          await rest.promise;
        }
      },
    });
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });

    try {
      await page.goto(
        `${parts.url}material-x/components/extended-fab/#variants`,
        {
          waitUntil: 'commit',
        },
      );
      await page.waitForSelector('[style*="vertical-rl"]', {
        state: 'attached',
      });

      // Reading the box makes the engine lay the page out.
      const early = await page.evaluate(() => {
        const context = document.querySelector('[style*="vertical-rl"]')!;
        const { height } = context.parentElement!.getBoundingClientRect();

        return { isDrawn: height > 0, fabs: context.children.length };
      });

      expect(early).toEqual({ isDrawn: true, fabs: 0 });

      rest.resolve(null);
      await page.waitForFunction(() => customElements.get('mx-fab'));
      await waitForFonts(page);
      await page.locator('.entry-row').scrollIntoViewIfNeeded();

      const fabs = await page.evaluate(
        (selector) =>
          [...document.querySelectorAll(selector)].map((fab) => {
            const box = fab
              .shadowRoot!.querySelector('[part="impl"]')!
              .getBoundingClientRect();
            const area = fab
              .closest('.variant-instance')!
              .getBoundingClientRect();

            return {
              width: box.width,
              isWhole:
                box.left >= area.left &&
                box.right <= area.right &&
                box.top >= area.top &&
                box.bottom <= area.bottom,
              takesPointer:
                document
                  .elementFromPoint(
                    box.left + box.width / 2,
                    box.top + box.height / 2,
                  )
                  ?.closest('mx-fab') === fab,
            };
          }),
        ENTRY_FABS,
      );

      expect(fabs).toEqual(
        ['right', 'left', 'down'].map(() => ({
          width: 56,
          isWhole: true,
          takesPointer: true,
        })),
      );
    } finally {
      rest.resolve(null);
      await Promise.all([page.context().close(), parts.close()]);
    }
  });
});

describe("#851: a component page's tables fit from 600px", () => {
  const PATHS = [
    'material-x/components/buttons/',
    'material-x/components/lists/',
    'material-x/components/progress-indicators/',
  ];

  type Cell = Readonly<{
    text: string;
    /** An import line, a token table's cell, or an element's tag. */
    kind: 'path' | 'token' | 'tag';
    /** The indexes in `text` at which a line starts after the first. */
    breaks: number[];
    /** What a selection of the whole `<code>` copies. */
    copied: string;
    /** The copy button's full name, on a token's name. */
    token: string | null;
    /** Whether the copy button is on the line of the text's last letter. */
    buttonOnLastLine: boolean | null;
  }>;

  type Reading = Readonly<{
    /** Each table's overflow of its area, and its width less its area's. */
    tables: Array<Readonly<{ overflow: number; wider: number }>>;
    cells: Cell[];
    /** What a press on the first copy button of a broken name puts on the clipboard. */
    pressed: Readonly<{ token: string; copied: string }> | null;
  }>;

  /** Reads the tables of `path`'s page in `page`. */
  async function readTables(page: Page, path: string): Promise<Reading> {
    // The address shows the token tables (`repo:RD-190`).
    await load(page, `${path}#tokens`);
    await page.evaluate(() => {
      const copied: string[] = [];
      Object.defineProperty(window, '__copied', { value: copied });
      navigator.clipboard.writeText = (value: string) => {
        copied.push(value);
        return Promise.resolve();
      };
    });
    const reading = await page.evaluate(() => {
      const range = document.createRange();
      const selection = getSelection()!;
      const areas = [
        ...document.querySelectorAll<HTMLElement>(
          '.component-page .table-scroll',
        ),
      ];
      const cells = [
        ...document.querySelectorAll<HTMLElement>(
          '.component-page .table-scroll td code',
        ),
      ].map((code) => {
        const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
        const breaks: number[] = [];
        let text = '';
        let top: number | null = null;
        let last: DOMRect | undefined;

        for (
          let node = walker.nextNode() as Text | null;
          node;
          node = walker.nextNode() as Text | null
        ) {
          for (let index = 0; index < node.length; index += 1) {
            range.setStart(node, index);
            range.setEnd(node, index + 1);
            const [rect] = range.getClientRects();

            // A space at a break is collapsed to no width, at either line.
            if (rect && rect.width > 0) {
              if (top !== null && rect.top >= top + rect.height / 2) {
                breaks.push(text.length);
              }

              ({ top } = rect);
              last = rect;
            }

            text += node.data[index];
          }
        }

        selection.selectAllChildren(code);
        const copied = selection.toString();
        const button = code.querySelector<HTMLElement>('.copy-token');
        let buttonOnLastLine: boolean | null = null;

        if (button && last) {
          const box = button.getBoundingClientRect();
          const middle = (box.top + box.bottom) / 2;
          buttonOnLastLine =
            middle >= last.top &&
            middle <= last.bottom &&
            box.left >= last.right - 1;
        }

        return {
          text,
          kind: code.classList.contains('component-import')
            ? ('path' as const)
            : code.closest('.token-table')
              ? ('token' as const)
              : ('tag' as const),
          breaks,
          copied,
          token: button?.dataset['token'] ?? null,
          buttonOnLastLine,
        };
      });
      selection.removeAllRanges();

      return {
        tables: areas.map((area) => ({
          overflow: area.scrollWidth - area.clientWidth,
          wider: Math.ceil(
            area.querySelector('table')!.getBoundingClientRect().width -
              area.clientWidth,
          ),
        })),
        cells,
      };
    });
    const broken = reading.cells.find(
      ({ token, breaks }) => token && breaks.length > 0,
    );

    if (!broken) {
      return { ...reading, pressed: null };
    }

    await page
      .getByRole('button', { name: `Copy ${broken.token}`, exact: true })
      .click();

    return {
      ...reading,
      pressed: {
        token: broken.token!,
        copied: await page.evaluate(() =>
          (window as unknown as { __copied: string[] }).__copied.join(),
        ),
      },
    };
  }

  const readings = new Map<number, Promise<Map<string, Reading>>>();

  /** The three pages' readings at `width`, read once. */
  function readAt(width: number): Promise<Map<string, Reading>> {
    let reading = readings.get(width);

    if (!reading) {
      reading = (async () => {
        const page = await openComponents(width);
        const result = new Map<string, Reading>();

        try {
          for (const path of PATHS) {
            // oxlint-disable-next-line no-await-in-loop -- one page at a time
            result.set(path, await readTables(page, path));
          }
        } finally {
          await page.context().close();
        }

        return result;
      })();
      readings.set(width, reading);
    }

    return reading;
  }

  /** Whether a line may start at `at` in `text`, by #851 property 2. */
  function isAllowedBreak({ text, kind }: Cell, at: number) {
    const before = text[at - 1];

    if (before === ' ' || before === '-') {
      return true;
    }

    return kind === 'path'
      ? before === '/'
      : kind === 'token' &&
          before === '.' &&
          /\bmd(?:\.[\w-]+)*\.$/u.test(text.slice(0, at));
  }

  for (const width of [600, 840, 1280]) {
    it(`should keep each table inside its area at ${width}px`, async () => {
      const wide = [...(await readAt(width))].flatMap(([path, { tables }]) =>
        tables.flatMap(({ overflow, wider }, index) =>
          overflow > 0 || wider > 0 ? [{ path, index, overflow, wider }] : [],
        ),
      );

      expect(wide).toEqual([]);
    }, 120_000);

    it(`should break a cell's line only at a space, after a hyphen, after a dot of a name or a slash of a path at ${width}px`, async () => {
      const cells = [...(await readAt(width))].flatMap(([path, reading]) =>
        reading.cells.map((cell) => ({ path, cell })),
      );
      const wrong = cells.flatMap(({ path, cell }) =>
        cell.breaks
          .filter((at) => !isAllowedBreak(cell, at))
          .map((at) => [path, cell.text.slice(0, at), cell.text.slice(at)]),
      );

      expect(wrong).toEqual([]);
      // The tables have lines to break at each width.
      expect(
        cells.filter(({ cell }) => cell.breaks.length > 0).length,
      ).toBeGreaterThan(0);
    }, 120_000);

    it(`should copy each cell's text with no added character at ${width}px`, async () => {
      const read = await readAt(width);
      const added = [...read].flatMap(([path, { cells }]) =>
        cells
          .filter(({ text, kind, copied, token }) => {
            if (token) {
              return copied !== token;
            }

            return kind === 'path'
              ? !/^import '\S+';$/u.test(copied)
              : copied !== text || /\bmd(?:\.[\w-]+)*\.\s/u.test(copied);
          })
          .map(({ copied }) => [path, copied]),
      );
      const { pressed } = read.get(PATHS[0]!)!;

      expect(added).toEqual([]);
      expect(pressed).not.toBeNull();
      expect(pressed!.copied).toBe(pressed!.token);
    }, 120_000);

    it(`should keep each copy button on the line of its name's last part at ${width}px`, async () => {
      const names = [...(await readAt(width))].flatMap(([path, { cells }]) =>
        cells
          .filter(({ token }) => token)
          .map(({ text, breaks, buttonOnLastLine }) => ({
            path,
            text,
            broken: breaks.length > 0,
            buttonOnLastLine,
          })),
      );

      expect(names.filter(({ buttonOnLastLine }) => !buttonOnLastLine)).toEqual(
        [],
      );
      expect(names.filter(({ broken }) => broken).length).toBeGreaterThan(0);
    }, 120_000);
  }
});

describe("#1079: the token tables' color samples", () => {
  const PATHS = [
    'material-x/components/loading-indicator/',
    'material-x/components/progress-indicators/',
  ];

  /** `path`'s page at `width`, which shows its token tables. */
  const openTokens = (path: string, width: number): Promise<Page> =>
    openComponents(width, { path: `${path}#tokens` });

  /** The spec page that has the same path. */
  const openSpec = async (path: string): Promise<Page> => {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });
    await page.goto(
      `${server.url}${path.replace('/components/', '/spec/components/')}`,
    );

    return page;
  };

  /** The box and the corners of each sample of the token tables. */
  const readSamples = (page: Page): Promise<string[]> =>
    page.locator('.token-table .color-sample').evaluateAll((samples) =>
      samples.map((sample) => {
        const { width, height } = sample.getBoundingClientRect();

        return `${width}x${height}, ${getComputedStyle(sample).borderRadius}`;
      }),
    );

  /** The box of each row of the token tables, from its table's corner. */
  const readRows = (page: Page): Promise<number[][]> =>
    page.locator('.token-table tr').evaluateAll((rows) =>
      rows.map((row) => {
        const { x, y, width, height } = row.getBoundingClientRect();
        const table = row.closest('table')!.getBoundingClientRect();

        return [x - table.x, y - table.y, width, height];
      }),
    );

  /** What a component page's styles could give the popup's seeds. */
  const readSeeds = (page: Page): Promise<string[]> =>
    page.locator('#picker .swatch').evaluateAll((seeds) =>
      seeds.map((seed) => {
        const { border, backgroundColor } = getComputedStyle(seed);

        return `${border}, ${backgroundColor}`;
      }),
    );

  for (const path of PATHS) {
    for (const width of [360, 1280]) {
      it(`should draw each sample of /${path} as a rounded square of 20px at ${width}px, before the color popup opens and after`, async () => {
        const page = await openTokens(path, width);

        try {
          const before = await readSamples(page);
          await openPicker(page);
          const after = await readSamples(page);

          expect(before.length).toBeGreaterThan(0);
          expect({
            before: new Set(before),
            after: new Set(after),
          }).toEqual({
            before: new Set(['20x20, 6px']),
            after: new Set(['20x20, 6px']),
          });
        } finally {
          await page.context().close();
        }
      });

      it(`should keep the box of each row of /${path}'s token tables at ${width}px when the color popup opens`, async () => {
        const page = await openTokens(path, width);

        try {
          const before = await readRows(page);
          await openPicker(page);

          expect(before.length).toBeGreaterThan(0);
          await expect(readRows(page)).resolves.toEqual(before);
        } finally {
          await page.context().close();
        }
      });
    }

    it(`should draw the popup's seeds on /${path} with the border and the background that they have on its spec page`, async () => {
      const [page, specPage] = await Promise.all([
        openTokens(path, 1280),
        openSpec(path),
      ]);

      try {
        await Promise.all([openPicker(page), openPicker(specPage)]);
        const seeds = await readSeeds(page);

        expect(seeds).toHaveLength(SEEDS.length);
        expect(seeds).toEqual(await readSeeds(specPage));
      } finally {
        await Promise.all([page.context().close(), specPage.context().close()]);
      }
    });
  }
});
