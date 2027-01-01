/**
 * A spec page's layout, tree, toolbar and search (`repo:RD-162` properties 3
 * to 8): rows SP7 to SP13, SP16 and SP17 of `.plan/site-spec-1/site-spec-plan.md`,
 * and TB1 to TB3 and TB5 of `.plan/site-spec-toolbar-1/site-spec-toolbar-plan.md`,
 * read from the built pages and in the engine of the project. SP12 also holds
 * CG4 of `.plan/site-categories-1/site-categories-plan.md` (`repo:RD-258`).
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Browser, BrowserContext, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fonts from '../../fonts/fonts.json' with { type: 'json' };
import { readCopy } from '../../src/spec/copy.ts';
import { CATEGORIES } from '../support/categories.ts';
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
      count: buttons.length > 4000,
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

          return {
            top: box.top,
            bottom: box.bottom,
            left: box.left,
            right: box.right,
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
          links: findAll(group, ({ tagName }) => tagName === 'a').map(
            (link) => [
              textOf(link).trim(),
              attribute(link, 'href'),
              attribute(link, 'aria-current') ?? null,
            ],
          ),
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
          titles: [...group.querySelectorAll<HTMLElement>('li')]
            .filter((item) => !item.hidden)
            .map((item) => item.textContent.trim()),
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
      { style: HIDE_IMAGES },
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
