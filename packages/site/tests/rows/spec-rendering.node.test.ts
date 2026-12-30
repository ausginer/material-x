/**
 * A spec page's rendering (`repo:RD-162` properties 3 and 6): rows SP3 to SP6
 * of `.plan/site-spec-1/site-spec-plan.md`, read from the built pages, from
 * the site built from the fixture copy, and in the engine of the project.
 */
import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { contrast } from '../support/contrast.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  waitForFonts,
} from '../support/site.ts';
import {
  articleOf,
  attribute,
  type Element,
  findAll,
  FIXTURE_DIST,
  hasClass,
  PAGES,
  readCopyPage,
  readSpecPage,
  textOf,
} from '../support/spec.ts';

const ORIGIN = 'https://ydinjs.ausginer.com';
const BASE = '/';

/** Each page's built document, read once. */
const documents = new Map(
  await Promise.all(
    PAGES.map(
      async ({ address }) => [address, await readSpecPage(address)] as const,
    ),
  ),
);

const copies = new Map(
  await Promise.all(
    PAGES.map(
      async ({ address }) => [address, await readCopyPage(address)] as const,
    ),
  ),
);

/** An image of the copy: a line of its own, with the copy's note after it. */
const IMAGE =
  /^!\[(?<alt>(?:\\.|[^\]\\])*)\]\(<(?<src>[^>]+)>\) — (?:(?<width>\d+)×(?<height>\d+)|size not given),/gmu;

const VIDEO = /^Video: .* — .*<(?<src>[^>]+)>$/gmu;

/** The copy's tables' token comments, and its relative links to a page. */
const MARKDOWN_LINK = /\]\((?<path>[^)<>:#\s]+\.md)(?<fragment>#[^)\s]*)?\)/gu;

function documentOf(address: string): Element {
  return articleOf(documents.get(address)!);
}

describe('SP3: the copy’s text is data', () => {
  let fixture: Element;

  beforeAll(async () => {
    fixture = articleOf(await readSpecPage('components/fixture', FIXTURE_DIST));
  });

  it('should show each tag of the copy’s raw HTML as text', () => {
    expect(textOf(fixture)).toContain(
      'Text <script>window.fixtureScript = true</script> and <img src=x onerror="window.fixtureOnerror = true"> and <a href="javascript:window.fixtureLink = true">a link</a> and <style>body { display: none }</style> and a',
    );
  });

  it('should draw no element from it but its line break', () => {
    expect({
      scripts: findAll(fixture, ({ tagName }) => tagName === 'script').length,
      styles: findAll(fixture, ({ tagName }) => tagName === 'style').length,
      handlers: findAll(fixture, (element) =>
        element.attrs.some(({ name }) => name.startsWith('on')),
      ).length,
      scriptLinks: findAll(fixture, (element) =>
        /^\s*javascript:/iu.test(attribute(element, 'href') ?? ''),
      ).length,
      sourcelessImages: findAll(
        fixture,
        (element) =>
          element.tagName === 'img' && attribute(element, 'src') === 'x',
      ).length,
      breaks: findAll(fixture, ({ tagName }) => tagName === 'br').length,
    }).toEqual({
      scripts: 0,
      styles: 0,
      handlers: 0,
      scriptLinks: 0,
      sourcelessImages: 0,
      breaks: 1,
    });
  });

  it('should draw a link or an image only at an http or https address', () => {
    const page = new URL(`${BASE}material-x/spec/components/fixture/`, ORIGIN);
    const addressed = findAll(
      fixture,
      (element) =>
        attribute(element, 'href') !== undefined ||
        attribute(element, 'src') !== undefined,
    );
    const schemes = addressed.map(
      (element) =>
        URL.parse(
          attribute(element, 'href') ?? attribute(element, 'src')!,
          page,
        )?.protocol ?? 'unparsed',
    );

    expect({
      text: textOf(fixture).includes(
        'Addresses: one, two, three, four, five, six, seven, eight and ',
      ),
      others: schemes.filter(
        (scheme) => scheme !== 'http:' && scheme !== 'https:',
      ),
      link: findAll(
        fixture,
        (element) =>
          element.tagName === 'a' &&
          attribute(element, 'href') === 'https://example.com/' &&
          textOf(element) === 'eight',
      ).length,
      image: findAll(
        fixture,
        (element) =>
          element.tagName === 'img' &&
          attribute(element, 'src') === 'https://example.com/nine.png' &&
          attribute(element, 'alt') === 'nine',
      ).length,
    }).toEqual({ text: true, others: [], link: 1, image: 1 });
  });

  it('should leave out the copy’s comments', async () => {
    const html = await import('node:fs/promises').then(({ readFile }) =>
      readFile(
        resolve(FIXTURE_DIST, 'material-x/spec/components/fixture/index.html'),
        'utf8',
      ),
    );

    expect(html).not.toContain('m3-spec:tokens');
  });
});

describe('SP4: links', () => {
  const ids = new Map(
    [...documents].map(([address, document]) => [
      address,
      new Set(
        findAll(
          document,
          (element) => attribute(element, 'id') !== undefined,
        ).map((element) => attribute(element, 'id')!),
      ),
    ]),
  );

  it('should lead each link between pages to a rendered page and an id on it', () => {
    const broken: string[] = [];
    let count = 0;

    for (const [address, document] of documents) {
      const page = new URL(`${BASE}material-x/spec/${address}/`, ORIGIN);

      for (const link of findAll(
        articleOf(document),
        ({ tagName }) => tagName === 'a',
      )) {
        const href = attribute(link, 'href') ?? '';
        const target = new URL(href, page);

        if (target.origin !== ORIGIN) {
          continue;
        }

        count += 1;
        const path = target.pathname.slice(
          `${BASE}material-x/spec/`.length,
          -1,
        );
        const fragment = decodeURIComponent(target.hash.slice(1));

        if (
          !ids.has(path) ||
          (fragment !== '' && !ids.get(path)!.has(fragment))
        ) {
          broken.push(`${address}: ${href}`);
        }
      }
    }

    expect({ count: count > 1000, broken }).toEqual({
      count: true,
      broken: [],
    });
  });

  it('should resolve each relative link of each Markdown file to a served Markdown file', async () => {
    const missing: string[] = [];

    await Promise.all(
      [...copies].flatMap(([address, text]) =>
        [...text.matchAll(MARKDOWN_LINK)].map(async ({ groups }) => {
          const target = new URL(
            groups!['path']!,
            new URL(`${BASE}material-x/spec/${address}.md`, ORIGIN),
          );
          const file = resolve(
            DIST,
            decodeURIComponent(target.pathname.slice(BASE.length)),
          );

          await access(file).catch(() => {
            missing.push(`${address}: ${groups!['path']}`);
          });
        }),
      ),
    );

    expect(missing).toEqual([]);
  });

  it('should link each tab to the copy’s official address', () => {
    expect(
      PAGES.map(({ address }) =>
        findAll(documentOf(address), (element) =>
          hasClass(element, 'official-tab'),
        ).map((link) => attribute(link, 'href')),
      ),
    ).toEqual(
      PAGES.map(({ address, tabs }) =>
        tabs
          .filter(({ name }) =>
            new RegExp(`^## ${RegExp.escape(name)}$`, 'mu').test(
              copies.get(address)!,
            ),
          )
          .map(({ url }) => url),
      ),
    );
  });
});

describe('SP5: attribution', () => {
  it('should open each article with the copy’s head', () => {
    const heads = PAGES.map(({ address, tabs }) => {
      const article = documentOf(address);
      const head = article.childNodes.find(
        (child): child is Element => 'tagName' in child,
      );
      const text = head ? textOf(head) : '';
      const hrefs = head
        ? findAll(head, ({ tagName }) => tagName === 'a').map((link) =>
            attribute(link, 'href'),
          )
        : [];

      return {
        address,
        head: head !== undefined && hasClass(head, 'copy-head'),
        wins: text.includes('The official page wins'),
        official: tabs.every(({ url }) => hrefs.includes(url)),
        google: text.includes('Google LLC'),
        license: hrefs.includes('https://creativecommons.org/licenses/by/4.0/'),
      };
    });

    expect(heads).toEqual(
      PAGES.map(({ address }) => ({
        address,
        head: true,
        wins: true,
        official: true,
        google: true,
        license: true,
      })),
    );
  });

  it('should show what the copy left out in a closed disclosure', () => {
    expect(
      PAGES.map(({ address }) => {
        const details = findAll(
          documentOf(address),
          (element) => element.tagName === 'details',
        );

        return details.map((element) => [
          hasClass(element, 'left-out'),
          attribute(element, 'open'),
          findAll(element, ({ tagName }) => tagName === 'li').length,
        ]);
      }),
    ).toEqual(
      PAGES.map(({ address }) => {
        const text = copies.get(address)!;
        const start = text.indexOf('Left out of this copy:\n\n');

        if (start === -1) {
          return [];
        }

        const list = text
          .slice(start)
          .split('\n\n')[1]!
          .split('\n')
          .filter((line) => line.startsWith('- '));

        return [[true, undefined, list.length]];
      }),
    );
  });

  it('should link each tab’s official page beside its section’s heading', () => {
    expect(
      PAGES.map(({ address }) =>
        findAll(documentOf(address), (element) =>
          hasClass(element, 'tab-heading'),
        ).map((wrapper) => {
          const [heading, link] = wrapper.childNodes.filter(
            (child): child is Element => 'tagName' in child,
          );

          return [
            heading!.tagName,
            textOf(heading!),
            textOf(link!).startsWith(textOf(heading!)),
          ];
        }),
      ),
    ).toEqual(
      PAGES.map(({ address, tabs }) =>
        tabs
          .filter(({ name }) =>
            new RegExp(`^## ${RegExp.escape(name)}$`, 'mu').test(
              copies.get(address)!,
            ),
          )
          .map(({ name }) => ['h2', name, true]),
      ),
    );
  });

  it('should draw the copy’s title once, as the page’s h1', () => {
    expect(
      PAGES.map(({ address }) =>
        findAll(documents.get(address)!, ({ tagName }) => tagName === 'h1').map(
          textOf,
        ),
      ),
    ).toEqual(PAGES.map(({ title }) => [title]));
  });
});

describe('SP6: images', () => {
  it('should draw each image of the copy in its place, with its attributes', () => {
    const differing = PAGES.flatMap(({ address }) => {
      const expected = [...copies.get(address)!.matchAll(IMAGE)].map(
        ({ groups }) => ({
          src: groups!['src'],
          // An image's description as plain text: with no escapes, and its
          // code spans' text without their backticks.
          alt: groups!
            ['alt']!.replaceAll(/\\(.)/gu, '$1')
            .replaceAll(/`([^`]*)`/gu, '$1'),
          width: groups!['width'],
          height: groups!['height'],
          loading: 'lazy',
          referrerpolicy: 'no-referrer',
        }),
      );
      const drawn = findAll(
        documentOf(address),
        ({ tagName }) => tagName === 'img',
      ).map((image) => ({
        src: attribute(image, 'src'),
        alt: attribute(image, 'alt'),
        width: attribute(image, 'width'),
        height: attribute(image, 'height'),
        loading: attribute(image, 'loading'),
        referrerpolicy: attribute(image, 'referrerpolicy'),
      }));

      return JSON.stringify(drawn) === JSON.stringify(expected)
        ? []
        : [{ address, expected: expected.length, drawn: drawn.length }];
    });

    expect(differing).toEqual([]);
  });

  it('should leave out the copy’s note after each image', () => {
    expect(
      PAGES.filter(({ address }) =>
        textOf(documentOf(address)).includes('m3-spec-images'),
      ).map(({ address }) => address),
    ).toEqual([]);
  });

  it('should keep each video a line of text with its link', () => {
    const missing = PAGES.flatMap(({ address }) => {
      const hrefs = new Set(
        findAll(documentOf(address), ({ tagName }) => tagName === 'a').map(
          (link) => attribute(link, 'href'),
        ),
      );

      return [...copies.get(address)!.matchAll(VIDEO)]
        .map(({ groups }) => groups!['src']!)
        .filter((src) => !hrefs.has(src))
        .map((src) => `${address}: ${src}`);
    });

    expect(missing).toEqual([]);
  });

  describe('in the browser', () => {
    let browser: Browser;
    let server: SiteServer;

    beforeAll(async () => {
      [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
    });

    afterAll(async () => {
      await Promise.all([browser.close(), server.close()]);
    });

    /**
     * Each image's box on `components/navigation-rail` at 599px, against the
     * article's width, in `scheme`. No image loads: the row reads the boxes
     * that the copy's sizes give.
     */
    async function readImages(scheme: 'light' | 'dark') {
      const page = await openPage(browser, {
        viewport: { width: 599, height: 800 },
        colorScheme: scheme,
      });
      const { origin } = new URL(server.url);
      await page
        .context()
        .route('**/*', (route) =>
          new URL(route.request().url()).origin === origin
            ? route.continue()
            : route.abort('blockedbyclient'),
        );
      await page.goto(
        `${server.url}material-x/spec/components/navigation-rail/`,
      );

      return await page.evaluate(() => {
        const article = document.querySelector('.spec-article')!;
        const { width } = article.getBoundingClientRect();

        return [...article.querySelectorAll('img')].map((image) => {
          const box = image.getBoundingClientRect();
          return {
            fits: box.width <= width + 0.5,
            ratio: !image.hasAttribute('width')
              ? null
              : Math.abs(
                  box.width / box.height -
                    Number(image.getAttribute('width')) /
                      Number(image.getAttribute('height')),
                ) < 0.02,
            surface: getComputedStyle(image).backgroundColor,
            text: getComputedStyle(image).color,
          };
        });
      });
    }

    it('should draw no image wider than the article at 599px, each keeping its ratio', async () => {
      const images = await readImages('light');

      expect({
        count: images.length,
        wide: images.filter(({ fits }) => !fits).length,
        distorted: images.filter(({ ratio }) => ratio === false).length,
      }).toEqual({ count: 50, wide: 0, distorted: 0 });
    });

    it('should draw each image on a light surface in the dark theme', async () => {
      const images = await readImages('dark');

      expect(new Set(images.map(({ surface }) => surface))).toEqual(
        new Set(['rgb(255, 255, 255)']),
      );
    });

    for (const scheme of ['light', 'dark'] as const) {
      it(`should draw each image's alt text at 4.5:1 or more with its surface in the ${scheme} scheme (#1079)`, async () => {
        const images = await readImages(scheme);

        expect(images.length).toBeGreaterThan(0);
        expect(
          images
            .map(({ text, surface }) => ({
              text,
              surface,
              ratio: contrast(text, surface),
            }))
            .filter(({ ratio }) => ratio < 4.5),
        ).toEqual([]);
      });
    }
  });
});

describe("#1079: a table's first column", () => {
  let browser: Browser;
  let server: SiteServer;

  beforeAll(async () => {
    [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
  });

  afterAll(async () => {
    await Promise.all([browser.close(), server.close()]);
  });

  /** The spec page of `address` at `width`, with its fonts loaded. */
  async function openSpec(address: string, width: number): Promise<Page> {
    const page = await openPage(browser, { viewport: { width, height: 900 } });
    await page.goto(`${server.url}material-x/spec/${address}/`);
    await waitForFonts(page);

    return page;
  }

  for (const address of [
    'components/all-buttons',
    'foundations/content-design/style-guide',
  ]) {
    it(`should keep the first table of ${address} inside its area at 1280px, with a first column that isn't the widest`, async () => {
      const page = await openSpec(address, 1280);

      try {
        const { overflow, columns } = await page.evaluate(() => {
          const area = document.querySelector('.spec-article .table-scroll')!;

          return {
            overflow: area.scrollWidth - area.clientWidth,
            columns: Array.from(
              area.querySelectorAll('tbody tr:first-child > *'),
              (cell) => cell.getBoundingClientRect().width,
            ),
          };
        });

        expect(overflow).toBe(0);
        expect(columns[0]).toBeLessThan(Math.max(...columns));
      } finally {
        await page.context().close();
      }
    });
  }

  for (const width of [360, 1280]) {
    it(`should keep each token's name on one line with its copy button at ${width}px`, async () => {
      const page = await openSpec('components/buttons', width);

      try {
        const { count, broken } = await page.evaluate(() => {
          const range = document.createRange();
          const buttons = [
            ...document.querySelectorAll<HTMLElement>(
              '.spec-article td > .copy-token',
            ),
          ];

          return {
            count: buttons.length,
            // A line of the name that the button's middle isn't on.
            broken: buttons
              .filter((button) => {
                const { top, bottom } = button.getBoundingClientRect();
                const middle = (top + bottom) / 2;
                range.selectNodeContents(button.parentElement!);
                range.setEndBefore(button);

                return [...range.getClientRects()].some(
                  (line) => line.top > middle || line.bottom < middle,
                );
              })
              .map(({ dataset }) => dataset['token']),
          };
        });

        expect(count).toBeGreaterThan(0);
        expect(broken).toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }
});
