/**
 * The rows of the site's old addresses: A-1, A-2, A-3, A-5, A-8 and A-9 of
 * `.plan/ydinjs-site-1/ydinjs-site-plan.md` (`repo:RD-276`). PB1 of
 * `publish.node.test.ts` is A-4, and `docs-smoke` holds A-6, A-7 and A-10.
 *
 * `tests/fixture/old-sitemap.xml` is the last sitemap of the site at
 * `ausginer.github.io/material-x/`. GitHub redirects each address under it to
 * the same path of the new domain, where these rows start.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { byTag, readPage } from '../support/home.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  isRedirect,
  launchBrowser,
  openPage,
  readBuiltFile,
} from '../support/site.ts';
import { attribute } from '../support/spec.ts';

const OLD_ROOT = 'https://ausginer.github.io/material-x/';
const ROOT = 'https://ydinjs.ausginer.com/';

/** The paths under `root` that `sitemap` lists. */
function pathsOf(sitemap: string, root: string): string[] {
  return [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/gu)].map(([, address]) => {
    expect(address!.startsWith(root)).toBe(true);
    return address!.slice(root.length);
  });
}

const oldPaths = pathsOf(
  await readFile(
    resolve(import.meta.dirname, '../fixture/old-sitemap.xml'),
    'utf8',
  ),
  OLD_ROOT,
);
const paths = pathsOf(await readBuiltFile('sitemap.xml'), ROOT);
/** Whether `path`, which ends in a slash or is empty, has a redirect. */
const hasMoved = (path: string) => isRedirect(`${path}index.html`);
/** The old path and the new one of each page that has moved. */
const moves = oldPaths
  .filter(hasMoved)
  .map((path) => [path, `material-x/${path}`] as const);
/** The same for the addresses that only the output's copy of itself gave. */
const copyMoves = [
  'roadmap/',
  'api/',
  'api/box-quad/',
  'api/core/',
  'storybook/',
].map((path) => [`material-x/${path}`, path] as const);

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

/**
 * Goes to `path` from the page's script, as a link of the page does, and
 * returns where the tab ends.
 */
async function follow(page: Page, path: string): Promise<string> {
  const start = page.url();
  await page.evaluate((address) => {
    location.href = address;
  }, `${server.url}${path}`);
  // A page that goes nowhere stays at its address, and the row reads that.
  await page
    .waitForURL(
      ({ href, pathname }) => href !== start && !hasMoved(pathname.slice(1)),
      { timeout: 5000 },
    )
    .catch(() => {});

  return page.url().slice(server.url.length);
}

/**
 * Answers each address that isn't a redirect with an empty page. It stands in
 * for the pages that a row doesn't read, and for Storybook and the packages'
 * sections of the API reference, which the site's build doesn't hold.
 */
async function standInForPages(page: Page): Promise<void> {
  await page.route(
    ({ pathname }) => !hasMoved(pathname.slice(1)),
    (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  );
}

/** The `href` of each link that the redirect at `path` shows. */
async function readLinks(path: string) {
  return byTag(await readPage(path), 'a').map((link) =>
    attribute(link, 'href'),
  );
}

/** Each address that the redirect at `path` names as canonical. */
async function readCanonicals(path: string) {
  return byTag(await readPage(path), 'link')
    .filter((link) => attribute(link, 'rel') === 'canonical')
    .map((link) => attribute(link, 'href'));
}

describe('A-1: each old address', () => {
  it('should end at the page of the new sitemap with the same path, under /material-x/ where it moved', async () => {
    const page = await openPage(browser);

    try {
      await standInForPages(page);
      await page.goto(`${server.url}roadmap/`);

      const ends: string[] = [];

      for (const path of oldPaths) {
        // oxlint-disable-next-line no-await-in-loop -- one tab
        ends.push(await follow(page, path));
      }

      expect(ends).toEqual(
        oldPaths.map((path) => (hasMoved(path) ? `material-x/${path}` : path)),
      );
      expect(ends.filter((path) => !paths.includes(path))).toEqual([]);
    } finally {
      await page.context().close();
    }
  }, 120_000);
});

describe('A-2: a redirect', () => {
  const OLD = 'components/buttons/?a=b&c#tokens';

  it('should keep the query and the fragment', async () => {
    const page = await openPage(browser);

    try {
      await page.goto(`${server.url}roadmap/`);

      await expect(follow(page, OLD)).resolves.toBe(`material-x/${OLD}`);
    } finally {
      await page.context().close();
    }
  });

  it('should lead Back to the page before', async () => {
    const page = await openPage(browser);

    try {
      await page.goto(`${server.url}roadmap/`);
      await follow(page, OLD);
      await page.goBack();

      expect(page.url()).toBe(`${server.url}roadmap/`);
    } finally {
      await page.context().close();
    }
  });
});

describe('A-3: a redirect with scripts disabled', () => {
  it.each(['', 'components/buttons/'])('should lead /%s on', async (path) => {
    const page = await openPage(browser, { javaScriptEnabled: false });

    try {
      await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });
      await page.waitForURL(`${server.url}material-x/${path}`);

      await expect(page.locator('main h1').count()).resolves.toBe(1);
    } finally {
      await page.context().close();
    }
  });

  it('should have a link to the new address', async () => {
    const links = await Promise.all(moves.map(([path]) => readLinks(path)));

    expect(links).toEqual(moves.map(([, path]) => [`/${path}`]));
  });
});

describe('A-5: what lists the pages', () => {
  it('should give each redirect its new address as canonical', async () => {
    const canonicals = await Promise.all(
      moves.map(([path]) => readCanonicals(path)),
    );

    expect(canonicals).toEqual(moves.map(([, path]) => [`${ROOT}${path}`]));
  });

  // PB2 reads the sitemap.
  it('should find by the search the pages of the sitemap and no redirect', async () => {
    const page = await openPage(browser);

    try {
      await page.goto(`${server.url}roadmap/`);

      // A string, because Vitest rewrites an `import()` in a function.
      const found = await page.evaluate<readonly string[]>(`(async () => {
        const pagefind = await import('/pagefind/pagefind.js');
        await pagefind.options({ baseUrl: '/' });
        const { results } = await pagefind.search(null);
        const data = await Promise.all(results.map((result) => result.data()));

        return data.map(({ url }) => url);
      })()`);

      expect(found.toSorted()).toEqual(
        paths.map((path) => `/${path}`).toSorted(),
      );
    } finally {
      await page.context().close();
    }
  });
});

describe('A-8: an address that only the copy under /material-x/ gave', () => {
  it.each([
    ...copyMoves.map(([path, end]) => [
      `${path}?a=b&c#tokens`,
      `${end}?a=b&c#tokens`,
    ]),
    [
      'material-x/storybook/?path=/docs/x--docs&globals=theme:dark#y',
      'storybook/?path=/docs/x--docs&globals=theme:dark#y',
    ],
  ])(
    'should lead /%s to /%s, and Back to the page before',
    async (path, end) => {
      const page = await openPage(browser);

      try {
        await standInForPages(page);
        await page.goto(`${server.url}material-x/components/`);

        await expect(follow(page, path)).resolves.toBe(end);

        await page.goBack();

        expect(page.url()).toBe(`${server.url}material-x/components/`);
      } finally {
        await page.context().close();
      }
    },
  );
});

// PB2 reads the sitemap, and A-5 the search.
describe('A-9: the redirect of such an address', () => {
  it.each(copyMoves)(
    'should lead /%s to /%s with scripts disabled',
    async (path, end) => {
      const page = await openPage(browser, { javaScriptEnabled: false });

      try {
        await standInForPages(page);
        await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });
        await page.waitForURL(`${server.url}${end}`, { timeout: 5000 });
      } finally {
        await page.context().close();
      }
    },
  );

  it.each(copyMoves)(
    'should have at /%s a link to /%s, and name it as canonical',
    async (path, end) => {
      await expect(
        Promise.all([readLinks(path), readCanonicals(path)]),
      ).resolves.toEqual([[`/${end}`], [`${ROOT}${end}`]]);
    },
  );
});
