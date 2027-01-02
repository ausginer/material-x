/**
 * The rows of the code's syntax highlighting, SH1 to SH7 (`repo:RD-245`,
 * `.plan/site-highlight-1/site-highlight-plan.md`), read from the built files
 * and in the engine of the project. That _Copy as Markdown_ copies the `.md`
 * file's text, before and after _Markdown_ is chosen, is SP8's.
 */
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'parse5';
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import type { BundledLanguage } from 'shiki';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import '../support/require-build.ts';
import { highlight, highlightPlayground } from '../../src/code/highlight.ts';
import {
  FRAMEWORK_SNIPPETS,
  HERO_SNIPPETS,
  IMPORT_SNIPPETS,
  INSTALL_SNIPPETS,
  snippetText,
  THEME_SNIPPETS,
  USE_SNIPPETS,
} from '../../src/code/snippets.ts';
import { syntaxClass } from '../../src/code/syntax.ts';
import { readContentEntries } from '../../src/components/content.ts';
import {
  startTagParts,
  writeStartTag,
} from '../../src/components/start-tag.ts';
import { MATERIAL_X, PROJECTS } from '../../src/projects/projects.ts';
import type { Schemes } from '../../src/theme/schemes.ts';
import {
  schemeKey,
  STARTING_SEED,
  STARTING_VARIANT,
} from '../../src/theme/seeds.ts';
import { byClass, byTag, readPage } from '../support/home.ts';
import { SEARCH_TIMEOUT } from '../support/search.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  listPages,
  openPage,
  readBuiltFile,
  waitForChrome,
} from '../support/site.ts';
import {
  attribute,
  type Element,
  elementsOf,
  FIXTURE_DIST,
  hasClass,
  PAGES,
  readCopyPage,
  textOf,
} from '../support/spec.ts';

const SITE = resolve(import.meta.dirname, '../..');
const RAIL = 'components/navigation-rail';

/** The colors of each kind but `comment`, as `repo:RD-245` property 7 gives. */
const COLORS = {
  keyword: ['#724a9b', '#d3b4f9'],
  name: ['#2460a8', '#9dc7fe'],
  attribute: ['#8e4e00', '#f4b581'],
  string: ['#24732c', '#9bd69c'],
  constant: ['#9b3a4f', '#fda9b5'],
} as const;

/** The role that colors a comment. */
const COMMENT_ROLE = 'on-surface-variant';

/** The roles that a code block's surface has. */
const SURFACES = [
  'surface',
  'surface-container-low',
  'surface-container-lowest',
];

const CLASSES = [...Object.keys(COLORS), 'comment'].map(
  (kind) => `syntax-${kind}`,
);

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

const [content, schemes, home, getStarted] = await Promise.all([
  readContentEntries(resolve(SITE, 'src/components/content')),
  readBuiltFile('schemes.json').then((text) => JSON.parse(text) as Schemes),
  readPage('material-x/'),
  readPage('material-x/get-started/'),
]);

const channelsOf = (hex: string) =>
  [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

function toRGB(hex: string): string {
  return `rgb(${channelsOf(hex).join(', ')})`;
}

function luminance(hex: string): number {
  const [red, green, blue] = channelsOf(hex).map((channel) => {
    const value = channel / 255;

    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast ratio of two colors, each `#rrggbb`. */
function contrast(first: string, second: string): number {
  const [dark, light] = [luminance(first), luminance(second)].sort(
    (a, b) => a - b,
  ) as [number, number];

  return (light + 0.05) / (dark + 0.05);
}

async function open(
  path: string,
  options: BrowserContextOptions = {},
  { url }: SiteServer = server,
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 900 },
    ...options,
  });

  await page.goto(`${url}${path}`);
  await waitForChrome(page);
  return page;
}

const isToken = (element: Element) =>
  CLASSES.some((name) => hasClass(element, name));

/** The text of each code card's snippets in `page`, in order. */
const cardCodes = (page: typeof home) =>
  byClass(page, 'code-card')
    .flatMap((card) => byTag(card, 'pre'))
    .map((pre) => byTag(pre, 'code')[0]!);

describe('SH1: every code block is highlighted by the build', () => {
  it('should give each code block of the pages parts of the six kinds and no inline style', async () => {
    const paths = await listPages();
    const plain: string[] = [];
    const styled: string[] = [];
    const without: string[] = [];

    await Promise.all(
      paths.map(async (path) => {
        const page = parse(await readBuiltFile(path));
        const examples = new Set(
          [
            ...byClass(page, 'playground-instance'),
            ...byClass(page, 'variant-instance'),
          ].flatMap((instance) => [...elementsOf(instance)]),
        );
        const blocks = byTag(page, 'pre').filter(
          (pre) => !examples.has(pre) && textOf(pre) !== '',
        );

        if (blocks.length === 0) {
          without.push(path);
        }

        for (const block of blocks) {
          const elements = [...elementsOf(block)];

          if (!elements.some(isToken)) {
            plain.push(path);
          }

          if (
            [block, ...elements].some(
              (element) => attribute(element, 'style') !== undefined,
            )
          ) {
            styled.push(path);
          }
        }
      }),
    );

    expect({ plain, styled, without: without.sort() }).toEqual({
      plain: [],
      styled: [],
      without: [
        '404.html',
        'api/index.html',
        'material-x/components/index.html',
        'roadmap/index.html',
      ],
    });
  });

  it('should leave the code of a live example plain', async () => {
    const instance = byClass(
      await readPage('material-x/components/tabs/'),
      'playground-instance',
    )[0]!;
    const blocks = byTag(instance, 'pre');

    expect(blocks).not.toEqual([]);
    expect(blocks.flatMap((pre) => [...elementsOf(pre)])).toEqual([]);
  });
});

describe('#1367: a slow build', () => {
  it("should give a playground's markup the same HTML when each reading of the clock is 600 ms after the last one", async () => {
    const { markup } = content.get('button-groups')!.entry.playground;
    const expected = await highlightPlayground(markup);
    let now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => {
      now += 600;
      return now;
    });

    try {
      await expect(highlightPlayground(markup)).resolves.toBe(expected);
    } finally {
      clock.mockRestore();
    }
  });
});

describe('SH2: no highlighter in the browser', () => {
  it('should write no script that holds Shiki or a grammar', async () => {
    const files = (await readdir(DIST, { recursive: true })).filter(
      (file) => !file.startsWith('pagefind'),
    );
    const scripts = files.filter((file) => file.endsWith('.js'));
    const texts = await Promise.all(scripts.map(readBuiltFile));

    expect(scripts).not.toEqual([]);
    expect(
      scripts.filter((_, index) =>
        /shiki|scopeName|oniguruma|text\.html\.basic/iu.test(texts[index]!),
      ),
    ).toEqual([]);
    expect(files.filter((file) => file.endsWith('.wasm'))).toEqual([]);
  });
});

describe('SH3: each example by its language', () => {
  /** The kind and the text of each part of the code labeled `label`. */
  function readParts(label: string): string[] {
    const card = byClass(getStarted, 'code-card').find((each) =>
      byTag(each, 'mx-tab').some((tab) => textOf(tab).trim() === label),
    );
    const index = card
      ? byTag(card, 'mx-tab').findIndex((tab) => textOf(tab).trim() === label)
      : 0;
    const owner =
      card ??
      byClass(getStarted, 'code-card').find(
        (each) => textOf(byClass(each, 'code-label')[0] ?? each) === label,
      )!;

    return byTag(byTag(owner, 'pre')[index]!, 'span').map(
      (part) => `${attribute(part, 'class')}: ${textOf(part)}`,
    );
  }

  for (const [label, parts] of [
    ['HTML', ['syntax-name: mx-button', 'syntax-string: "tonal"']],
    ['JavaScript', ['syntax-keyword: import']],
    [
      'React',
      [
        'syntax-keyword: import',
        'syntax-comment: // The JSX types of the elements, for TypeScript',
        'syntax-name: mx-switch',
        'syntax-attribute: aria-label',
        'syntax-constant: false',
      ],
    ],
    [
      'Angular',
      [
        'syntax-attribute: template',
        'syntax-name: mx-switch',
        'syntax-attribute: aria-label',
        'syntax-string: "Notifications"',
      ],
    ],
    [
      'CSS',
      ['syntax-attribute: --md-sys-color-primary', 'syntax-constant: #3f6900'],
    ],
    ['From the repository', ['syntax-name: git', 'syntax-name: cd']],
    ['npm', ['syntax-name: npm', 'syntax-string: install']],
  ] as const) {
    it(`should highlight the ${label} example as its language`, () => {
      expect(readParts(label)).toEqual(expect.arrayContaining([...parts]));
    });
  }

  it("should highlight each of the Vue example's two files as its language", () => {
    const parts = readParts('Vue');
    const second = parts.indexOf('syntax-comment: <!-- Notifications.vue -->');

    expect(parts.slice(0, second)).toEqual(
      expect.arrayContaining([
        'syntax-comment: // vite.config.js',
        'syntax-keyword: import',
        "syntax-string: 'mx-'",
      ]),
    );
    expect(parts.slice(second)).toEqual(
      expect.arrayContaining([
        'syntax-keyword: import',
        'syntax-name: mx-switch',
        'syntax-attribute: @change',
      ]),
    );
  });

  for (const language of [undefined, 'text', 'no-such-language']) {
    it(`should refuse an example with the language ${language}, naming it`, async () => {
      await expect(
        highlight('mx-button {}', language as BundledLanguage),
      ).rejects.toThrow(
        `Shiki has no language ${language}, which this example names:\nmx-button {}`,
      );
    });
  }
});

describe('SH4: the text stays as it is', () => {
  it("should show each snippet's text on Home and Get started", () => {
    expect(cardCodes(home).map(textOf)).toEqual(HERO_SNIPPETS.map(snippetText));

    const [repository, ...others] = cardCodes(getStarted).map(textOf);

    expect(repository).toMatch(
      /^git clone \S+\ncd material-x\naube install\n[^\n]+\ncd \.\.\n\nmkdir my-app\ncd my-app\naube add [^\n]+$/u,
    );
    expect(others).toEqual(
      [
        ...INSTALL_SNIPPETS,
        ...IMPORT_SNIPPETS,
        ...USE_SNIPPETS,
        ...THEME_SNIPPETS,
        ...FRAMEWORK_SNIPPETS,
      ].map(snippetText),
    );
  });

  it("should show each playground's markup, with each start tag in an element of its own", async () => {
    const shown = await Promise.all(
      [...content].map(async ([name]) => {
        const page = await readPage(`material-x/components/${name}/`);
        const [block] = byClass(page, 'code-block');

        return [
          name,
          textOf(block!),
          byClass(block!, 'playground-tag').every((tag) =>
            /^<[\w-]+[^<]*>$/u.test(textOf(tag)),
          ),
        ];
      }),
    );

    expect(shown).toEqual(
      [...content].map(([name, { entry }]) => [
        name,
        entry.playground.markup,
        true,
      ]),
    );
  });

  it('should show the whole lines of the spec excerpt and the start of llms.txt', async () => {
    const excerpt = textOf(byTag(byClass(home, 'spec-excerpt')[0]!, 'pre')[0]!);
    const start = textOf(
      byTag(
        byClass(await readPage('material-x/spec/'), 'agents-card')[0]!,
        'pre',
      )[0]!,
    );

    expect(excerpt.split('\n')).toHaveLength(14);
    expect(`\n${await readCopyPage(RAIL)}`).toContain(`\n${excerpt}\n`);
    expect(start).toMatch(/\n…$/u);
    expect(start.split('\n')).toHaveLength(9);
    expect(await readBuiltFile('llms.txt')).toContain(start.slice(0, -1));
  });

  it('should let search find a word of the code and show its line unbroken', async () => {
    const page = await open('roadmap/');

    try {
      await page.keyboard.press('Control+K');
      await page.keyboard.type('isCustomElement');
      await expect
        .poll(
          () =>
            page
              .locator(
                'mx-search-view mx-list-link-item[href="/material-x/get-started/"] [slot="support"]',
              )
              .allTextContents(),
          { timeout: SEARCH_TIMEOUT },
        )
        .toEqual([expect.stringContaining("(tag) => tag.startsWith('mx-');")]);

      await page.keyboard.press('Control+A');
      await page.keyboard.type('Save');
      await expect
        .poll(
          () =>
            page
              .locator(
                'mx-search-view mx-list-link-item[href="/material-x/"] [slot="support"]',
              )
              .allTextContents(),
          { timeout: SEARCH_TIMEOUT },
        )
        .toEqual([expect.stringContaining('<mx-button>Save</mx-button>')]);
    } finally {
      await page.context().close();
    }
  }, 90_000);
});

describe('SH5: the Markdown view', () => {
  const readView = (page: Page) =>
    page.locator('.spec-markdown code').evaluate((code) => ({
      text: code.textContent,
      elements: [
        ...new Set(
          [...code.querySelectorAll('*')].map(
            ({ localName, className }) => `${localName}.${className}`,
          ),
        ),
      ].sort(),
    }));
  const chooseMarkdown = (page: Page) =>
    page.locator('mx-switch-button[value="markdown"]').click();

  it('should request the highlighted file when Markdown is first chosen, once, and the .md file never', async () => {
    const before = server.requests.length;
    const page = await open(`material-x/spec/${RAIL}/`);
    const readRequests = () =>
      server.requests
        .slice(before)
        .filter((path) => /\.(?:md|highlighted\.txt)$/u.test(path));

    try {
      expect(readRequests()).toEqual([]);

      await chooseMarkdown(page);
      await expect
        .poll(async () => (await readView(page)).text)
        .toBe(await readCopyPage(RAIL));
      expect((await readView(page)).elements).toEqual(
        expect.arrayContaining(['span.syntax-name', 'span.syntax-string']),
      );

      await page.locator('mx-switch-button[value="rendered"]').click();
      await chooseMarkdown(page);
      expect(readRequests()).toEqual([
        `material-x/spec/${RAIL}.highlighted.txt`,
      ]);
    } finally {
      await page.context().close();
    }
  });

  it("should write each page's Markdown as its file's text", async () => {
    const texts = await Promise.all(
      PAGES.map(async ({ address }) => [
        textOf(
          parse(
            `<!doctype html><code>${await readBuiltFile(`material-x/spec/${address}.highlighted.txt`)}</code>`,
          ),
        ),
        await readCopyPage(address),
      ]),
    );

    expect(texts.length).toBeGreaterThan(50);
    expect(
      PAGES.filter((_, index) => texts[index]![0] !== texts[index]![1]),
    ).toEqual([]);
  });

  it('should show the raw HTML of a page as text', async () => {
    const fixture = await serveSite(FIXTURE_DIST);

    try {
      const page = await open(
        'material-x/spec/components/fixture/',
        {},
        fixture,
      );

      try {
        await chooseMarkdown(page);
        await expect
          .poll(async () => (await readView(page)).text)
          .toBe(
            await readFile(
              resolve(
                SITE,
                'tests/fixture/spec-copy/pages/components/fixture.md',
              ),
              'utf8',
            ),
          );

        const { elements } = await readView(page);

        expect(elements).not.toEqual([]);
        expect(
          elements.filter(
            (element) => !CLASSES.some((name) => element === `span.${name}`),
          ),
        ).toEqual([]);
        await expect(
          page.evaluate(() =>
            ['fixtureScript', 'fixtureOnerror'].filter(
              (name) => name in window,
            ),
          ),
        ).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    } finally {
      await fixture.close();
    }
  });

  it('should name the highlighted files in no list of the site', async () => {
    const lists = await Promise.all(
      ['sitemap.xml', 'material-x/spec/manifest.json', 'llms.txt'].map(
        readBuiltFile,
      ),
    );

    expect(lists.filter((list) => list.includes('highlighted'))).toEqual([]);
  });
});

describe('SH6: a start tag that the script writes', () => {
  /**
   * Presses on the elements of an instance that change its state, by the page's
   * name, each on the element at an index among those of its selector.
   */
  const PRESSES: Readonly<
    Record<string, ReadonlyArray<readonly [selector: string, at: number]>>
  > = {
    checkbox: [['mx-checkbox', 0]],
    switch: [['mx-switch', 0]],
    'radio-button': [['mx-radio', 1]],
    menus: [
      ['mx-select', 0],
      ['mx-option', 1],
    ],
    tabs: [['mx-tab', 1]],
    'navigation-bar': [['mx-navigation-item', 1]],
    'navigation-rail': [['mx-navigation-item', 1]],
  };

  /** The code's text, after a check that its colors are the build's. */
  async function readCode(page: Page, step: string): Promise<string> {
    const { text, html } = await page
      .locator('.code-block code')
      .evaluate((code) => ({ text: code.textContent, html: code.innerHTML }));

    expect(html, step).toBe(await highlightPlayground(text));
    return text;
  }

  it('should press an instance that exists on each page of the presses', () => {
    expect(Object.keys(PRESSES).filter((name) => !content.has(name))).toEqual(
      [],
    );
  });

  for (const [name] of content) {
    it(`should have the build's colors on /material-x/components/${name}/ after each change of a control and each press`, async () => {
      const page = await open(`material-x/components/${name}/`);

      try {
        await page.waitForFunction(
          () => !document.querySelector('.playground :not(:defined)'),
        );
        let text = await readCode(page, 'at first');

        for (const [selector, at] of PRESSES[name] ?? []) {
          // Playwright's scroll would move the menu while it grows (#826).
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await page
            .locator(`.playground-instance ${selector}`)
            .nth(at)
            .click(selector === 'mx-option' ? { scroll: 'none' } : {});
        }

        if (name in PRESSES) {
          const pressed = await readCode(page, 'after the presses');
          expect(pressed).not.toBe(text);
          text = pressed;
        }

        for (const control of await page
          .locator('.control [data-attribute]')
          // oxlint-disable-next-line no-await-in-loop -- read once, before the loop
          .all()) {
          // oxlint-disable-next-line no-await-in-loop -- one control at a time
          const [label, checked] = await control.evaluate(
            (element) =>
              [
                element.getAttribute('data-attribute')!,
                [...element.querySelectorAll('mx-switch-button')].findIndex(
                  (choice) => choice.checked,
                ),
              ] as const,
          );
          const presses =
            checked === -1
              ? [control, control]
              : [checked === 0 ? 1 : 0, checked].map((index) =>
                  control.locator('mx-switch-button').nth(index),
                );

          for (const press of presses) {
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await press.click();
            // oxlint-disable-next-line no-await-in-loop -- read after the press
            const changed = await readCode(page, label);
            expect(changed, label).not.toBe(text);
            text = changed;
          }
        }
      } finally {
        await page.context().close();
      }
    });
  }

  it('should give each value of an attribute the kinds that the build gives it', async () => {
    const attributes = [
      ['checked', ''],
      ['value', 'a & b &amp; "c"'],
      ['aria-label', "It's <b>1 > 0</b> = true"],
    ] as const;
    const written = startTagParts('mx-button', attributes).map(
      ([text, kind]) => [kind && syntaxClass(kind), text],
    );
    const code = parse(
      `<!doctype html><code>${await highlight(writeStartTag('mx-button', attributes), 'html')}</code>`,
    );

    expect(
      byTag(code, 'span').map((part) => [
        attribute(part, 'class'),
        textOf(part),
      ]),
    ).toEqual(written.filter(([name]) => name));
  });
});

describe('SH7: the colors', () => {
  const MODES = ['light', 'dark'] as const;

  it('should give each kind 4.5:1 with each surface of the code in the twelve themes of each project, light and dark', async () => {
    const css = await readFile(
      resolve(SITE, 'src/styles/code.styles.css'),
      'utf8',
    );
    const pairs = [
      ...css.matchAll(
        /(syntax-\w+) \{\s*color: light-dark\((#\w+), (#\w+)\)/gu,
      ),
    ].map(([, name, light, dark]) => [name!, [light!, dark!]] as const);
    const themes = Object.entries(schemes.schemes);
    const low = themes.flatMap(([theme, colors]) => {
      const roleColors = (role: string) => colors[schemes.roles.indexOf(role)]!;

      return [
        ...pairs,
        ['syntax-comment', roleColors(COMMENT_ROLE)] as const,
      ].flatMap(([name, color]) =>
        SURFACES.flatMap((surface) =>
          MODES.flatMap((mode, index) => {
            const ratio = contrast(color[index]!, roleColors(surface)[index]!);

            return ratio < 4.5
              ? [`${name} on ${surface}, ${theme}, ${mode}: ${ratio}`]
              : [];
          }),
        ),
      );
    });

    expect([pairs.length, themes.length]).toEqual([5, 12 * PROJECTS.length]);
    expect(low).toEqual([]);
  });

  it('should draw each code block on one of those surfaces', async () => {
    const colors =
      schemes.schemes[
        schemeKey(MATERIAL_X.id, STARTING_SEED, STARTING_VARIANT)
      ]!;
    const surfaces = SURFACES.map((role) =>
      toRGB(colors[schemes.roles.indexOf(role)]![0]),
    );

    for (const path of [
      'material-x/',
      'material-x/get-started/',
      'material-x/components/buttons/',
      `material-x/spec/${RAIL}/`,
    ]) {
      // oxlint-disable-next-line no-await-in-loop -- one page at a time
      const page = await open(path, { colorScheme: 'light' });

      try {
        // oxlint-disable-next-line no-await-in-loop -- read from the page
        const drawn = await page
          .locator('main pre:not(.playground-instance *)')
          .evaluateAll((blocks) =>
            blocks.map((block) => {
              let element = block;

              while (
                getComputedStyle(element).backgroundColor === 'rgba(0, 0, 0, 0)'
              ) {
                element = element.parentElement!;
              }

              return getComputedStyle(element).backgroundColor;
            }),
          );

        expect(drawn, path).not.toEqual([]);
        expect(
          drawn.filter((color) => !surfaces.includes(color)),
          path,
        ).toEqual([]);
      } finally {
        // oxlint-disable-next-line no-await-in-loop -- closed before the next one
        await page.context().close();
      }
    }
  });

  /** Each color of the parts of each kind on the page, after its class. */
  const readColors = (page: Page) =>
    page.evaluate(
      (names) =>
        names.map((name) => [
          name,
          ...new Set(
            Array.from(
              document.querySelectorAll(`.${name}`),
              (part) => getComputedStyle(part).color,
            ),
          ),
        ]),
      CLASSES,
    );

  for (const [path, absent] of [
    // The excerpt is in a band that gives the comments' role another color.
    ['material-x/', ['syntax-constant']],
    ['material-x/get-started/', []],
  ] as ReadonlyArray<readonly [string, readonly string[]]>) {
    for (const [index, mode] of MODES.entries()) {
      it(`should draw each kind on /${path} in its color in the ${mode} scheme, and in the same one after another seed is picked`, async () => {
        const page = await open(path, { colorScheme: mode });
        const expectColors = async (seed: string) => {
          const theme =
            schemes.schemes[schemeKey(MATERIAL_X.id, seed, STARTING_VARIANT)]!;
          const comment = theme[schemes.roles.indexOf(COMMENT_ROLE)]!;

          await expect
            .poll(() => readColors(page))
            .toEqual(
              [...Object.values(COLORS), comment].map((colors, at) =>
                absent.includes(CLASSES[at]!)
                  ? [CLASSES[at]]
                  : [CLASSES[at], toRGB(colors[index]!)],
              ),
            );
        };

        try {
          await expectColors(STARTING_SEED);
          await page.locator('mx-icon-button.palette').click();
          await page.locator('#picker input[value="coral"]').click();
          await expectColors('coral');
        } finally {
          await page.context().close();
        }
      });
    }
  }
});
