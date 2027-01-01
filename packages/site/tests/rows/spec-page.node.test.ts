/**
 * A spec page's layout, tree, toolbar and search (`repo:RD-162` properties 3
 * to 8): rows SP7 to SP13, SP16 and SP17 of `.plan/site-spec-1/site-spec-plan.md`,
 * and TB1 to TB3 and TB5 of `.plan/site-spec-toolbar-1/site-spec-toolbar-plan.md`,
 * read from the built pages and in the engine of the project. SP12 also holds
 * CG4 of `.plan/site-categories-1/site-categories-plan.md` (`repo:RD-258`).
 * The rows of the navigation (`repo:RD-288`) are those of
 * `.plan/spec-navigation-1/spec-navigation-plan.md`.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Browser, BrowserContext, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fonts from '../../fonts/fonts.json' with { type: 'json' };
import { readCopy } from '../../src/spec/copy.ts';
import { CATEGORIES } from '../support/categories.ts';
import { png } from '../support/png.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  CLIPBOARD_PERMISSIONS,
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  waitForFonts,
} from '../support/site.ts';
import {
  COMPARISON_TIMEOUT,
  compareWithUpgraded,
} from '../support/snapshot.ts';
import {
  attribute,
  COPY,
  copyManifest,
  type CopyPage,
  type Element,
  findAll,
  FIXTURE_DIST,
  hasClass,
  PAGES,
  readSpecPage,
  textOf,
} from '../support/spec.ts';

const RAIL = 'components/navigation-rail';
const RAIL_TOKEN = 'md.comp.nav-rail.collapsed.container.color';

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

/** A spec page, defined and in its fonts, at `width`. */
async function openSpec(
  address: string,
  width = 1280,
  { javaScriptEnabled = true } = {},
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 900 },
    javaScriptEnabled,
    permissions: CLIPBOARD_PERMISSIONS,
  });
  const { origin } = new URL(server.url);
  await refuse(page.context(), origin);
  await page.goto(
    `${server.url}material-x/spec/${address}${address ? '/' : ''}`,
  );

  if (javaScriptEnabled) {
    await page.waitForFunction(() =>
      [
        'mx-connected-button-group',
        'mx-switch-button',
        'mx-button',
        'mx-text-field',
      ].every((name) => customElements.get(name)),
    );
  }

  await waitForFonts(page);
  return page;
}

/**
 * Hides the copy's images, for a row that they would disturb. `openSpec`
 * refuses them, and a refused image loses the box of its size, or draws its
 * alt text when the copy gives it none.
 */
const HIDE_IMAGES = '.spec-article img { display: none !important }';

/** Refuses every request to another origin, such as Google's images. */
async function refuse(context: BrowserContext, origin: string): Promise<void> {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
}

function readClipboard(page: Page): Promise<string> {
  return page.evaluate(() => navigator.clipboard.readText());
}

/** The message of the page's status, without its close button's icon. */
function readStatus(page: Page): Promise<string> {
  return page.evaluate(() =>
    Array.from(document.querySelector('.copy-status')!.childNodes)
      .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
      .map(({ textContent }) => textContent)
      .join(''),
  );
}

const railMarkdown = await readFile(
  resolve(COPY, 'pages', `${RAIL}.md`),
  'utf8',
);

/** Each page's built document, read once. */
const documents = new Map(
  await Promise.all(
    PAGES.map(
      async ({ address }) => [address, await readSpecPage(address)] as const,
    ),
  ),
);

describe('SP7: a token’s copy button', () => {
  it('should copy the token’s full name and say so', async () => {
    const page = await openSpec(RAIL);

    try {
      // The click scrolls to the button, which requests the lazy images near
      // it. Their refusal moves the page under the pointer, and a press or a
      // release that arrives while the page is moved misses the button (#753).
      await page.addStyleTag({ content: HIDE_IMAGES });
      await page.locator(`[data-token="${RAIL_TOKEN}"]`).click();
      await expect.poll(() => readStatus(page)).toBe(`Copied ${RAIL_TOKEN}`);
      await expect(readClipboard(page)).resolves.toBe(RAIL_TOKEN);
    } finally {
      await page.context().close();
    }
  });

  it('should make each a button named for its token', () => {
    const buttons = PAGES.flatMap(({ address }) =>
      findAll(documents.get(address)!, (element) =>
        hasClass(element, 'copy-token'),
      ).map((button) => [
        button.tagName,
        attribute(button, 'type'),
        attribute(button, 'aria-label') ===
          `Copy ${attribute(button, 'data-token')}`,
      ]),
    );

    expect({
      count: buttons.length > 3000,
      kinds: [...new Set(buttons.map((button) => JSON.stringify(button)))],
    }).toEqual({
      count: true,
      kinds: [JSON.stringify(['button', 'button', true])],
    });
  });

  it('should reach a button by Tab, and draw its focus ring', async () => {
    const page = await openSpec(RAIL);

    try {
      // The focusable element before the first button, in the article.
      await page.evaluate(() => {
        const focusable = [
          ...document.querySelectorAll<HTMLElement>(
            '.spec-article a[href], .spec-article button, .spec-article summary',
          ),
        ];
        const first = focusable.findIndex((element) =>
          element.classList.contains('copy-token'),
        );
        focusable[first - 1]!.focus();
      });
      await page.keyboard.press('Tab');

      await expect(
        page.evaluate(() => {
          const active = document.activeElement as HTMLElement;
          const style = getComputedStyle(active);

          return [
            active.classList.contains('copy-token'),
            style.outlineStyle,
            style.outlineWidth,
          ];
        }),
      ).resolves.toEqual([true, 'solid', '3px']);
    } finally {
      await page.context().close();
    }
  });

  it('should draw no material-x element per token row', () => {
    const count = (address: string) =>
      findAll(documents.get(address)!, ({ tagName }) =>
        tagName.startsWith('mx-'),
      ).length;

    // `styles/typography` has the copy's most token rows, and
    // `foundations/glossary` none.
    expect(count('styles/typography')).toBe(count('foundations/glossary'));
  });
});

describe('SP8: rendered or Markdown', () => {
  it('should load with Rendered chosen, the article shown and the Markdown not requested', async () => {
    const before = server.requests.length;
    const page = await openSpec(RAIL);

    try {
      await expect(
        page.evaluate(() => [
          document.querySelector<HTMLElement & { value: string }>('.spec-view')!
            .value,
          getComputedStyle(document.querySelector('.spec-article')!).display,
        ]),
      ).resolves.toEqual(['rendered', 'block']);
      expect(
        server.requests
          .slice(before)
          .filter((path) => path.startsWith(`material-x/spec/${RAIL}.`)),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  it('should show the Markdown file in the article’s place, and bring the article back', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('mx-switch-button[value="markdown"]').click();
      await expect
        .poll(() =>
          page.evaluate(
            () => document.querySelector('.spec-markdown code')!.textContent,
          ),
        )
        .toBe(railMarkdown);
      const markdownShown = await page.evaluate(() => [
        getComputedStyle(document.querySelector('.spec-article')!).display,
        getComputedStyle(document.querySelector('.spec-markdown')!).display,
      ]);
      const overviewHeadings = await page
        .getByRole('heading', { name: 'Overview', exact: true })
        .count();

      await page.locator('mx-switch-button[value="rendered"]').click();
      const renderedShown = await page.evaluate(() => [
        getComputedStyle(document.querySelector('.spec-article')!).display,
        getComputedStyle(document.querySelector('.spec-markdown')!).display,
      ]);

      expect({ markdownShown, overviewHeadings, renderedShown }).toEqual({
        markdownShown: ['none', 'block'],
        overviewHeadings: 0,
        renderedShown: ['block', 'none'],
      });
    } finally {
      await page.context().close();
    }
  });

  it('should keep Rendered chosen when it is pressed again', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('mx-switch-button[value="rendered"]').click();

      await expect(
        page.evaluate(() => [
          document.querySelector<HTMLElement & { value: string }>('.spec-view')!
            .value,
          getComputedStyle(document.querySelector('.spec-article')!).display,
        ]),
      ).resolves.toEqual(['rendered', 'block']);
    } finally {
      await page.context().close();
    }
  });

  for (const first of ['copy', 'markdown'] as const) {
    it(`should copy the file’s text as Markdown${first === 'markdown' ? ' after Markdown was chosen' : ' on its first use'}`, async () => {
      const page = await openSpec(RAIL);

      try {
        if (first === 'markdown') {
          await page.locator('mx-switch-button[value="markdown"]').click();
          await expect
            .poll(() =>
              page.evaluate(
                () =>
                  document.querySelector('.spec-markdown code')!.textContent,
              ),
            )
            .not.toBe('');
        }

        await page.locator('.copy-markdown').click();
        await expect
          .poll(() => readStatus(page))
          .toBe('Copied the page as Markdown');
        await expect(readClipboard(page)).resolves.toBe(railMarkdown);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('SP9: download and Original', () => {
  it('should make the download a link to the page’s Markdown before its element upgrades', async () => {
    const page = await openSpec(RAIL, 1280, { javaScriptEnabled: false });

    try {
      await expect(
        page
          .locator('.download a')
          .evaluate((anchor) => [
            anchor.getAttribute('href'),
            anchor.getAttribute('download'),
          ]),
      ).resolves.toEqual([`/material-x/spec/${RAIL}.md`, 'navigation-rail.md']);
    } finally {
      await page.context().close();
    }
  });

  it('should save the file’s bytes', async () => {
    const page = await openSpec(RAIL);

    try {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('.download').click(),
      ]);

      expect([
        download.suggestedFilename(),
        await readFile(await download.path()),
      ]).toEqual([
        'navigation-rail.md',
        await readFile(resolve(COPY, 'pages', `${RAIL}.md`)),
      ]);
    } finally {
      await page.context().close();
    }
  });

  it('should lead Original to the official address of the page’s first tab', () => {
    expect(
      PAGES.map(({ address }) => {
        const toolbar = findAll(documents.get(address)!, (element) =>
          hasClass(element, 'spec-toolbar'),
        )[0]!;

        return findAll(
          toolbar,
          ({ tagName }) => tagName === 'mx-link-button',
        ).map((link) => attribute(link, 'href'));
      }),
    ).toEqual(PAGES.map(({ tabs }) => [tabs[0]!.url]));
  });
});

describe('TB1: the toolbar is an mx-docked-toolbar', () => {
  it('should hold the choice, Copy as Markdown, the download and Original on each page, in one toolbar', () => {
    expect(
      PAGES.map(({ address }) =>
        findAll(
          documents.get(address)!,
          ({ tagName }) => tagName === 'mx-docked-toolbar',
        ).map((toolbar) =>
          toolbar.childNodes
            .filter((node) => 'tagName' in node)
            // The toolbar's serialized root.
            .filter(({ tagName }) => tagName !== 'template')
            .map((control) => [control.tagName, attribute(control, 'class')]),
        ),
      ),
    ).toEqual(
      PAGES.map(() => [
        [
          ['mx-connected-button-group', 'spec-view'],
          ['mx-button', 'copy-markdown'],
          ['mx-link-icon-button', 'download'],
          ['mx-link-button', undefined],
        ],
      ]),
    );
  });

  // The roles are the elements' internals', which only Chromium's own
  // accessibility tree gives a row.
  it.runIf(ENGINE === 'chromium')(
    'should be a toolbar named Page tools, with a group named View in it',
    async () => {
      const page = await openSpec(RAIL);

      try {
        const session = await page.context().newCDPSession(page);
        const { nodes } = await session.send('Accessibility.getFullAXTree');
        const byId = new Map(nodes.map((node) => [node.nodeId, node]));
        const describeNode = ({ role, name }: (typeof nodes)[number]) =>
          `${role?.value} ${name?.value}`;
        const toolbarsAbove = (id: string | undefined): string[] => {
          const node = id === undefined ? undefined : byId.get(id);

          return node
            ? [
                ...(node.role?.value === 'toolbar' ? [describeNode(node)] : []),
                ...toolbarsAbove(node.parentId),
              ]
            : [];
        };

        expect(
          nodes
            .filter((node) => describeNode(node) === 'group View')
            .map(({ parentId }) => toolbarsAbove(parentId)),
        ).toEqual([['toolbar Page tools']]);
      } finally {
        await page.context().close();
      }
    },
  );
});

describe('TB2: the toolbar’s layout', () => {
  type Control = Readonly<{
    top: number;
    bottom: number;
    left: number;
    right: number;
    /** The space that the control's target takes at each side of its box. */
    target: number;
  }>;

  /** The toolbar's box, its controls' and the document's width past the window. */
  function readToolbar(page: Page) {
    return page.evaluate(() => {
      const toolbar = document.querySelector('.spec-toolbar')!;
      const { top, bottom, left, right, height } =
        toolbar.getBoundingClientRect();

      return {
        toolbar: { top, bottom, left, right, height },
        controls: Array.from(toolbar.children, (control): Control => {
          // A button's host is `display: contents`, and its box is its inner
          // element's.
          const drawn =
            getComputedStyle(control).display === 'contents'
              ? control.shadowRoot!.querySelector('.host')!
              : control;
          const box = drawn.getBoundingClientRect();
          // The choice's scroll area has a padding, which isn't drawn.
          const padding = control.matches('.spec-view')
            ? Number.parseFloat(getComputedStyle(control).paddingInlineEnd)
            : 0;

          return {
            top: box.top + padding,
            bottom: box.bottom - padding,
            left: box.left + padding,
            right: box.right - padding,
            target: Number.parseFloat(getComputedStyle(drawn).marginInlineEnd),
          };
        }),
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      };
    });
  }

  type Toolbar = Awaited<ReturnType<typeof readToolbar>>;

  /** Whether each control is whole in the toolbar, `space` from its sides. */
  const isInside = ({ toolbar, controls }: Toolbar, space: number) =>
    controls.map(
      ({ top, bottom, left, right }) =>
        top >= toolbar.top &&
        bottom <= toolbar.bottom &&
        left >= toolbar.left + space - 0.1 &&
        right <= toolbar.right - space + 0.1,
    );
  const ALL_INSIDE = [true, true, true, true];

  /** The space between the targets of two controls in one row. */
  const spaceBetween = (before: Control, after: Control) =>
    after.left - after.target - (before.right + before.target);

  it('should be one row at 1280px, with the choice at its start and the actions together at its end', async () => {
    const page = await openSpec(RAIL);

    try {
      const { toolbar, controls } = await readToolbar(page);
      const [choice, copy, download, original] = controls;
      const reading = {
        height: toolbar.height,
        start: choice!.left - toolbar.left,
        end: toolbar.right - original!.right,
        downloadTarget: download!.right - download!.left + 2 * download!.target,
        beforeDownload: spaceBetween(copy!, download!),
        afterDownload: spaceBetween(download!, original!),
      };

      expect(
        Object.fromEntries(
          Object.entries(reading).map(([name, value]) => [
            name,
            Math.round(value * 10) / 10,
          ]),
        ),
      ).toEqual({
        height: 64,
        start: 16,
        end: 16,
        downloadTarget: 48,
        beforeDownload: 4,
        afterDownload: 4,
      });
    } finally {
      await page.context().close();
    }
  });

  it('should round each corner of the toolbar by 32px at 1280px', async () => {
    const page = await openSpec(RAIL);

    try {
      await expect(
        page.locator('.spec-toolbar').evaluate((toolbar) => {
          const style = getComputedStyle(toolbar);

          return [
            style.borderStartStartRadius,
            style.borderStartEndRadius,
            style.borderEndEndRadius,
            style.borderEndStartRadius,
          ];
        }),
      ).resolves.toEqual(['32px', '32px', '32px', '32px']);
    } finally {
      await page.context().close();
    }
  });

  for (const width of [360, 600, 840]) {
    it(`should wrap onto rows 8px apart at ${width}px, each from the toolbar's start, with every control whole`, async () => {
      const page = await openSpec(RAIL, width);

      try {
        const reading = await readToolbar(page);
        const { toolbar, controls, overflow } = reading;
        const rows = [
          ...Map.groupBy(controls, ({ top }) => Math.round(top)).values(),
        ];

        expect(rows.length).toBeGreaterThan(1);
        expect({
          inside: isInside(reading, 16),
          starts: rows.map(([first]) => Math.round(first!.left - toolbar.left)),
          spaces: rows
            .slice(1)
            .map(([first], index) =>
              Math.round(first!.top - rows[index]![0]!.bottom),
            ),
          // The first row's free space is between its controls when it holds
          // more than the choice.
          laterGaps: rows
            .slice(1)
            .map((row) =>
              row
                .slice(1)
                .map((control, index) =>
                  Math.round(spaceBetween(row[index]!, control)),
                ),
            ),
          edges: [
            Math.round(rows[0]![0]!.top - toolbar.top),
            Math.round(toolbar.bottom - rows.at(-1)![0]!.bottom),
          ],
          overflow,
        }).toEqual({
          inside: ALL_INSIDE,
          starts: rows.map(() => 16),
          spaces: rows.slice(1).map(() => 8),
          laterGaps: rows.slice(1).map((row) => row.slice(1).map(() => 4)),
          edges: [12, 12],
          overflow: 0,
        });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should keep every control whole in the toolbar at 320px', async () => {
    const page = await openSpec(RAIL, 320);

    try {
      expect(isInside(await readToolbar(page), 0)).toEqual(ALL_INSIDE);
    } finally {
      await page.context().close();
    }
  });
});

describe('TB3: the toolbar’s keys', () => {
  /** Presses `key`, and names the control or the part of the page in focus. */
  async function pressAndRead(page: Page, key: string): Promise<string> {
    await page.keyboard.press(key);

    return await page.evaluate(() => {
      const active = document.activeElement!;

      return active.closest('.spec-article')
        ? 'the article'
        : active.textContent.trim().split(/\s+/u).slice(1).join(' ') ||
            active.className;
    });
  }

  it('should take Tab from the breadcrumbs to the choice, the actions and the article, one stop each', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('.breadcrumbs a').last().focus();

      expect([
        await pressAndRead(page, 'Tab'),
        await pressAndRead(page, 'Tab'),
        await pressAndRead(page, 'Tab'),
      ]).toEqual(['Rendered', 'check Copy as Markdown', 'the article']);
    } finally {
      await page.context().close();
    }
  });

  it('should move from Copy as Markdown to the download and to Original with ArrowRight', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('.copy-markdown button').focus();

      expect([
        await pressAndRead(page, 'ArrowRight'),
        await pressAndRead(page, 'ArrowRight'),
      ]).toEqual(['download', 'Original']);
    } finally {
      await page.context().close();
    }
  });
});

const GROUPS = ['components', 'foundations', 'styles'];

describe('SP10: the tree', () => {
  it('should list every page under its group in the index’s order, with its count, and the current page in its open group', () => {
    const expected = (current: string) =>
      GROUPS.map((group) => {
        const pages = PAGES.filter(
          ({ address }) => address === group || address.startsWith(`${group}/`),
        );

        return {
          group,
          count: String(pages.length),
          open: pages.some(({ address }) => address === current),
          links: pages.map(({ address, title }) => [
            title,
            `/material-x/spec/${address}/`,
            address === current ? 'page' : null,
          ]),
        };
      });

    expect(
      PAGES.map(({ address }) =>
        findAll(documents.get(address)!, (element) =>
          hasClass(element, 'tree-group'),
        ).map((group: Element) => ({
          group: attribute(group, 'data-group'),
          count: textOf(
            findAll(group, (element) => hasClass(element, 'tree-count'))[0]!,
          ),
          open: attribute(group, 'open') !== undefined,
          // The links to pages: the sections' are in a list of their own.
          links: findAll(
            group,
            (element) =>
              element.tagName === 'a' &&
              !attribute(element, 'href')!.startsWith('#'),
          ).map((link) => [
            textOf(link).trim(),
            attribute(link, 'href'),
            attribute(link, 'aria-current') ?? null,
          ]),
        })),
      ),
    ).toEqual(PAGES.map(({ address }) => expected(address)));
  });

  /** The tree's shown titles and counts, by group. */
  function readTree(page: Page) {
    return page.evaluate(() =>
      [...document.querySelectorAll<HTMLDetailsElement>('.tree-group')].map(
        (group) => ({
          shown: !group.hidden,
          count: group.querySelector('.tree-count')!.textContent,
          titles: [...group.querySelectorAll<HTMLElement>(':scope > ul > li')]
            .filter((item) => !item.hidden)
            .map((item) => item.querySelector('a')!.textContent.trim()),
        }),
      ),
    );
  }

  /** The pages whose title contains `text`. */
  const titled = (text: string) =>
    PAGES.filter(({ title }) => title.toLowerCase().includes(text));

  /** The tree that `readTree` reads while the filter holds `text`. */
  const filteredTree = (text: string) =>
    GROUPS.map((group) => {
      const shown = titled(text).filter(({ address }) =>
        address.startsWith(group),
      );

      return {
        shown: shown.length > 0,
        count: String(shown.length),
        titles: shown.map(({ title }) => title),
      };
    });

  it('should leave the titles that contain the filter’s text, with the counts', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('.tree-filter input').fill('rail');

      await expect.poll(() => readTree(page)).toEqual(filteredTree('rail'));
      expect(titled('rail').map(({ title }) => title)).toContain(
        'Navigation rail',
      );
    } finally {
      await page.context().close();
    }
  });

  it('should apply the text typed in the prerendered filter before the page’s scripts ran (#778)', async () => {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });
    let release!: () => void;
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });

    try {
      await refuse(page.context(), new URL(server.url).origin);
      // Registered last, so it runs first: the scripts wait for the release.
      await page.context().route('**/*.js', async (route) => {
        await released;
        await route.fallback();
      });
      await page.goto(`${server.url}material-x/spec/${RAIL}/`, {
        waitUntil: 'commit',
      });
      await page.locator('.tree-filter input').evaluate((input) => {
        (input as HTMLInputElement).focus();
      });
      await page.keyboard.type('rail');
      release();
      await page.waitForFunction(() => customElements.get('mx-text-field'));

      await expect.poll(() => readTree(page)).toEqual(filteredTree('rail'));
    } finally {
      release();
      await page.context().close();
    }
  });

  it('should filter and count pages alone, and leave the current page with its sections', async () => {
    const page = await openSpec('components/buttons');
    const readSections = () =>
      page
        .locator('.tree-sections')
        .evaluate((sections) => sections.checkVisibility());

    try {
      await expect(readTree(page)).resolves.toEqual(filteredTree(''));
      // The name of a section, and of no page.
      expect(titled('specs')).toEqual([]);
      await page.locator('.tree-filter input').fill('specs');
      await expect.poll(() => readTree(page)).toEqual(filteredTree('specs'));
      await page.locator('.tree-filter input').fill('buttons');
      await expect.poll(() => readTree(page)).toEqual(filteredTree('buttons'));
      await expect(readSections()).resolves.toBe(true);
      await page.locator('.tree-filter input').fill('tooltips');
      await expect.poll(readSections).toBe(false);
    } finally {
      await page.context().close();
    }
  });

  it('should say so in a status when the filter matches nothing', async () => {
    const page = await openSpec(RAIL);

    try {
      await page.locator('.tree-filter input').fill('qqqq');

      await expect
        .poll(() =>
          page.evaluate(
            () => document.querySelector('.tree-status')!.textContent,
          ),
        )
        .toContain('qqqq');
    } finally {
      await page.context().close();
    }
  });
});

describe('SP11: columns', () => {
  type Layout = Readonly<{
    columns: 'one' | 'tree' | 'both' | 'none';
    treeOpen: boolean;
  }>;

  /** Where the tree, the article and the side column lie. */
  async function readLayout(page: Page): Promise<Layout> {
    return await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      const tree = box('.spec-tree');
      const body = box('.spec-body');
      const side = box('.spec-side');
      const treeBeside = tree.right <= body.left;
      const sideBeside = side.left >= body.right;
      const treeAbove = tree.bottom <= body.top;
      const sideAfter = side.top >= body.bottom;
      const columns =
        treeBeside && sideBeside
          ? 'both'
          : treeBeside && sideAfter
            ? 'tree'
            : treeAbove && sideAfter
              ? 'one'
              : 'none';

      const layout: Layout = {
        columns,
        treeOpen:
          document.querySelector<HTMLDetailsElement>('.spec-tree')!.open,
      };

      return layout;
    });
  }

  for (const javaScriptEnabled of [true, false]) {
    for (const [width, columns] of [
      [599, 'one'],
      [700, 'one'],
      [840, 'tree'],
      [1280, 'tree'],
      [1600, 'both'],
    ] as const) {
      it(`should lay out ${columns === 'one' ? 'one column' : columns === 'tree' ? 'the tree beside the article' : 'both columns beside the article'} at ${width}px${javaScriptEnabled ? '' : ', scripts off'}`, async () => {
        const page = await openSpec(RAIL, width, { javaScriptEnabled });

        try {
          await expect(readLayout(page)).resolves.toEqual({
            columns,
            treeOpen: false,
          });
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('SP12: stamps and facts', () => {
  function read(address: string) {
    const document = documents.get(address)!;
    const [stamps] = findAll(document, (element) =>
      hasClass(element, 'stamps'),
    );
    const [facts] = findAll(document, (element) =>
      hasClass(element, 'spec-facts'),
    );

    return {
      stamps: findAll(stamps!, ({ tagName }) => tagName === 'li').map((stamp) =>
        textOf(stamp).trim(),
      ),
      facts: findAll(facts!, ({ tagName }) => tagName === 'div').map((fact) =>
        findAll(fact, ({ tagName }) => /^d[td]$/u.test(tagName)).map((part) =>
          textOf(part).trim(),
        ),
      ),
    };
  }

  it('should show navigation-rail’s category, its release and the store’s, and its facts', async () => {
    const rail = PAGES.find(({ address }) => address === RAIL)!;
    const tables = (
      await readFile(resolve(COPY, 'pages', `${RAIL}.md`), 'utf8')
    ).match(/^\| Token \| Value \|$/gmu)!.length;
    const store = copyManifest.store.release;

    expect(read(RAIL)).toEqual({
      stamps: [
        'Navigation',
        `Spec page release ${rail.release.slice(0, 10)}`,
        `Token store release ${store.slice(0, 10)}`,
      ],
      facts: [
        ['Spec page release', rail.release],
        ['Token store release', store],
        ['Material X', 'Available'],
        ['Tabs', '4'],
        ['Token tables', String(tables)],
      ],
    });
  });

  it("should stamp each component's page with its category, and no other page", async () => {
    const { components } = await readCopy(COPY);
    // The _Components_ page can give a component another title than its page
    // has, and the site takes that one.
    const categoryOf = ({ address, title }: CopyPage) => {
      const name =
        components.find((each) => each.address === address)?.title ?? title;

      return address.startsWith('components/')
        ? CATEGORIES.find(([, titles]) => titles.includes(name))?.[0]
        : undefined;
    };
    const read = PAGES.map(({ address }) => {
      const [stamp] = findAll(documents.get(address)!, (element) =>
        hasClass(element, 'stamp-group'),
      );

      return [address, stamp && textOf(stamp).trim()];
    });

    expect(read).toEqual(PAGES.map((page) => [page.address, categoryOf(page)]));
    // The copy has the first in _All other components_, and doesn't list the
    // other two, of which one is a component (`repo:RD-262`).
    expect(read).toContainEqual(['components/app-bars', 'Navigation']);
    expect(read).toContainEqual(['components/scroll-fields', 'Selection']);
    expect(read).toContainEqual(['components/all-buttons', undefined]);
  });

  it('should show no store release in the stamps of a page without token tables', () => {
    const glossary = PAGES.find(
      ({ address }) => address === 'foundations/glossary',
    )!;

    expect(read('foundations/glossary').stamps).toEqual([
      `Spec page release ${glossary.release.slice(0, 10)}`,
    ]);
  });

  // `repo:RD-172` property 11 gives each component's spec page the fact, which
  // CS1 reads.
  it('should show the Material X fact on the components’ pages alone', async () => {
    const { components } = await readCopy(COPY);
    const addresses = new Set([
      ...components.map(({ address }) => address),
      'components/scroll-fields',
    ]);

    expect(
      PAGES.filter(({ address }) =>
        read(address).facts.some(([name]) => name === 'Material X'),
      ).map(({ address }) => address),
    ).toEqual(
      PAGES.map(({ address }) => address).filter((address) =>
        addresses.has(address),
      ),
    );
  });
});

describe('SP13: search', () => {
  /** Searches the site from `/material-x/spec/`, and reads each result's page. */
  async function search(word: string) {
    const page = await openSpec('', 1280);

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

      // The spec copy's pages among the results: `/material-x/spec/` itself
      // says what the section holds.
      return (
        await page.evaluate(() =>
          [
            ...document.querySelectorAll('mx-search-view mx-list-link-item'),
          ].map((item) => [
            item.getAttribute('href'),
            item.querySelector('[slot="overline"]')?.textContent.trim(),
          ]),
        )
      ).filter(([href]) => href !== '/material-x/spec/');
    } finally {
      await page.context().close();
    }
  }

  // Pagefind also finds the words that share the word's stem, so the row
  // reads navigation-rail among the results.
  it('should find navigation-rail by a word of its article alone, in the section Spec', async () => {
    await expect(search('modality')).resolves.toContainEqual([
      `/material-x/spec/${RAIL}/`,
      'Spec',
    ]);
  });

  it('should find a page by the full name of a token in a table, and of one that a table leaves out (repo:RD-289)', async () => {
    for (const token of [
      'md.comp.full-screen-dialog.header.container.height',
      'md.comp.full-screen-dialog.action-bar.container.elevation',
    ]) {
      // oxlint-disable-next-line no-await-in-loop -- one page at a time
      await expect(search(token)).resolves.toContainEqual([
        '/material-x/spec/components/dialogs/',
        'Spec',
      ]);
    }
  });

  /** The text that Pagefind holds for navigation-rail, which `word` finds. */
  async function readIndexedText(word: string) {
    const page = await openSpec('', 1280);

    try {
      // A string, because Vitest rewrites an `import()` in a function.
      return await page.evaluate<string | undefined>(`(async () => {
        const pagefind = await import('/pagefind/pagefind.js');
        await pagefind.options({ baseUrl: '/' });
        const { results } = await pagefind.search(${JSON.stringify(word)});
        const data = await Promise.all(results.map((result) => result.data()));

        return data.find(({ url }) => url.endsWith('/navigation-rail/'))?.content;
      })()`);
    } finally {
      await page.context().close();
    }
  }

  // Each word of the tree, the toolbar, the stamps and the side column is
  // also in the copy's text, so the row reads the page's indexed text for
  // their phrases. Pagefind leaves out a `<nav>`, which the tree and the
  // breadcrumbs are, and the card says that Pagefind ignores it.
  it('should index none of the tree’s, the toolbar’s, the stamps’ or the side column’s text', async () => {
    const text = await readIndexedText('modality');

    expect(text).toContain('Use navigation rails in medium');
    expect(
      [
        'Spec page release',
        'Token store release',
        'Copy as Markdown',
        'Rendered',
        'Token tables',
        'Filter pages',
        'For agents',
        'manifest.json',
        'Back to top',
      ].filter((phrase) => text!.includes(phrase)),
    ).toEqual([]);
  });
});

describe('SP16 and TB5: no jump, no flash, no runtime', () => {
  /**
   * Whether a difference's key is an element of the section's own: the
   * toolbar's, the filter field or the card. The chrome is G5's and PL-3's,
   * and the top app bar has 3 link buttons before the toolbar's Original.
   */
  const isSection = (key: string) =>
    /^mx-(?:docked-toolbar|connected-button-group|switch-button|button|link-icon-button|text-field|card) /u.test(
      key,
    ) || /^mx-link-button #(?:[3-9]|\d{2,}) /u.test(key);

  async function compareSection(
    path: string,
    width: number,
    state: 'off' | 'held',
  ) {
    const { animations, boxes, images } = await compareWithUpgraded(
      browser,
      `${server.url}${path}`,
      state,
      { width, height: 900 },
      // The copy's images are SP6's. A lazy image loads only with scripts on,
      // so the row leaves them out of both pages.
      // The button to the top is shown without scripts, by design.
      {
        style:
          state === 'off'
            ? `${HIDE_IMAGES} .to-top { display: none !important }`
            : HIDE_IMAGES,
      },
    );

    return {
      animations,
      boxes: boxes.filter(isSection),
      images: images.filter(isSection),
    };
  }

  for (const path of [`material-x/spec/${RAIL}/`, 'material-x/spec/']) {
    for (const width of [599, 1280]) {
      for (const state of ['off', 'held'] as const) {
        it(
          `should draw the section's elements on /${path} at ${width}px, ${state}, as upgraded`,
          { timeout: COMPARISON_TIMEOUT },
          async () => {
            await expect(compareSection(path, width, state)).resolves.toEqual({
              animations: [],
              boxes: [],
              images: [],
            });
          },
        );
      }
    }
  }
});

describe('SP17: a token table’s own scroll container', () => {
  it(`should scroll each table wider than the article in its own container, on ${RAIL} at 599px`, async () => {
    const page = await openSpec(RAIL, 599);

    try {
      const reading = await page.evaluate(() => {
        const article = document.querySelector('.spec-article')!;
        const wide = [...article.querySelectorAll('table')].filter(
          (table) =>
            table.getBoundingClientRect().width >
            article.getBoundingClientRect().width,
        );

        return {
          wide: wide.length > 0,
          tables: wide.map((table) => {
            const container = table.parentElement!;
            const cell = table.querySelector('th, td')!;
            const before = cell.getBoundingClientRect().left;
            container.scrollLeft = 40;

            return {
              alone: container.children.length === 1,
              narrower:
                container.getBoundingClientRect().width <
                table.getBoundingClientRect().width,
              scrollLeft: container.scrollLeft,
              moved: Math.round(before - cell.getBoundingClientRect().left),
            };
          }),
          documentOverflow:
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        };
      });

      expect(reading).toEqual({
        wide: true,
        tables: reading.tables.map(() => ({
          alone: true,
          narrower: true,
          scrollLeft: 40,
          moved: 40,
        })),
        documentOverflow: 0,
      });
    } finally {
      await page.context().close();
    }
  });
});

describe('#849: the list on /material-x/spec/ begins under its introduction', () => {
  type Boxes = Readonly<{
    /** From the title's top to the introduction's. */
    introduction: number;
    /** From the introduction's top to the first group's. */
    group: number;
  }>;

  function readBoxes(page: Page): Promise<Boxes> {
    return page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      // A box stretches with its row, so the rows are read at their tops.
      const title = box('main > h1').top;
      const introduction = box('.spec-index-intro').top;

      return {
        introduction: introduction - title,
        group: box('.spec-group').top - introduction,
      };
    });
  }

  for (const width of [840, 1280]) {
    it(`should place the introduction and the first group as with a card one line high, whatever the card's height, at ${width}px`, async () => {
      const page = await openSpec('', width);

      try {
        const built = await readBoxes(page);
        // Taller than the window, so that a card that spans the title's and
        // the introduction's rows stretches them, however high it is built.
        await page.evaluate(() => {
          document.querySelector<HTMLElement>(
            '.agents-card',
          )!.style.minBlockSize = '200vh';
        });
        const tall = await readBoxes(page);
        await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('.agents-card')!;
          card.style.minBlockSize = '';
          card.textContent = 'For agents';
        });

        expect({ tall, oneLine: await readBoxes(page) }).toEqual({
          tall: built,
          oneLine: built,
        });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should keep the card between the introduction and the first group under 840px', async () => {
    const page = await openSpec('', 839);

    try {
      await expect(
        page.evaluate(() => {
          const box = (selector: string) =>
            document.querySelector(selector)!.getBoundingClientRect();

          return [
            box('.agents-card').top >= box('.spec-index-intro').bottom,
            box('.spec-group').top >= box('.agents-card').bottom,
          ];
        }),
      ).resolves.toEqual([true, true]);
    } finally {
      await page.context().close();
    }
  });

  for (const address of ['', RAIL]) {
    it(`should put a space before llms.txt in the card, and draw its links in its text's color, on /material-x/spec/${address}`, async () => {
      const page = await openSpec(address, 1600);

      try {
        await expect(
          page.evaluate(() => {
            const card = document.querySelector('.agents-card')!;
            const text = card.querySelector('p')!;

            return {
              text: text.textContent.replaceAll(/\s+/gu, ' ').trim(),
              links: [...card.querySelectorAll('a')].map(
                (link) =>
                  getComputedStyle(link).color === getComputedStyle(text).color,
              ),
            };
          }),
        ).resolves.toEqual({
          text: 'Every page is plain Markdown at a stable address. Start from llms.txt.',
          links: [true, true],
        });
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('#850: the message of a copy is in the window', () => {
  type Reading = Readonly<{
    message: string;
    inWindow: boolean;
    open: boolean;
    icon: string;
    focused: boolean;
    regions: number;
  }>;

  /** A page at `path`, defined, with the clipboard refused when `refused`. */
  async function open(path: string, refused = false): Promise<Page> {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
      permissions: CLIPBOARD_PERMISSIONS,
    });
    await refuse(page.context(), new URL(server.url).origin);

    if (refused) {
      await page.addInitScript(() => {
        const refusal = () =>
          Promise.reject(new DOMException('Refused', 'NotAllowedError'));
        navigator.clipboard.writeText = refusal;
        navigator.clipboard.write = refusal;
      });
    }

    await page.goto(`${server.url}${path}`);
    await page.waitForFunction(() => customElements.get('mx-snackbar'));
    await page.addStyleTag({ content: HIDE_IMAGES });

    return page;
  }

  /**
   * The status regions that hold `message`. Chromium's accessibility tree is
   * the only one that a row can read. In Firefox and WebKit, the row counts
   * the elements with the role `status` and the snackbars, whose role is
   * their internals'.
   */
  async function countRegions(page: Page, message: string): Promise<number> {
    if (ENGINE !== 'chromium') {
      return await page.evaluate(
        (text) =>
          [...document.querySelectorAll('[role="status"], mx-snackbar')].filter(
            (element) => element.textContent.includes(text),
          ).length,
        message,
      );
    }

    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    const byId = new Map(nodes.map((node) => [node.nodeId, node]));
    const textBelow = (ids: readonly string[] = []): string =>
      ids
        .map((id) => {
          const node = byId.get(id)!;

          return node.role?.value === 'StaticText'
            ? String(node.name?.value)
            : textBelow(node.childIds);
        })
        .join('');

    return nodes.filter(
      ({ role, childIds }) =>
        role?.value === 'status' && textBelow(childIds).includes(message),
    ).length;
  }

  /** Presses `button`, and reads the message once it is there. */
  async function press(page: Page, button: string): Promise<Reading> {
    await page.locator(button).click();
    await expect.poll(() => readStatus(page)).not.toBe('');
    // The snackbar's entrance.
    await page.waitForTimeout(300);

    const reading = await page.evaluate((selector) => {
      const status = document.querySelector<HTMLElement & { open: boolean }>(
        '.copy-status',
      )!;
      const box = status
        .shadowRoot!.querySelector('[part="impl"]')!
        .getBoundingClientRect();
      const pressed = document.querySelector(selector)!;
      const message = Array.from(status.childNodes)
        .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
        .map(({ textContent }) => textContent)
        .join('');
      const icon = pressed.classList.contains('copy-token')
        ? getComputedStyle(pressed, '::before').content.replaceAll('"', '')
        : [...pressed.querySelectorAll('mx-icon')]
            .filter((each) => getComputedStyle(each).display !== 'none')
            .map((each) => each.textContent.trim())
            .join();

      return {
        message,
        inWindow:
          box.height > 0 &&
          box.top >= 0 &&
          box.bottom <= innerHeight &&
          box.left >= 0 &&
          box.right <= innerWidth,
        open: status.open,
        icon,
        focused: document.activeElement === pressed,
      };
    }, button);

    return {
      ...reading,
      regions: await countRegions(page, reading.message),
    };
  }

  const LAST_TOKEN = '.component-section .copy-token[data-token]';

  for (const refused of [false, true]) {
    const outcome = refused ? 'refused' : 'allowed';

    it(`should show the message of the last token of Buttons in the window, with the clipboard ${outcome}`, async () => {
      // The address shows the token tables (`repo:RD-190`).
      const page = await open('material-x/components/buttons/#tokens', refused);

      try {
        const last = await page
          .locator(LAST_TOKEN)
          .last()
          .getAttribute('data-token');
        const reading = await press(page, `.copy-token[data-token="${last}"]`);

        expect({
          ...reading,
          scrolled: await page.evaluate(() => scrollY > 1000),
        }).toEqual({
          message: refused ? `${last} couldn’t be copied` : `Copied ${last}`,
          inWindow: true,
          open: true,
          icon: refused ? 'content_copy' : 'check',
          focused: true,
          regions: 1,
          scrolled: true,
        });
      } finally {
        await page.context().close();
      }
    });

    it(`should show the message of a token of a spec page in the window, with the clipboard ${outcome}`, async () => {
      const page = await open(`material-x/spec/${RAIL}/`, refused);

      try {
        await expect(
          press(page, `[data-token="${RAIL_TOKEN}"]`),
        ).resolves.toEqual({
          message: refused
            ? `${RAIL_TOKEN} couldn’t be copied`
            : `Copied ${RAIL_TOKEN}`,
          inWindow: true,
          open: true,
          icon: refused ? 'content_copy' : 'check',
          focused: true,
          regions: 1,
        });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should show the check mark on Copy as Markdown, and close the message and bring the icon back by itself', async () => {
    const page = await open(`material-x/spec/${RAIL}/`);

    try {
      await expect(press(page, '.copy-markdown')).resolves.toMatchObject({
        message: 'Copied the page as Markdown',
        inWindow: true,
        icon: 'check',
      });
      await expect
        .poll(
          () =>
            page.evaluate(() => [
              document.querySelector<HTMLElement & { open: boolean }>(
                '.copy-status',
              )!.open,
              getComputedStyle(document.querySelector('.copy-icon')!).display,
            ]),
          { timeout: 8000 },
        )
        .toEqual([false, 'block']);
    } finally {
      await page.context().close();
    }
  });

  it('should show in the window that the Markdown couldn’t be loaded', async () => {
    const page = await open(`material-x/spec/${RAIL}/`);

    try {
      await page.route('**/*.highlighted.txt', (route) => route.abort());
      await page.locator('mx-switch-button[value="markdown"]').click();
      await expect
        .poll(() => readStatus(page))
        .toBe('The Markdown couldn’t be loaded');
      await expect(
        page.evaluate(
          () =>
            document.querySelector<HTMLElement & { open: boolean }>(
              '.copy-status',
            )!.open,
        ),
      ).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });

  /** The text of each open snackbar of the page, without its buttons'. */
  function readOpenSnackbars(page: Page): Promise<string[]> {
    return page.evaluate(() =>
      Array.from(
        document.querySelectorAll<HTMLElement & { open: boolean }>(
          'mx-snackbar',
        ),
      )
        .filter(({ open }) => open)
        .map((snackbar) =>
          Array.from(snackbar.childNodes)
            .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
            .map(({ textContent }) => textContent)
            .join('')
            .trim(),
        ),
    );
  }

  it('should close the playground’s snackbar when a copy’s message opens on the Snackbars page, and the message when the playground’s opens', async () => {
    const page = await open('material-x/components/snackbar/');

    try {
      await page.locator('.playground-show').click();
      await page.locator('.copy-code').click();
      await expect.poll(() => readStatus(page)).toBe('Copied the code');
      const afterCopy = await readOpenSnackbars(page);
      await page.locator('.playground-show').click();

      expect({ afterCopy, afterShow: await readOpenSnackbars(page) }).toEqual({
        afterCopy: ['Copied the code'],
        afterShow: ['Email archived'],
      });
    } finally {
      await page.context().close();
    }
  });

  /**
   * Whether the page's status is open, its message, and what its close button
   * draws: its icon's name, whether the site's icon font holds it, and the fill
   * of its container. The icon draws its glyph only when the font holds it.
   */
  async function readMessage(page: Page) {
    const { close, ...message } = await page.evaluate(() => {
      const status = document.querySelector<HTMLElement & { open: boolean }>(
        '.copy-status',
      )!;
      const button = status.querySelector<HTMLElement>('[slot="close"]');

      return {
        open: status.open,
        message: Array.from(status.childNodes)
          .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
          .map(({ textContent }) => textContent)
          .join(''),
        close: button && {
          label: button.ariaLabel,
          icon: button.textContent.trim(),
          container: getComputedStyle(
            button.shadowRoot!.querySelector('[part="impl"]')!,
          ).backgroundColor,
        },
      };
    });

    return {
      ...message,
      close: close && { ...close, held: fonts.icons.includes(close.icon) },
    };
  }

  /** Material's close icon, on a standard icon button, which has no fill. */
  const CLOSE = {
    label: 'Close',
    icon: 'close',
    held: true,
    container: 'rgba(0, 0, 0, 0)',
  };
  const TOKEN = `[data-token="${RAIL_TOKEN}"]`;
  const FAILURES = [
    {
      what: 'a token’s copy that the clipboard refuses',
      button: TOKEN,
      message: `${RAIL_TOKEN} couldn’t be copied`,
      fail: async (page: Page) => {
        await page.evaluate(() => {
          navigator.clipboard.writeText = () =>
            Promise.reject(new DOMException('Refused', 'NotAllowedError'));
        });
      },
    },
    {
      what: 'Copy as Markdown with the Markdown failing to load',
      button: '.copy-markdown',
      message: 'The Markdown couldn’t be copied',
      fail: async (page: Page) => {
        await page.route('**/*.md', (route) => route.abort());
      },
    },
  ];

  for (const { what, button, message, fail } of FAILURES) {
    it(`should keep the message of ${what} open until its close button closes it, or a copy that works replaces it`, async () => {
      const page = await open(`material-x/spec/${RAIL}/`);

      try {
        await fail(page);
        await expect(press(page, button)).resolves.toMatchObject({
          message,
          open: true,
          focused: true,
          regions: 1,
        });
        // Past the time in which the message of a copy that worked closes.
        await page.waitForTimeout(4500);
        await expect(readMessage(page)).resolves.toEqual({
          message,
          open: true,
          close: CLOSE,
        });
        await page.locator('.copy-status [slot="close"]').click();
        await expect(readMessage(page)).resolves.toMatchObject({ open: false });
        await press(page, button);
        // The prototype's `writeText` copies again.
        await page.evaluate(() =>
          Reflect.deleteProperty(navigator.clipboard, 'writeText'),
        );
        await press(page, TOKEN);
        await expect(readMessage(page)).resolves.toEqual({
          message: `Copied ${RAIL_TOKEN}`,
          open: true,
          close: null,
        });
        await expect
          .poll(async () => (await readMessage(page)).open, { timeout: 8000 })
          .toBe(false);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('#838: a page no wider than its window', () => {
  /**
   * The document's width past the window, the words of `content` outside a
   * table that end past its column, the title's size, its words that end past
   * the column or break, and the words of the tables' cells that break.
   */
  function readWords(page: Page, content: string) {
    return page.evaluate((selector) => {
      const column = document.querySelector(selector)!;
      const end = column.getBoundingClientRect().right + 0.5;
      const words = (root: Node) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const found = [];

        while (walker.nextNode()) {
          const node = walker.currentNode;

          for (const { 0: word, index } of node.textContent!.matchAll(
            /[\p{L}\p{N}_.]+/gu,
          )) {
            const range = document.createRange();
            range.setStart(node, index);
            range.setEnd(node, index + word.length);
            const boxes = [...range.getClientRects()].filter(
              ({ width }) => width > 0,
            );

            found.push({
              word,
              inTable: node.parentElement!.closest('table') !== null,
              past: boxes.some(({ right }) => right > end),
              broken: new Set(boxes.map(({ top }) => Math.round(top))).size > 1,
            });
          }
        }

        return found;
      };
      const text = words(column);
      const title = document.querySelector('main h1')!;

      return {
        documentOverflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        text: text.filter(({ inTable, past }) => !inTable && past),
        titleSize: getComputedStyle(title).fontSize,
        title: words(title).filter(({ broken, past }) => broken || past),
        cells: text.filter(({ inTable, broken }) => inTable && broken),
      };
    }, content);
  }

  const WIDTHS = [
    [320, '32px'],
    [600, '45px'],
    [840, '45px'],
  ] as const;

  for (const address of [
    'components/buttons',
    'foundations/layout/bidirectionality-rtl',
  ]) {
    for (const [width, titleSize] of WIDTHS) {
      it(`should end each word in its column, and break none of the title or a table, on ${address} at ${width}px`, async () => {
        const page = await openSpec(address, width);

        try {
          await expect(readWords(page, '.spec-article')).resolves.toEqual({
            documentOverflow: 0,
            text: [],
            titleSize,
            title: [],
            cells: [],
          });
        } finally {
          await page.context().close();
        }
      });
    }
  }

  for (const [width, titleSize] of WIDTHS) {
    it(`should end each word in its column, and break none of the title, on /material-x/spec/ with its notice open at ${width}px`, async () => {
      const page = await openSpec('', width);

      try {
        await page.locator('.spec-notice > summary').click();
        await expect(readWords(page, '.spec-index')).resolves.toEqual({
          documentOverflow: 0,
          text: [],
          titleSize,
          title: [],
          cells: [],
        });
      } finally {
        await page.context().close();
      }
    });
  }
});

/** An element's box, in pixels from the window's top and left edges. */
type Box = Readonly<{
  top: number;
  bottom: number;
  left: number;
  right: number;
}>;

const areApart = (first: Box, second: Box) =>
  first.bottom <= second.top ||
  second.bottom <= first.top ||
  first.right <= second.left ||
  second.right <= first.left;

describe('Navigation (repo:RD-288)', () => {
  const BUTTONS = 'spec/components/buttons';
  /** Each page's sections, as its tree has to hold them. */
  const sectionsOf = (address: string) => {
    const { tabs } = PAGES.find((page) => page.address === address)!;

    return tabs.length > 1 ? tabs.map(({ name }) => name) : [];
  };

  type Options = Readonly<{
    javaScriptEnabled?: boolean;
    colorScheme?: 'light' | 'dark';
    /** What happens to each of the page's scripts. */
    scripts?: 'held' | 'failed';
  }>;

  /**
   * The page at `path` under `material-x/`, in a window of `width` by `height`.
   * Each image gets a file of its size, because WebKit collapses an image whose
   * request fails, and the page is then shorter.
   */
  async function open(
    path: string,
    width: number,
    height: number,
    { javaScriptEnabled = true, colorScheme, scripts }: Options = {},
  ): Promise<Page> {
    const page = await openPage(browser, {
      viewport: { width, height },
      javaScriptEnabled,
      permissions: CLIPBOARD_PERMISSIONS,
      ...(colorScheme && { colorScheme }),
    });
    const [address] = path.replace(/^spec\//u, '').split('#');
    const document = documents.get(address!);
    const files = new Map(
      document
        ? findAll(document, ({ tagName }) => tagName === 'img').map((image) => [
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
      (route) =>
        route.fulfill({
          contentType: 'image/png',
          body: png(...files.get(route.request().url())!),
        }),
    );

    if (scripts) {
      await page.context().route('**/*.js', (route) =>
        // A held request is never answered.
        scripts === 'failed' ? route.abort() : undefined,
      );
    }

    const [route, fragment] = path.split('#');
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

  /** The boxes of the tree, its field, its list and its displayed links. */
  function readTreeBoxes(page: Page) {
    return page.evaluate(() => {
      const boxOf = (element: globalThis.Element): Box => {
        const { top, bottom, left, right } = element.getBoundingClientRect();

        return { top, bottom, left, right };
      };
      const list = document.querySelector('.tree-list')!;
      const field = document.querySelector('.tree-filter');
      const current = list
        .querySelector('[aria-current="page"]')!
        .closest('li')!;

      return {
        tree: boxOf(document.querySelector('.spec-tree')!),
        field: field && boxOf(field),
        list: boxOf(list),
        isLong: list.scrollHeight > list.clientHeight,
        links: [...list.querySelectorAll('a')]
          .filter((link) => link.checkVisibility())
          .map(boxOf),
        // The current page's link, and those of its sections.
        current: Array.from(current.querySelectorAll('a'), boxOf),
        window: innerHeight,
        scrollY,
      };
    });
  }

  /** Whether each of `boxes` is whole between the top and the bottom of `list`. */
  const areInside = (boxes: readonly Box[], list: Box) =>
    boxes.every(
      ({ top, bottom }) => top >= list.top - 0.5 && bottom <= list.bottom + 0.5,
    );

  async function scrollPage(page: Page, top: number): Promise<void> {
    await page.evaluate(async (y) => {
      scrollTo(0, y);
      await new Promise((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(resolve);
        });
      });
    }, top);
  }

  for (const [width, height] of [
    [1440, 900],
    [1024, 600],
  ] as const) {
    for (const path of [BUTTONS, 'components/buttons']) {
      it(`should keep the tree of /material-x/${path}/ in its place under the top bar and inside a window of ${width}×${height}`, async () => {
        const page = await open(path, width, height);

        try {
          const top = await readTreeBoxes(page);
          await scrollPage(
            page,
            await page.evaluate(
              () => (document.documentElement.scrollHeight - innerHeight) / 2,
            ),
          );
          const middle = await readTreeBoxes(page);

          expect(middle.scrollY).toBeGreaterThan(200);
          expect(middle.tree).toEqual(top.tree);
          expect(top.tree.top).toBeGreaterThanOrEqual(64);
          expect(top.tree.bottom).toBeLessThanOrEqual(top.window);
          expect(top.isLong || path !== BUTTONS).toBe(true);
        } finally {
          await page.context().close();
        }
      });
    }

    it(`should scroll the list under the field, which stays, in a window of ${width}×${height}`, async () => {
      const page = await open(BUTTONS, width, height);

      try {
        const before = await readTreeBoxes(page);
        await page.evaluate(() => {
          document.querySelector('.tree-list')!.scrollTop = 1e6;
        });
        const after = await readTreeBoxes(page);

        expect(after.links.at(-1)!.top).toBeLessThan(before.links.at(-1)!.top);
        expect(after.field).toEqual(before.field);
        // What the list clips of a link isn't drawn.
        expect(after.list.top).toBeGreaterThanOrEqual(after.field!.bottom);
        await expect(
          page.evaluate(() => {
            const { left, right, top, bottom } = document
              .querySelector('.tree-filter')!
              .getBoundingClientRect();

            return [top + 2, (top + bottom) / 2, bottom - 2].every((y) =>
              document
                .elementFromPoint((left + right) / 2, y)!
                .closest('.tree-filter'),
            );
          }),
        ).resolves.toBe(true);
      } finally {
        await page.context().close();
      }
    });

    for (const scripts of ['held', 'failed'] as const) {
      for (const address of ['components/tooltips', 'components/buttons']) {
        it(`should open ${address} with its link and its sections in view in the tree, with the page's scripts ${scripts}, in a window of ${width}×${height}`, async () => {
          const page = await open(`spec/${address}`, width, height, {
            scripts,
          });

          try {
            const { current, list, scrollY } = await readTreeBoxes(page);

            expect(current).toHaveLength(1 + sectionsOf(address).length);
            expect(areInside(current, list)).toBe(true);
            expect(scrollY).toBe(0);
          } finally {
            await page.context().close();
          }
        });
      }
    }

    it(`should open at the section that the address names, with the link in view in the tree, in a window of ${width}×${height}`, async () => {
      const page = await open(
        'spec/components/tooltips#guidelines',
        width,
        height,
      );

      try {
        await expect
          .poll(() =>
            page.evaluate(() =>
              Math.round(
                document.querySelector('#guidelines')!.getBoundingClientRect()
                  .top,
              ),
            ),
          )
          .toBe(64);
        const { current, list } = await readTreeBoxes(page);

        expect(areInside(current, list)).toBe(true);
      } finally {
        await page.context().close();
      }
    });
  }

  it("should show each of the tree's links whole in the list when Shift+Tab reaches it", async () => {
    const page = await open(BUTTONS, 1024, 600);

    try {
      const count = await page.evaluate(() => {
        const links = [
          ...document.querySelectorAll<HTMLElement>('.tree-list a'),
        ].filter((link) => link.checkVisibility());
        links.at(-1)!.focus();

        return links.length;
      });
      const reached: Array<Readonly<{ name: string; isInside: boolean }>> = [];

      // The groups' summaries are stops too.
      for (let stop = 0; stop < count + 3; stop++) {
        reached.push(
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await page.evaluate(() => {
            const active = document.activeElement!;
            const box = active.getBoundingClientRect();
            const list = document
              .querySelector('.tree-list')!
              .getBoundingClientRect();

            return {
              name: active.closest('.tree-list') ? active.localName : 'outside',
              isInside:
                box.top >= list.top - 0.5 && box.bottom <= list.bottom + 0.5,
            };
          }),
        );
        // oxlint-disable-next-line no-await-in-loop -- one press at a time
        await page.keyboard.press('Shift+Tab');
      }

      expect(reached.filter(({ name }) => name === 'a')).toHaveLength(count);
      expect(
        reached.filter(({ name, isInside }) => name !== 'outside' && !isInside),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  /** The tree's lists of sections: the page of each, and its links. */
  function readSections(document: Parameters<typeof findAll>[0]) {
    const [tree] = findAll(document, (element) =>
      hasClass(element, 'spec-tree'),
    );

    return findAll(tree!, (element) => hasClass(element, 'tree-sections')).map(
      (list) => ({
        page: attribute(
          findAll(
            list.parentNode as Element,
            ({ tagName }) => tagName === 'a',
          )[0]!,
          'aria-current',
        ),
        links: findAll(list, ({ tagName }) => tagName === 'a').map((link) => {
          const id = attribute(link, 'href')!.slice(1);
          const targets = findAll(
            document,
            (element) => attribute(element, 'id') === id,
          );

          return [
            textOf(link).trim(),
            targets.map((target) => [target.tagName, textOf(target)]),
            attribute(link, 'aria-current'),
          ];
        }),
      }),
    );
  }

  it("should hold the current page's tabs under its link, in order, each leading to its heading, with none marked", () => {
    const expected = PAGES.map(({ address }) =>
      sectionsOf(address).length > 0
        ? [
            {
              page: 'page',
              links: sectionsOf(address).map((name) => [
                name,
                [['h2', name]],
                undefined,
              ]),
            },
          ]
        : [],
    );

    expect(
      PAGES.map(({ address }) => readSections(documents.get(address)!)),
    ).toEqual(expected);
    // The copy has pages with one tab, and pages with more.
    expect(new Set(expected.map(({ length }) => length)).size).toBe(2);
  });

  it("should lead a section to its tab's heading when an earlier heading has the tab's name", async () => {
    const fixture = await readSpecPage('components/fixture', FIXTURE_DIST);

    expect(
      findAll(
        fixture,
        (element) =>
          /^h\d$/u.test(element.tagName) && textOf(element) === 'Specs',
      ).map(({ tagName }) => tagName),
    ).toEqual(['h3', 'h2']);
    expect(readSections(fixture)).toEqual([
      {
        page: 'page',
        links: ['Overview', 'Specs'].map((name) => [
          name,
          [['h2', name]],
          undefined,
        ]),
      },
    ]);
  });

  /** The names of the marked sections. */
  function readMarks(page: Page): Promise<string[]> {
    return page.evaluate(() =>
      Array.from(
        document.querySelectorAll('.tree-sections [aria-current="true"]'),
        ({ textContent }) => textContent.trim(),
      ),
    );
  }

  /** The section that the headings' boxes say is being read. */
  function readExpectedMark(page: Page): Promise<string[]> {
    return page.evaluate(() => {
      const headings = [...document.querySelectorAll('.tab-heading h2')];
      const isAtEnd =
        document.documentElement.scrollHeight - innerHeight - scrollY < 1;
      const read = isAtEnd
        ? headings
        : headings.filter(
            (heading) => heading.getBoundingClientRect().top <= innerHeight / 4,
          );

      return read.slice(-1).map(({ textContent }) => textContent);
    });
  }

  const readPlace = (page: Page) =>
    page.evaluate(() => ({
      hash: location.hash,
      list: document.querySelector('.tree-list')!.scrollTop,
    }));

  it('should hide the sections in the Markdown view, and bring them back with the right mark', async () => {
    const page = await open(BUTTONS, 1440, 900);
    const isShown = () =>
      page
        .locator('.tree-sections')
        .evaluate((sections) => sections.checkVisibility());

    try {
      await page.locator('mx-switch-button[value="markdown"]').click();
      await expect.poll(isShown).toBe(false);
      await page.locator('mx-switch-button[value="rendered"]').click();
      await expect.poll(isShown).toBe(true);
      await expect.poll(() => readMarks(page)).toEqual([]);
      await scrollPage(
        page,
        await page
          .locator('.tab-heading h2')
          .nth(2)
          .evaluate(
            (heading) => heading.getBoundingClientRect().top + scrollY - 100,
          ),
      );
      await expect.poll(() => readMarks(page)).toEqual(['Guidelines']);
    } finally {
      await page.context().close();
    }
  });

  for (const address of [
    'components/buttons',
    'components/divider',
    'components/checkbox',
  ]) {
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
      [1920, 1080],
    ] as const) {
      it(`should mark the section being read on ${address} in a window of ${width}×${height}, after a press, a jump and the wheel`, async () => {
        const page = await open(`spec/${address}`, width, height);
        const sections = sectionsOf(address);

        try {
          await expect(readMarks(page)).resolves.toEqual([]);

          if (width < 840) {
            await page.locator('.spec-tree > summary').click();
          }

          for (const name of sections) {
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await page
              .locator('.tree-sections')
              .getByRole('link', { name, exact: true })
              .click();
            // oxlint-disable-next-line no-await-in-loop -- after its press
            await expect.poll(() => readMarks(page)).toEqual([name]);
          }

          const pressed = await readPlace(page);
          await scrollPage(page, 0);
          await expect.poll(() => readMarks(page)).toEqual([]);
          await scrollPage(page, 1e9);
          await expect.poll(() => readMarks(page)).toEqual(sections.slice(-1));
          await scrollPage(page, 0);
          await expect.poll(() => readMarks(page)).toEqual([]);

          await page.mouse.move(width - 80, height / 2);

          for (const distance of [900, 1700, 2600, -1300]) {
            // oxlint-disable-next-line no-await-in-loop -- one turn at a time
            await page.mouse.wheel(0, distance);
            // oxlint-disable-next-line no-await-in-loop -- after its turn
            await page.waitForTimeout(400);
            // oxlint-disable-next-line no-await-in-loop -- after its turn
            await expect(readMarks(page)).resolves.toEqual(
              // oxlint-disable-next-line no-await-in-loop -- after its turn
              await readExpectedMark(page),
            );
          }

          await expect(readPlace(page)).resolves.toEqual(pressed);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it('should draw the marked section with a heavier text, and a part of the line that the others lack', async () => {
    const page = await open(`${BUTTONS}#specs`, 1280, 900);

    try {
      await expect.poll(() => readMarks(page)).toEqual(['Specs']);
      const styles = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.tree-sections a'), (link) => {
          const { fontWeight, borderInlineStartColor } = getComputedStyle(link);

          return {
            weight: Number(fontWeight),
            hasLine: borderInlineStartColor !== 'rgba(0, 0, 0, 0)',
          };
        }),
      );

      expect(styles.map(({ hasLine }) => hasLine)).toEqual([
        false,
        true,
        false,
        false,
      ]);
      expect(styles[1]!.weight).toBeGreaterThan(styles[0]!.weight);
    } finally {
      await page.context().close();
    }
  });

  it('should follow the article with the previous and the next page of the tree, across its groups', () => {
    const order = GROUPS.flatMap((group) =>
      PAGES.filter(({ address }) => address.split('/')[0] === group),
    );
    const link = (index: number) =>
      order[index]
        ? [order[index].title, `/material-x/spec/${order[index].address}/`]
        : ['All pages', '/material-x/spec/'];

    expect(
      order.map(({ address }) => {
        const document = documents.get(address)!;
        const main = findAll(document, ({ tagName }) => tagName === 'main')[0]!;
        const parts = main.childNodes.filter(
          (child): child is Element => 'tagName' in child,
        );
        const index = parts.findIndex((part) => hasClass(part, 'neighbors'));
        const nav = parts[index]!;
        const names = findAll(main, ({ tagName }) => tagName === 'nav').map(
          (each) => attribute(each, 'aria-label'),
        );

        return {
          links: findAll(nav, ({ tagName }) => tagName === 'mx-link-card').map(
            (card) => [
              textOf(
                findAll(card, (part) => hasClass(part, 'neighbor-title'))[0]!,
              ),
              attribute(card, 'href'),
            ],
          ),
          around: [index - 1, index + 1].map((at) =>
            attribute(parts[at]!, 'class'),
          ),
          isNamed:
            nav.tagName === 'nav' && new Set(names).size === names.length,
          isIndexed: attribute(main, 'data-pagefind-body') !== undefined,
        };
      }),
    ).toEqual(
      order.map((_, index) => ({
        links: [link(index - 1), link(index + 1)],
        around: ['spec-body', 'spec-side'],
        isNamed: true,
        isIndexed: false,
      })),
    );
  });

  // The shortest article of the copy is higher than what the side column needs,
  // so the short article is one that the row cuts to its first block.
  for (const length of ['long', 'short'] as const) {
    it(`should draw the previous and the next page one distance under a ${length} article at each width`, async () => {
      const page = await open(BUTTONS, 1920, 900);

      try {
        if (length === 'short') {
          await page.locator('.spec-article').evaluate((article) => {
            article.replaceChildren(article.firstElementChild!);
          });
        }

        const distances: number[] = [];

        for (const width of [599, 1024, 1440, 1920]) {
          // oxlint-disable-next-line no-await-in-loop -- one width at a time
          await page.setViewportSize({ width, height: 900 });
          distances.push(
            // oxlint-disable-next-line no-await-in-loop -- one width at a time
            await page.evaluate(() =>
              Math.round(
                document.querySelector('.neighbors')!.getBoundingClientRect()
                  .top -
                  document
                    .querySelector('.spec-article')!
                    .getBoundingClientRect().bottom,
              ),
            ),
          );
        }

        expect(distances).toEqual([24, 24, 24, 24]);
        // At 1920px, the side column ends below the cards of the short article.
        await expect(
          page.evaluate(
            () =>
              document.querySelector('.spec-side')!.getBoundingClientRect()
                .bottom >
              document.querySelector('.neighbors')!.getBoundingClientRect()
                .bottom,
          ),
        ).resolves.toBe(length === 'short');
      } finally {
        await page.context().close();
      }
    });
  }

  /** The button to the top, by its box, or `null` when it isn't displayed. */
  function readButton(page: Page): Promise<Box | null> {
    return page.evaluate(() => {
      const link = document
        .querySelector('.to-top')
        ?.shadowRoot!.querySelector('a');

      if (!link?.checkVisibility()) {
        return null;
      }

      const { top, bottom, left, right } = link.getBoundingClientRect();

      return { top, bottom, left, right };
    });
  }

  const PRESSES = ['mouse', 'Enter'] as const;

  /** Presses the button to the top, and waits until the page is there. */
  async function pressButton(
    page: Page,
    press: (typeof PRESSES)[number],
  ): Promise<void> {
    if (press === 'mouse') {
      await page.locator('.to-top').click();
    } else {
      await page.locator('.to-top a').focus();
      await page.keyboard.press('Enter');
    }

    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }

  for (const [width, height] of [
    [390, 844],
    [800, 900],
  ] as const) {
    it(`should lead to the top with a button once the Pages disclosure is out of view, in a window of ${width}×${height}`, async () => {
      const page = await open(BUTTONS, width, height);

      try {
        await expect(readButton(page)).resolves.toBeNull();

        for (const press of PRESSES) {
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await scrollPage(page, 3000);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect.poll(() => readButton(page)).not.toBeNull();
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          const box = (await readButton(page))!;
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          const end = await page.evaluate(() => {
            const bar = document.querySelector('body > mx-navigation-bar')!;

            return bar.checkVisibility()
              ? bar.getBoundingClientRect().top
              : innerHeight;
          });

          expect([end - box.bottom, width - box.right]).toEqual([16, 16]);

          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await pressButton(page, press);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect.poll(() => readButton(page)).toBeNull();
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await page.keyboard.press('Tab');
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect(
            page.evaluate(() =>
              document.activeElement!.matches('.spec-tree > summary'),
            ),
          ).resolves.toBe(true);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await page.goBack();
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect.poll(() => page.evaluate(() => scrollY)).toBe(3000);
        }
      } finally {
        await page.context().close();
      }
    });
  }

  for (const [width, height] of [
    [390, 844],
    [800, 900],
  ] as const) {
    for (const press of PRESSES) {
      // One press, because Chromium's Back is right after a second one.
      it(`should return with Back to the place of a press by ${press}, for a reader who read on from a section's address, in a window of ${width}×${height}`, async () => {
        const page = await open(`${BUTTONS}#specs`, width, height);

        try {
          const start = await page.evaluate(() => scrollY);
          expect(start).toBeGreaterThan(height);

          // Firefox keeps a fraction of a pixel less exactly than a whole one.
          const place = Math.round(start) + 1500;
          await scrollPage(page, place);
          await pressButton(page, press);

          await page.goBack();
          await expect.poll(() => page.evaluate(() => scrollY)).toBe(place);
        } finally {
          await page.context().close();
        }
      });
    }

    for (const fragment of ['', '#page-start']) {
      for (const press of PRESSES) {
        it(`should return with Back to the place of each of two presses by ${press}, on a page opened ${fragment ? "at the button's address" : 'with no fragment'}, in a window of ${width}×${height}`, async () => {
          const page = await open(`${BUTTONS}${fragment}`, width, height);

          try {
            await scrollPage(page, 3000);
            await pressButton(page, press);
            await scrollPage(page, 5000);
            await pressButton(page, press);

            await page.goBack();
            await expect.poll(() => page.evaluate(() => scrollY)).toBe(5000);
            await page.goBack();
            await expect.poll(() => page.evaluate(() => scrollY)).toBe(3000);
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }

  it('should have a name for the button that says where it leads', () => {
    expect(
      new Set(
        PAGES.map(({ address }) => {
          const [button] = findAll(documents.get(address)!, (element) =>
            hasClass(element, 'to-top'),
          );

          return [
            button!.tagName,
            attribute(button!, 'aria-label'),
            attribute(button!, 'hidden') !== undefined,
          ].join();
        }),
      ),
    ).toEqual(new Set(['mx-link-icon-button,Back to top,true']));
  });

  for (const [path, width] of [
    [BUTTONS, 840],
    [BUTTONS, 1280],
    ['components/buttons', 390],
  ] as const) {
    it(`should have no button to the top on /material-x/${path}/ at ${width}px`, async () => {
      const page = await open(path, width, 900);

      try {
        await scrollPage(page, 1e9);
        await page.waitForTimeout(300);
        await expect(readButton(page)).resolves.toBeNull();
      } finally {
        await page.context().close();
      }
    });
  }

  for (const width of [320, 390, 800]) {
    it(`should cover no link or control with the button at the page's end, nor lie under a message, at ${width}px`, async () => {
      const page = await open('spec/components/dialogs', width, 844);

      try {
        await scrollPage(page, 1e9);
        await expect.poll(() => readButton(page)).not.toBeNull();
        const button = (await readButton(page))!;
        const others = await page.evaluate(() => {
          const boxes: Box[] = [];
          const read = (root: ParentNode) => {
            for (const element of root.querySelectorAll('*')) {
              if (element.matches('.to-top')) {
                continue;
              }

              if (
                element.matches('a, button, input, summary') &&
                element.checkVisibility()
              ) {
                const { top, bottom, left, right } =
                  element.getBoundingClientRect();
                boxes.push({ top, bottom, left, right });
              }

              if (element.shadowRoot) {
                read(element.shadowRoot);
              }
            }
          };
          read(document);

          return boxes.filter(
            ({ top, bottom }) => bottom > 0 && top < innerHeight,
          );
        });

        expect(others.length).toBeGreaterThan(5);
        expect(others.filter((other) => !areApart(button, other))).toEqual([]);

        await page.locator('.copy-token').first().click();
        await expect.poll(() => readStatus(page)).toMatch(/^Copied /u);
        const message = await page
          .locator('.copy-status')
          .evaluate((status): Box => {
            const { top, bottom, left, right } = status
              .shadowRoot!.querySelector('[part="impl"]')!
              .getBoundingClientRect();

            return { top, bottom, left, right };
          });

        expect(message.bottom).toBeGreaterThan(message.top);
        expect(areApart((await readButton(page))!, message)).toBe(true);
      } finally {
        await page.context().close();
      }
    });
  }

  it('should show the button without scripts, and lead with it, the sections and the previous and the next page by links', async () => {
    const page = await open(BUTTONS, 390, 844, { javaScriptEnabled: false });

    try {
      await expect(readButton(page)).resolves.not.toBeNull();
      // No frame callback runs with scripts disabled.
      await page.evaluate(() => {
        scrollTo(0, 3000);
      });
      await page.locator('.to-top a').click();
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(readMarks(page)).resolves.toEqual([]);
      await expect(
        page.evaluate(() =>
          [
            ...document.querySelectorAll('.tree-sections li > *'),
            ...Array.from(
              document.querySelectorAll('.neighbors mx-link-card'),
              (card) => card.shadowRoot!.querySelector('a')!,
            ),
          ].map((link) => [link.localName, link.hasAttribute('href')]),
        ),
      ).resolves.toEqual(Array.from({ length: 6 }, () => ['a', true]));
    } finally {
      await page.context().close();
    }
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    it(`should draw the link of the page's facts in the color of the article's links, in the ${colorScheme} scheme (#1325)`, async () => {
      const page = await open(BUTTONS, 1280, 900, { colorScheme });

      try {
        const [fact, article, primary] = await page.evaluate(() => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--md-sys-color-primary)';
          document.body.append(probe);

          return ['.fact-status a', '.spec-article a', 'body > span'].map(
            (selector) =>
              getComputedStyle(document.querySelector(selector)!).color,
          );
        });

        expect([fact, article]).toEqual([primary, primary]);
      } finally {
        await page.context().close();
      }
    });
  }
});
