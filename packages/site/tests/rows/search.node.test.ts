import type { Browser, JSHandle, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SEARCH_TIMEOUT } from '../support/search.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  waitForChrome,
} from '../support/site.ts';

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

const LINUX = 'Linux x86_64';
const MAC = 'MacIntel';

/**
 * Opens a page whose `navigator.platform` is `platform`, so the row and the
 * site agree on the platform whatever the engine and the host report.
 */
async function open(
  path = 'roadmap/',
  width = 1280,
  platform = LINUX,
): Promise<Page> {
  const page = await openPage(browser, { viewport: { width, height: 800 } });
  await page.addInitScript((value) => {
    Object.defineProperty(Navigator.prototype, 'platform', {
      get: () => value,
    });
  }, platform);
  await page.goto(`${server.url}${path}`);
  await waitForChrome(page);
  return page;
}

function readFocus(page: Page): Promise<string | undefined> {
  return page.evaluate(() => document.activeElement?.localName);
}

function isOpen(page: Page): Promise<boolean> {
  return page
    .locator('mx-search-view')
    .evaluate((view) => view.shadowRoot!.querySelector('dialog')!.open);
}

/** Opens the view with the shortcut and types `term` into its field. */
async function search(page: Page, term: string): Promise<void> {
  await page.keyboard.press('Control+K');
  await page.keyboard.type(term);
}

type Result = Readonly<{
  href: string | null;
  label: string;
  section: string | null;
  excerpt: string | null;
  marks: readonly string[];
}>;

async function readResults(page: Page): Promise<Result[]> {
  await pollStatus(page).toMatch(/results?$/u);

  return await page
    .locator('mx-search-view mx-list-link-item')
    .evaluateAll((items) =>
      items.map((item) => ({
        href: item.getAttribute('href'),
        label: [...item.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent)
          .join(''),
        section: item.querySelector('[slot="overline"]')!.textContent,
        excerpt: item.querySelector('[slot="support"]')!.textContent,
        marks: [...item.querySelectorAll('[slot="support"] mark')].map(
          (mark) => mark.textContent,
        ),
      })),
    );
}

/** Polls the search's status for as long as its files may need. */
function pollStatus(page: Page) {
  return expect.poll(
    () => page.locator('mx-search-view [role="status"]').textContent(),
    { timeout: SEARCH_TIMEOUT },
  );
}

describe("G2: Pagefind's files", () => {
  it('should not be requested before search first opens', async () => {
    const page = await open();

    try {
      // Hovering and focusing the chrome loads nothing of Pagefind's.
      await page.locator('mx-search-bar').hover();
      await page.keyboard.press('Tab');
      expect(
        server.requests.filter((path) => path.startsWith('pagefind/')),
      ).toEqual([]);

      await page.locator('mx-search-bar').click();
      await page.waitForFunction(
        () => document.querySelector('mx-search-view mx-list') !== null,
      );
      await expect
        .poll(() => server.requests.includes('pagefind/pagefind.js'))
        .toBe(true);
    } finally {
      await page.context().close();
    }
  });
});

describe('G8: open by shortcut', () => {
  it('should open the view with focus in its field on Ctrl+K', async () => {
    const page = await open();

    try {
      await page.keyboard.press('Control+K');
      await expect(isOpen(page)).resolves.toBe(true);
      await expect(
        page.evaluate(
          () =>
            document.activeElement?.shadowRoot?.activeElement?.getAttribute(
              'role',
            ) ?? document.activeElement?.shadowRoot?.activeElement?.localName,
        ),
      ).resolves.toMatch(/^(searchbox|input)$/u);
    } finally {
      await page.context().close();
    }
  });

  it('should open the view on ⌘K and not on Ctrl+K on Apple platforms', async () => {
    const page = await open('roadmap/', 1280, MAC);

    try {
      await page.keyboard.press('Control+K');
      await expect(isOpen(page)).resolves.toBe(false);
      await page.keyboard.press('Meta+K');
      await expect(isOpen(page)).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });

  for (const [platform, shortcut] of [
    [LINUX, 'Control+K'],
    [MAC, 'Meta+K'],
  ] as const) {
    it(`should declare ${shortcut} on the bar and the compact button on ${platform}`, async () => {
      const page = await open('roadmap/', 1280, platform);

      try {
        await expect(
          page
            .locator('mx-search-bar, mx-icon-button.search')
            .evaluateAll((elements) =>
              elements.map((element) =>
                element.getAttribute('aria-keyshortcuts'),
              ),
            ),
        ).resolves.toEqual([shortcut, shortcut]);
      } finally {
        await page.context().close();
      }
    });
  }

  it('should close on Escape and return focus to the bar', async () => {
    const page = await open();

    try {
      await page.keyboard.press('Control+K');
      await page.keyboard.press('Escape');
      await expect(isOpen(page)).resolves.toBe(false);
      await expect.poll(() => readFocus(page)).toBe('mx-search-bar');
    } finally {
      await page.context().close();
    }
  });
});

describe('G9: results from content only', { timeout: 60_000 }, () => {
  it('should find a page by a word of its content, as a link under the base with its title, section and excerpt', async () => {
    const page = await open('material-x/components/');

    try {
      await search(page, 'shipped');
      await pollStatus(page).toBe('1 result');
      await expect(readResults(page)).resolves.toEqual([
        {
          href: '/roadmap/',
          label: 'Roadmap',
          section: 'Roadmap',
          excerpt: expect.stringContaining('shipped'),
          marks: [expect.stringContaining('shipped')],
        },
      ]);
    } finally {
      await page.context().close();
    }
  });

  // "Storybook" is in the top app bar and the footer of each page, and in the
  // content of Get started alone. The footer's notice has no word of its own
  // since the spec copy's attribution says each, and WebKit searches
  // "Storybook" as "story" and "book", which the copy has (#190). So only the
  // results that mark the word itself count.
  it('should find "Storybook", which is in every page\'s chrome, only in the content that has it', async () => {
    const page = await open();

    try {
      await search(page, 'Storybook');
      await pollStatus(page).toMatch(/results?$/u);
      const marking = (await readResults(page)).filter(({ marks }) =>
        marks.some((mark) => mark.toLowerCase().includes('storybook')),
      );

      expect(marking.map(({ href }) => href)).toEqual([
        '/material-x/get-started/',
      ]);
    } finally {
      await page.context().close();
    }
  });
});

describe('SR3: the words of Home and Get started', { timeout: 60_000 }, () => {
  for (const { word, where, href, section } of [
    {
      word: 'pnpm',
      where: "Get started's pnpm tab",
      href: '/material-x/get-started/',
      section: 'Get started',
    },
    {
      word: 'mangled',
      where: "Home's Why band",
      href: '/material-x/',
      section: 'Home',
    },
  ]) {
    it(`should find a word that is only in ${where}`, async () => {
      const page = await open();

      try {
        await search(page, word);
        await pollStatus(page).toBe('1 result');
        await expect(readResults(page)).resolves.toEqual([
          expect.objectContaining({ href, section }),
        ]);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('RC5: a component by the name of the one that it replaced', () => {
  for (const [term, href] of [
    ['navigation drawer', '/material-x/components/navigation-rail/'],
    ['segmented buttons', '/material-x/components/button-groups/'],
  ] as const) {
    it(`should list ${href} for ${term}`, async () => {
      const page = await open();

      try {
        await search(page, term);
        await pollStatus(page).toMatch(/results?$/u);
        await expect(readResults(page)).resolves.toContainEqual(
          expect.objectContaining({ href, section: 'Components' }),
        );
      } finally {
        await page.context().close();
      }
    }, 60_000);
  }
});

/**
 * Cancels and records each navigation that the page starts from now on, by its
 * path. The record has it as soon as the script that starts it has run.
 */
function recordNavigations(page: Page): Promise<JSHandle<string[]>> {
  return page.evaluateHandle(() => {
    const paths: string[] = [];

    navigation.addEventListener('navigate', (event) => {
      event.preventDefault();
      paths.push(new URL(event.destination.url).pathname);
    });

    return paths;
  });
}

describe('G10: Enter follows the first result', { timeout: 60_000 }, () => {
  it('should load the first result on Enter in the field', async () => {
    const page = await open('material-x/components/');

    try {
      await search(page, 'shipped');
      await pollStatus(page).toBe('1 result');
      await Promise.all([
        page.waitForURL(`${server.url}roadmap/`),
        page.keyboard.press('Enter'),
      ]);
    } finally {
      await page.context().close();
    }
  });

  // A composition is driven through CDP, which only Chromium has.
  it.runIf(ENGINE === 'chromium')(
    'should stay on the page on Enter during a composition, and load the first result on Enter after it (#1095)',
    async () => {
      const page = await open('material-x/components/');

      try {
        const session = await page.context().newCDPSession(page);

        await page.keyboard.press('Control+K');
        await session.send('Input.imeSetComposition', {
          text: 'shipped',
          selectionStart: 7,
          selectionEnd: 7,
        });
        await expect(readResults(page)).resolves.toHaveLength(1);
        const navigations = await recordNavigations(page);

        await page.keyboard.press('Enter');
        await expect(navigations.jsonValue()).resolves.toEqual([]);

        // Commits the composition.
        await session.send('Input.insertText', { text: 'shipped' });
        await page.keyboard.press('Enter');
        await expect(navigations.jsonValue()).resolves.toEqual(['/roadmap/']);
      } finally {
        await page.context().close();
      }
    },
  );

  // Safari on macOS ends the composition before the Enter that confirms it.
  it('should stay on the page on an Enter that only its key code gives to a composition (#1095)', async () => {
    const page = await open('material-x/components/');

    try {
      await search(page, 'shipped');
      await expect(readResults(page)).resolves.toHaveLength(1);
      const navigations = await recordNavigations(page);

      await page.locator('mx-search-view').evaluate((view) => {
        view.shadowRoot!.querySelector('input')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            // oxlint-disable-next-line typescript/no-deprecated -- the listener reads it for Safari
            keyCode: 229,
            bubbles: true,
            composed: true,
          }),
        );
      });
      await expect(navigations.jsonValue()).resolves.toEqual([]);
    } finally {
      await page.context().close();
    }
  });
});

function readViewBox(page: Page): Promise<DOMRect> {
  return page
    .locator('mx-search-view')
    .evaluate(
      (view) =>
        view
          .shadowRoot!.querySelector('[part~="impl"]')!
          .getBoundingClientRect()
          .toJSON() as DOMRect,
    );
}

describe('G11: docked and full-screen', () => {
  it('should dock the view on the bar at 1280px', async () => {
    const page = await open('roadmap/', 1280);

    try {
      await page.locator('mx-search-bar').click();
      const [view, bar] = await Promise.all([
        readViewBox(page),
        page
          .locator('mx-search-bar')
          .evaluate(
            (element) =>
              element
                .shadowRoot!.querySelector('[part~="impl"]')!
                .getBoundingClientRect()
                .toJSON() as DOMRect,
          ),
      ]);

      await expect(
        page.locator('mx-search-view').getAttribute('layout'),
      ).resolves.toBe('docked');
      expect(view.width).toBeLessThan(1280);
      // The view covers the top of the bar, centered on it.
      expect(view.top).toBeCloseTo(bar.top, 0);
      expect(view.left + view.width / 2).toBeCloseTo(
        bar.left + bar.width / 2,
        0,
      );
    } finally {
      await page.context().close();
    }
  });

  it('should fill the window at 599px', async () => {
    const page = await open('roadmap/', 599);

    try {
      await page.locator('mx-icon-button.search').click();
      await expect(
        page.locator('mx-search-view').getAttribute('layout'),
      ).resolves.toBeNull();
      await expect(readViewBox(page)).resolves.toMatchObject({
        top: 0,
        left: 0,
        width: 599,
        height: 800,
      });
    } finally {
      await page.context().close();
    }
  });
});

describe('G12: excerpt as text', { timeout: 60_000 }, () => {
  it('should show markup in the content as text, with no element for it', async () => {
    const page = await open();

    try {
      await search(page, 'mx-button');
      await pollStatus(page).toMatch(/results?$/u);
      // `/material-x/components/`'s introduction and the code cards hold
      // `<mx-button>` as text, and the component pages name `mx-button` without
      // its brackets.
      const excerpts = (await readResults(page)).map(({ excerpt }) => excerpt);

      expect(excerpts).toContainEqual(expect.stringContaining('<mx-button>'));
      await expect(
        page.locator('mx-search-view mx-list-link-item mx-button').count(),
      ).resolves.toBe(0);
    } finally {
      await page.context().close();
    }
  });
});
