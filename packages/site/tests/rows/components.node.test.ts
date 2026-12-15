/**
 * The Components page and the component pages (`repo:RD-172`): rows CP1 to
 * CP5, CC1 to CC12, CS1, CG1 and CG2 of
 * `.plan/site-components-1/site-components-plan.md`, read from the built
 * site, from the site built with the roadmap's fixture and from functions of
 * the build, in the engine of the project.
 */
import { execFileSync } from 'node:child_process';
import { access, readdir, readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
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
import { hasPage, tilePath, tileTarget } from '../../src/components/pages.ts';
import {
  readDeclaredElements,
  readStatuses,
} from '../../src/components/status.ts';
import {
  joinRoadmap,
  readEntries,
  readReading,
} from '../../src/roadmap/roadmap.ts';
import { readCopy } from '../../src/spec/copy.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { DIST, ENGINE, launchBrowser, openPage } from '../support/site.ts';
import { compareWithUpgraded } from '../support/snapshot.ts';
import {
  attribute,
  COPY,
  type Element as Element5,
  find,
  findAll,
  hasClass,
  textOf,
} from '../support/spec.ts';

const SITE = resolve(import.meta.dirname, '../..');
const MATERIAL_X = resolve(SITE, '../material-x');
const MANIFEST = resolve(MATERIAL_X, 'custom-elements.json');
const FIXTURE_DIST = resolve(SITE, 'tests/fixture/dist/roadmap');
const REPOSITORY = 'https://github.com/ausginer/material-x';
const BASE = '/material-x/';
const BUTTONS = 'components/buttons';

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
const states = readStatuses(copy.components, roadmap, declared);
const withPage = states.filter(hasPage);
const nameOf = (address: string) => address.slice(address.lastIndexOf('/') + 1);
const [index, fixtureIndex, buttons] = await Promise.all([
  readPage('components'),
  readPage('components', FIXTURE_DIST),
  readPage(BUTTONS),
]);
const pages = new Map(
  await Promise.all(
    withPage.map(
      async ({ address }) => [address, await readPage(address)] as const,
    ),
  ),
);

const text = (node: Element5) => textOf(node).replaceAll(/\s+/gu, ' ').trim();
const byClass = (node: DefaultTreeAdapterMap['parentNode'], name: string) =>
  findAll(node, (element) => hasClass(element, name));

/** Each tile under `node`, as the page draws it. */
function readTiles(node: DefaultTreeAdapterMap['parentNode']) {
  return byClass(node, 'tile').map((tile) => {
    const status = byClass(tile, 'tile-status')[0]!;
    const code = find(status, ({ tagName }) => tagName === 'code');
    const tag = code ? text(code) : null;

    return {
      name: text(byClass(tile, 'tile-name')[0]!),
      status: text(status)
        .slice(0, tag ? -tag.length : undefined)
        .trim(),
      tag,
      glyph: attribute(byClass(tile, 'glyph')[0]!, 'data-status'),
      href: attribute(tile, 'href'),
      preview: byClass(tile, 'tile-preview')[0]!,
    };
  });
}

const STATUS_TITLES = {
  available: 'Available',
  'in-progress': 'In progress',
  planned: 'Planned',
  'not-started': 'Not started',
} as const;

describe('CP1: tiles', () => {
  it("should draw the copy's groups in order, each with its count of available components", () => {
    const groups = [...Map.groupBy(states, ({ group }) => group)];

    expect(
      byClass(index, 'components-group').map((section) =>
        text(find(section, ({ tagName }) => tagName === 'h2')!),
      ),
    ).toEqual(
      groups.map(
        ([group, members]) =>
          `${group} ${members.filter(({ status }) => status === 'available').length} of ${members.length} available`,
      ),
    );
  });

  it("should draw a tile for each of the 36 components in the copy's order, with its glyph, name, status and first element", () => {
    expect(states).toHaveLength(36);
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

describe('CP2: where a tile leads', () => {
  const tiles = readTiles(index);

  it('should lead each tile of a component with a page to that page, and each other one to its spec page, which exist', async () => {
    expect(tiles.map(({ href }) => href)).toEqual(
      states.map((state) => `${BASE}${tilePath(state, states)}`),
    );
    await Promise.all(
      tiles.map(({ href }) =>
        access(resolve(DIST, href!.slice(BASE.length), 'index.html')),
      ),
    );
  });

  it('should lead Segmented buttons to /components/button-groups/', () => {
    expect(tiles.find(({ name }) => name === 'Segmented buttons')?.href).toBe(
      `${BASE}components/button-groups/`,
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

/** `/components/` at `width`, with its elements defined. */
async function openComponents(
  width: number,
  { javaScriptEnabled = true, path = 'components/' } = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
  });
  await page.goto(`${server.url}${path}`);

  if (javaScriptEnabled) {
    await page.waitForFunction(
      () =>
        customElements.get('mx-link-card') &&
        customElements.get('mx-connected-button-group') &&
        customElements.get('mx-link-tabs'),
    );
  }

  return page;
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
      states.map((state) => {
        const target = tileTarget(state, states);

        return hasPage(target)
          ? { inert: true, placeholder: undefined }
          : { inert: false, placeholder: COMPONENT_ICONS[state.address] };
      }),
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
        .locator(`.tile[href="${BASE}${BUTTONS}/"] .tile-preview`)
        .boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForURL(`${server.url}components/buttons/`);
    } finally {
      await page.context().close();
    }
  });
});

describe('CP4: the filter', () => {
  /** The shown tiles' names and the shown groups' count. */
  function readShown(page: Page) {
    return page.evaluate(() => ({
      tiles: [...document.querySelectorAll<HTMLElement>('.tiles > li')]
        .filter((item) => item.checkVisibility())
        .map((item) => item.dataset['status']),
      groups: [
        ...document.querySelectorAll<HTMLElement>('.components-group'),
      ].filter((group) => group.checkVisibility()).length,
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
          ['all', 36],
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

  it('should show only the tiles that are not started and their groups, then every tile again', async () => {
    const page = await openComponents(1280);
    const notStarted = states.filter(({ status }) => status === 'not-started');

    try {
      await page.getByRole('switch', { name: /^Not started/u }).click();
      await expect(readShown(page)).resolves.toEqual({
        tiles: notStarted.map(() => 'not-started'),
        groups: new Set(notStarted.map(({ group }) => group)).size,
      });

      await page.getByRole('switch', { name: /^All/u }).click();
      await expect(readShown(page)).resolves.toEqual({
        tiles: states.map(({ status }) => status),
        groups: new Set(states.map(({ group }) => group)).size,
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
  it('should build a page for each component with a page, and no other route under /components/', async () => {
    const files = await readdir(resolve(DIST, 'components'), {
      recursive: true,
    });
    const built = files
      .filter((file) => file.endsWith('index.html'))
      .map((file) => `components/${file}`.replace(/\/?index\.html$/u, ''))
      .sort();

    expect(built).toEqual(
      ['components', ...withPage.map(({ address }) => address)].sort(),
    );
    expect(withPage).toHaveLength(27);
  });

  it('should give no page to a component that a fixture mapping gives no element, and lead its tile to its spec page', () => {
    const { [BUTTONS]: _, ...mapping } = COMPONENT_ELEMENTS;
    const fixture = readStatuses(copy.components, roadmap, declared, mapping);
    const fixtureButtons = fixture.find(({ address }) => address === BUTTONS)!;

    expect(hasPage(fixtureButtons)).toBe(false);
    expect(tilePath(fixtureButtons, fixture)).toBe(`spec/${BUTTONS}/`);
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
      'spec-link': `${BASE}spec/components/buttons/`,
      'spec-markdown-link': `${BASE}spec/components/buttons.md`,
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

  it('should select Tokens once the page scrolls to it', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS}/` });

    try {
      await page.locator('#tokens').scrollIntoViewIfNeeded();
      await page.evaluate(() => {
        document.querySelector('#tokens')!.scrollIntoView();
      });
      await expect
        .poll(() =>
          page.evaluate(() =>
            [
              ...document.querySelectorAll<HTMLElement & { selected: boolean }>(
                '.section-bar mx-link-tab',
              ),
            ]
              .filter((tab) => tab.selected)
              .map((tab) => [
                tab.textContent.trim(),
                tab.getAttribute('aria-current'),
              ]),
          ),
        )
        .toEqual([['Tokens', 'true']]);
    } finally {
      await page.context().close();
    }
  });

  it('should hold each tab as a link with its href, with scripts disabled', async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS}/`,
      javaScriptEnabled: false,
    });

    try {
      await expect(
        page.evaluate(() =>
          [...document.querySelectorAll('.section-bar mx-link-tab')].map(
            (tab) => tab.shadowRoot?.querySelector('a')?.getAttribute('href'),
          ),
        ),
      ).resolves.toEqual([
        '#playground',
        '#variants',
        '#tokens',
        '#accessibility',
      ]);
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
          findAll(group, ({ tagName }) => tagName === 'mx-switch-button').map(
            text,
          ),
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

describe('CC5: controls from the manifest', () => {
  const button = declarations.get('mx-button')!;
  const { entry } = entries.get('buttons')!;

  it("should draw a control for each attribute of mx-button that is a union or a boolean, less the entry's, the absence first", () => {
    const expected = button.attributes
      .filter(
        ({ name, type }) =>
          !entry.omitted?.includes(name) &&
          (type === 'boolean' || type.startsWith('"')),
      )
      .map(({ name, type }) => [
        name,
        type === 'boolean'
          ? null
          : [
              entry.absences?.[name] ?? 'Default',
              ...type
                .split('|')
                .map(
                  (literal) =>
                    literal.slice(1, 2).toUpperCase() + literal.slice(2, -1),
                ),
            ],
      ]);

    expect(readControlsOf(buttons)).toEqual(expected);
    expect(expected.map(([name]) => name)).toEqual([
      'color',
      'size',
      'shape',
      'disabled',
    ]);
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
    const color = readControls(fixture, entry.omitted, entry.absences).find(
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

  it('should set color="tonal", remove it, and set disabled on the subject and in the code', async () => {
    const page = await openComponents(1280, { path: `${BUTTONS}/` });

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
    const page = await openComponents(1280, { path: `${BUTTONS}/` });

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
      path: `${BUTTONS}/`,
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
  it('should draw a row for each controlled attribute with a choice, one labelled instance for each choice, its absence included', () => {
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
      ['Size', ['Small', 'Xsmall', 'Medium', 'Large', 'Xlarge']],
      ['Shape', ['Default', 'Round', 'Square']],
    ]);
    expect(rows[0]!.instances.map(({ attribute: attrs }) => attrs)).toEqual([
      ['size=medium'],
      ['size=medium', 'color=outlined'],
      ['size=medium', 'color=elevated'],
      ['size=medium', 'color=text'],
      ['size=medium', 'color=tonal'],
    ]);
    expect(rows[1]!.instances[0]!.attribute).toEqual([]);
  });
});

describe('CC8: tokens', () => {
  it("should hold each set's tokens as tproc's store gives them, with full names, values and resolved values", async () => {
    const { default: store } = await import('@ydinjs/tproc/store/index.js');

    for (const set of entries.get('buttons')!.entry.tokenSets) {
      const table = byClass(buttons, 'token-set').find((each) =>
        text(find(each, ({ tagName }) => tagName === 'h3')!).endsWith(set),
      )!;
      const rows = findAll(
        find(table, ({ tagName }) => tagName === 'tbody')!,
        ({ tagName }) => tagName === 'tr',
      ).map((row) => findAll(row, ({ tagName }) => tagName === 'td').map(text));

      expect(rows.map(([name]) => name)).toEqual(
        store.getSet(set)!.tokens.map(({ tokenName }) => tokenName),
      );
      expect(rows.every((row) => row.length === 3 && row.every(Boolean))).toBe(
        true,
      );
    }
  });

  it("should draw a colour's swatch in its role's colour, in the light and the dark scheme", async () => {
    async function readSwatches(scheme: 'light' | 'dark') {
      const page = await openPage(browser, {
        viewport: { width: 1280, height: 900 },
        colorScheme: scheme,
      });

      try {
        await page.goto(`${server.url}${BUTTONS}/`);
        const swatches = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('.swatch')].map(
            (swatch) => {
              const role = swatch.nextElementSibling!.textContent.trim();
              const probe = document.createElement('span');
              probe.style.color = `var(--${role.replaceAll('.', '-')})`;
              document.body.append(probe);
              const expected = getComputedStyle(probe).color;
              probe.remove();

              return [getComputedStyle(swatch).backgroundColor, expected];
            },
          ),
        );

        return swatches;
      } finally {
        await page.context().close();
      }
    }

    for (const swatches of await Promise.all([
      readSwatches('light'),
      readSwatches('dark'),
    ])) {
      expect(swatches.length).toBeGreaterThan(0);
      expect(
        swatches.filter(([drawn, expected]) => drawn !== expected),
      ).toEqual([]);
    }
  });

  it("should copy each row's token's full name", async () => {
    const page = await openComponents(1280, { path: `${BUTTONS}/` });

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

describe('CC9: previous and next', () => {
  it("should lead each page's previous and next to its neighbours in the copy's order, and the ends to /components/", () => {
    const read = [...pages].map(([, document]) => [
      attribute(byClass(document, 'previous')[0]!, 'href'),
      attribute(byClass(document, 'next')[0]!, 'href'),
    ]);
    const path = (index: number) =>
      withPage[index]
        ? `${BASE}components/${nameOf(withPage[index].address)}/`
        : `${BASE}components/`;

    expect(read).toEqual(withPage.map((_, at) => [path(at - 1), path(at + 1)]));
  });
});

describe('CC10: the tree', () => {
  it('should list the components with a page under their groups, the current one current in an open group', () => {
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
        [...Map.groupBy(withPage, ({ group }) => group)].map(
          ([group, members]) => ({
            group,
            open: members.some((member) => member.address === address),
            links: members.map((member) => [
              `${BASE}components/${nameOf(member.address)}/`,
              member.address === address ? 'page' : null,
            ]),
          }),
        ),
      );
    }
  });

  it("should hold each of the tree's links as an <a> with its href, with scripts disabled", async () => {
    const page = await openComponents(1280, {
      path: `${BUTTONS}/`,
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

describe('CC11: the build refuses a mismatch', () => {
  const facts: ContentFacts = {
    pages: withPage,
    addresses: states.map(({ address }) => address),
    attributes: new Map(
      [...declarations].map(([tag, { attributes }]) => [
        tag,
        attributes.map(({ name }) => name),
      ]),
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
      checkContent(
        new Map([
          ...entries,
          [
            'carousel',
            {
              ...entries.get('buttons')!,
              file: 'src/components/content/carousel.ts',
            },
          ],
        ]),
        facts,
      );
    }).toThrow(
      'components/carousel has no page, and packages/site/src/components/content/carousel.ts is its content entry: remove it',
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

  it("should refuse a token set that tproc's store doesn't hold", () => {
    expect(() => {
      checkContent(changed({ tokenSets: ['fixture.set'] }), facts);
    }).toThrow(
      "components/buttons's content entry names the token set fixture.set, which tproc's store doesn't hold: change packages/site/src/components/content/buttons.ts",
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
      it(`should lay out /components/buttons/ ${layout} at ${width}px${off}`, async () => {
        const page = await openComponents(width, {
          path: `${BUTTONS}/`,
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
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('CS1: the status fact', () => {
  /** The spec page's _Material X_ fact: its text and its link. */
  async function readFact(address: string) {
    const document = await readPage(`spec/${address}`);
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
      `${BASE}components/buttons/`,
    ]);
  });

  it("should give Carousel's status as text with no link", async () => {
    const carousel = states.find(
      ({ address }) => address === 'components/carousel',
    )!;

    expect(carousel.status).not.toBe('available');
    await expect(readFact('components/carousel')).resolves.toEqual([
      STATUS_TITLES[carousel.status],
      null,
    ]);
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

  /** The differences of the page's own elements from the upgraded page. */
  async function comparePage(
    path: string,
    width: number,
    state: 'off' | 'held',
  ) {
    const [keys, { animations, boxes, images }] = await Promise.all([
      readPageKeys(path),
      compareWithUpgraded(browser, `${server.url}${path}`, state, {
        width,
        height: 900,
      }),
    ]);
    // A key is the host's, or one of the anchors in its root.
    const isPage = (key: string) => keys.includes(/^\S+ #\d+/u.exec(key)![0]);

    return {
      animations,
      boxes: boxes.filter(isPage),
      images: images.filter(isPage),
    };
  }

  for (const path of ['components/', `${BUTTONS}/`]) {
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

  it('should carry no script but the chrome and the components entry', async () => {
    const pages = await Promise.all(
      ['components', BUTTONS].map(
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
   * animation (`repo:RD-175` property 1), as its host, target and name. It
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
    const files = await readdir(DIST, { recursive: true });

    return files
      .filter((file) => file.endsWith('.html'))
      .map((file) =>
        file.endsWith('index.html')
          ? file.slice(0, -'index.html'.length)
          : file,
      )
      .sort();
  }

  /**
   * The animations that each page in `state` runs from its first frame until
   * two frames after its load event and, with scripts on, after every
   * material-x element is defined.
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
        const animations = await page.evaluate(async (held) => {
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

          if (!held) {
            while (isUndefined(document)) {
              // oxlint-disable-next-line no-await-in-loop -- each frame reads again
              await frame();
            }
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
  it('should find /components/buttons/ by a word of its summary, in the section Components', async () => {
    await expect(search('morph')).resolves.toContainEqual([
      `${BASE}components/buttons/`,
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
      results.filter(([href]) => href?.startsWith(`${BASE}components/`)),
    ).toEqual([]);
  });
});
