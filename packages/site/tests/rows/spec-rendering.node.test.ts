/**
 * A spec page's rendering (`repo:RD-162` properties 3 and 6, `repo:RD-283`,
 * `repo:RD-289`): rows SP3 to SP6 of `.plan/site-spec-1/site-spec-plan.md`, the
 * rows of `.plan/spec-rows-1/spec-rows-plan.md` and those of the token names in
 * `.plan/spec-navigation-1/spec-navigation-plan.md`, read from the built pages, from
 * the site built from the fixture copy, and in the engine of the project.
 */
import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import type { Browser, Page } from 'playwright';
import { PNG } from 'pngjs';
import { markdownToMdast, type MdastNode } from 'satteri';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readMark } from '../../src/spec/marks.ts';
import type { Schemes } from '../../src/theme/schemes.ts';
import '../support/require-build.ts';
import { contrast } from '../support/contrast.ts';
import { png } from '../support/png.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  readBuiltFile,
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

/** The copy's note after an image, and its line for a video. */
const IMAGE =
  /^!\[(?<alt>(?:\\.|[^\]\\])*)\]\(<(?<src>[^>]+)>\) — (?:(?<width>\d+)×(?<height>\d+)|size not given),/u;
const VIDEO =
  /^Video: (?<alt>.*) — (?:(?<width>\d+)×(?<height>\d+)|size not given), <(?<src>[^>]+)>$/u;

const LABELS: Readonly<Record<string, string>> = {
  '**Do**': 'do',
  "**Don't**": 'dont',
  '**Caution**': 'caution',
};

/** Each cell's width in a row of 1,024px, by its share of the row's. */
const CELL_WIDTHS: Readonly<Record<string, number>> = {
  '1/3': 328,
  '1/2': 502,
  '2/3': 676,
};

/** An image or a video of the copy. */
type Medium = Readonly<{
  kind: 'img' | 'video';
  src: string;
  /** Its alt text as plain text. */
  alt: string;
  /** The file's size, if the copy gives it. */
  size: readonly [number, number] | null;
  /** Its cell's share, or `null` outside a row. */
  share: number | null;
  /** The width of its cell in a row of 1,024px, or 1,024 outside a row. */
  width: number;
  /** The label in the paragraph after it, or `null`. */
  label: string | null;
}>;

/** A row's cell, as the copy's Markdown marks it. */
type CopyCell = { share: number; lines: string[] };

/** The rows, the images and the videos of a page of the copy, in its order. */
type CopyLayout = Readonly<{ rows: CopyCell[][]; media: Medium[] }>;

function readLayout(markdown: string): CopyLayout {
  const lines = markdown.split('\n');
  const rows: CopyCell[][] = [];
  const media: Array<Omit<Medium, 'width'> & { cells: CopyCell[] | null }> = [];
  let cells: CopyCell[] | null = null;

  for (const [index, line] of lines.entries()) {
    const share = /^<!-- m3-spec:cell \{"share":(\d)\} -->$/u.exec(line)?.[1];

    if (line === '<!-- m3-spec:row -->') {
      cells = [];
      rows.push(cells);
    } else if (line === '<!-- /m3-spec:row -->') {
      cells = null;
    } else if (share) {
      cells!.push({ share: Number(share), lines: [] });
    } else {
      cells?.at(-1)?.lines.push(line);
      const image = IMAGE.exec(line)?.groups;
      const file = image ?? VIDEO.exec(line)?.groups;

      if (file) {
        media.push({
          kind: image ? 'img' : 'video',
          src: file['src']!,
          // An alt text as plain text: with no escapes, and its code spans'
          // text without their backticks.
          alt: file['alt']!.replaceAll(/\\(.)/gu, '$1').replaceAll(
            /`([^`]*)`/gu,
            '$1',
          ),
          size: file['width']
            ? [Number(file['width']), Number(file['height'])]
            : null,
          label: LABELS[lines[index + 2] ?? ''] ?? null,
          share: cells?.at(-1)!.share ?? null,
          cells,
        });
      }
    }
  }

  return {
    rows,
    media: media.map(({ cells: row, ...medium }) => ({
      ...medium,
      width: row
        ? CELL_WIDTHS[
            `${medium.share}/${row.reduce((sum, { share }) => sum + share, 0)}`
          ]!
        : 1024,
    })),
  };
}

const layouts = new Map(
  [...copies].map(([address, text]) => [address, readLayout(text)] as const),
);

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

  it('should draw an image without a size at another address as its alt text, with no picture (repo:RD-282)', () => {
    expect({
      paragraphs: findAll(
        fixture,
        (element) => element.tagName === 'p' && textOf(element) === 'ten',
      ).length,
      pictures: findAll(
        fixture,
        ({ tagName }) => tagName === 'picture' || tagName === 'source',
      ).length,
    }).toEqual({ paragraphs: 1, pictures: 0 });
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
        const details = findAll(documentOf(address), (element) =>
          hasClass(element, 'left-out'),
        );

        return details.map((element) => [
          element.tagName === 'details',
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

describe('#1346: bold text', () => {
  /** The texts under `node` that aren't in code. */
  function proseOf(node: Element): string[] {
    return node.childNodes.flatMap((child) => {
      if ('value' in child) {
        return [child.value];
      }

      return 'tagName' in child && child.tagName !== 'code'
        ? proseOf(child)
        : [];
    });
  }

  it('should show no bold mark of the copy as text', () => {
    expect(
      PAGES.flatMap(({ address }) =>
        proseOf(documentOf(address))
          .filter((text) => text.includes('**'))
          .map((text) => `${address}: ${text}`),
      ),
    ).toEqual([]);
  });

  it('should draw the title of the emphasized type scale’s table in bold', () => {
    expect(
      findAll(
        documentOf('styles/typography'),
        (element) =>
          element.tagName === 'strong' &&
          textOf(element) === 'Type scale - Emphasized',
      ).length,
    ).toBe(1);
  });
});

/** An element's children that are elements. */
function childElements(element: Element): Element[] {
  return element.childNodes.filter(
    (child): child is Element => 'tagName' in child,
  );
}

/** A text without its white space, in which a block's drawing may differ. */
function squeeze(value: string): string {
  return value.replaceAll(/\s+/gu, '');
}

function mdastText(node: MdastNode): string {
  if (node.type === 'text' || node.type === 'inlineCode') {
    return node.value;
  }

  return 'children' in node ? node.children.map(mdastText).join('') : '';
}

const BLOCK_TAGS: Readonly<Record<string, string>> = {
  blockquote: 'blockquote',
  code: 'pre',
  paragraph: 'p',
  table: 'div',
};

/**
 * Each block of a cell's Markdown, as its element's name and its text without
 * white space. An image's or a video's paragraph has its kind for a text.
 */
function readCopyBlocks(lines: readonly string[]): string[] {
  return markdownToMdast(lines.join('\n'), {
    features: { smartPunctuation: false },
  }).children.flatMap((block) => {
    if (block.type === 'html') {
      return [];
    }

    const line = mdastText(block);
    const medium =
      block.type === 'paragraph' &&
      (block.children[0]?.type === 'image'
        ? 'img'
        : /^Video: .* — .*https?:/su.test(line) && 'video');
    const tag =
      block.type === 'heading'
        ? `h${block.depth}`
        : block.type === 'list'
          ? block.ordered
            ? 'ol'
            : 'ul'
          : BLOCK_TAGS[block.type];

    return [
      `${tag} ${medium || squeeze(block.type === 'code' ? block.value : line)}`,
    ];
  });
}

function readDrawnBlocks(cell: Element): string[] {
  return childElements(cell).map((block) => {
    const medium = childElements(block).find(({ tagName }) =>
      ['img', 'video'].includes(tagName),
    );

    return `${block.tagName} ${medium?.tagName ?? squeeze(textOf(block))}`;
  });
}

describe('Material’s rows (repo:RD-283)', () => {
  it('should draw each row of the copy as its cells, with their shares and their blocks, in order', () => {
    const differing = PAGES.flatMap(({ address }) => {
      const expected = layouts
        .get(address)!
        .rows.map((cells) =>
          cells.map(({ share, lines }) => [
            String(share),
            ...readCopyBlocks(lines),
          ]),
        );
      const drawn = findAll(documentOf(address), (element) =>
        hasClass(element, 'spec-row'),
      ).map((row) =>
        childElements(row).map((cell) => [
          attribute(cell, 'data-share'),
          ...readDrawnBlocks(cell),
        ]),
      );

      return JSON.stringify(drawn) === JSON.stringify(expected)
        ? []
        : [
            {
              address,
              expected: expected.length,
              drawn: drawn.length,
              first: expected.findIndex(
                (row, index) =>
                  JSON.stringify(row) !== JSON.stringify(drawn[index]),
              ),
            },
          ];
    });

    expect({
      count: [...layouts.values()].some(({ rows }) => rows.length > 0),
      differing,
    }).toEqual({ count: true, differing: [] });
  });

  it('should leave no mark in a page', () => {
    const comments = (node: Element): string[] =>
      node.childNodes.flatMap((child) =>
        child.nodeName === '#comment'
          ? [(child as unknown as { data: string }).data]
          : 'tagName' in child
            ? comments(child)
            : [],
      );

    expect(
      PAGES.flatMap(({ address }) => comments(documentOf(address))),
    ).toEqual([]);
  });

  it('should end the copy’s head before its first row', () => {
    expect(
      PAGES.filter(({ address }) =>
        findAll(documentOf(address), (element) =>
          hasClass(element, 'copy-head'),
        ).some(
          (head) =>
            findAll(head, (element) => hasClass(element, 'spec-row')).length >
            0,
        ),
      ),
    ).toEqual([]);
  });

  it('should refuse a mark in a form that the copy doesn’t write', () => {
    expect(readMark('<!-- m3-spec:cell {"share":2} -->')).toEqual({
      kind: 'cell',
      share: 2,
    });
    expect(readMark('<!-- m3-spec:tokens {"type":"COLOR"} -->')).toBeNull();
    expect(() => readMark('<!-- m3-spec:cell {"share":3} -->')).toThrow(
      /a mark that the site can't read/u,
    );
    expect(() => readMark('<!-- m3-spec:column -->')).toThrow(
      /a mark that the site can't read/u,
    );
  });
});

describe('SP6: images and videos', () => {
  it('should draw each image and video of the copy in its place, at its cell’s width and its file’s ratio, with its attributes', () => {
    const differing = PAGES.flatMap(({ address }) => {
      const expected = layouts
        .get(address)!
        .media.map(({ kind, src, alt, size, width }) => ({
          kind,
          src,
          name: alt === 'no alt text' ? null : alt,
          width: String(width),
          height: size ? String(Math.round((width * size[1]) / size[0])) : null,
          rest:
            kind === 'img'
              ? { loading: 'lazy', referrerpolicy: 'no-referrer' }
              : {
                  controls: '',
                  muted: '',
                  loop: '',
                  playsinline: '',
                  preload: 'none',
                },
        }));
      const drawn = findAll(documentOf(address), ({ tagName }) =>
        ['img', 'video', 'picture'].includes(tagName),
      ).map((element) => {
        const {
          src,
          alt,
          'aria-label': label,
          width,
          height,
          ...rest
        } = Object.fromEntries(
          element.attrs.map(({ name, value }) => [name, value]),
        );

        return {
          kind: element.tagName,
          src,
          name: (element.tagName === 'img' ? alt : label) ?? null,
          width,
          height: height ?? null,
          rest,
        };
      });
      const first = expected.findIndex(
        (medium, index) => !isDeepStrictEqual(medium, drawn[index]),
      );

      return first === -1 && drawn.length === expected.length
        ? []
        : [
            {
              address,
              counts: [expected.length, drawn.length],
              expected: expected[first],
              drawn: drawn[first],
            },
          ];
    });

    expect(differing).toEqual([]);
  });

  it('should leave out what the copy writes after each image and video', () => {
    expect(
      PAGES.filter(({ address }) =>
        /m3-spec-images|size not given|Video: /u.test(
          textOf(documentOf(address)),
        ),
      ).map(({ address }) => address),
    ).toEqual([]);
  });

  it('should give each video a link to its file for a browser that can’t play it', () => {
    expect(
      PAGES.flatMap(({ address }) =>
        findAll(
          documentOf(address),
          ({ tagName }) => tagName === 'video',
        ).filter((video) => {
          const [link, ...others] = childElements(video);

          return (
            others.length > 0 ||
            link?.tagName !== 'a' ||
            attribute(link, 'href') !== attribute(video, 'src') ||
            textOf(link) === ''
          );
        }),
      ).length,
    ).toBe(0);
  });

  it('should give each spec page the referrer policy no-referrer', () => {
    expect(
      PAGES.filter(
        ({ address }) =>
          findAll(
            documents.get(address)!,
            (element) =>
              element.tagName === 'meta' &&
              attribute(element, 'name') === 'referrer' &&
              attribute(element, 'content') === 'no-referrer',
          ).length !== 1,
      ),
    ).toEqual([]);
  });

  it('should keep a video at any other address a line of text', async () => {
    const fixture = articleOf(
      await readSpecPage('components/fixture', FIXTURE_DIST),
    );

    expect({
      text: textOf(fixture).includes(
        'Video: A script — 1352×600, javascript:alert(3)',
      ),
      videos: findAll(fixture, ({ tagName }) => tagName === 'video').map(
        (video) => attribute(video, 'src'),
      ),
    }).toEqual({ text: true, videos: ['https://example.com/ten.mp4'] });
  });
});

describe('Labels (repo:RD-283)', () => {
  /** Each label of an article: its kind, its text and what is before it. */
  function readLabels(article: Element) {
    return findAll(article, (element) => hasClass(element, 'spec-label')).map(
      (label) => {
        const siblings = childElements(label.parentNode as Element);
        const [icon, word, ...rest] = childElements(label);

        return {
          kind: attribute(label, 'data-label'),
          text: textOf(label),
          after: childElements(siblings[siblings.indexOf(label) - 1]!)[0]
            ?.tagName,
          icon: [
            attribute(icon!, 'data-icon'),
            attribute(icon!, 'aria-hidden'),
            textOf(icon!),
          ],
          word: word?.tagName,
          rest: rest.length,
        };
      },
    );
  }

  const ICONS: Readonly<Record<string, readonly [string, string]>> = {
    do: ['Do', 'check'],
    dont: ["Don't", 'close'],
    caution: ['Caution', 'priority_high'],
  };

  it('should draw the paragraph of a bold Do, Don’t or Caution after an image or a video as its label', () => {
    const differing = PAGES.filter(({ address }) => {
      const expected = layouts.get(address)!.media.flatMap(({ kind, label }) =>
        label
          ? [
              {
                kind: label,
                text: ICONS[label]![0],
                after: kind,
                icon: [ICONS[label]![1], 'true', ''],
                word: 'strong',
                rest: 0,
              },
            ]
          : [],
      );

      return !isDeepStrictEqual(readLabels(documentOf(address)), expected);
    }).map(({ address }) => address);
    const kinds = new Set(
      [...layouts.values()].flatMap(({ media }) =>
        media.flatMap(({ kind, label }) => (label ? [`${label} ${kind}`] : [])),
      ),
    );

    expect({ kinds: kinds.size, differing }).toEqual({
      kinds: 6,
      differing: [],
    });
  });

  it('should draw no other paragraph as a label', async () => {
    const fixture = articleOf(
      await readSpecPage('components/fixture', FIXTURE_DIST),
    );

    // The fixture also has a bold Do after a text, and a custom name after an
    // image.
    expect(readLabels(fixture).map(({ kind, after }) => [kind, after])).toEqual(
      [['caution', 'video']],
    );
  });
});

describe('Rows, images, videos and labels in the browser (repo:RD-283)', () => {
  let browser: Browser;
  let server: SiteServer;

  beforeAll(async () => {
    [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
  });

  afterAll(async () => {
    await Promise.all([browser.close(), server.close()]);
  });

  /**
   * The spec page of `address` in a window of `width`. No image or video loads,
   * so a row reads the boxes that the page gives them.
   */
  async function openSpec(
    address: string,
    width: number,
    colorScheme: 'light' | 'dark' = 'light',
  ): Promise<Page> {
    const page = await openPage(browser, {
      viewport: { width, height: 1000 },
      colorScheme,
    });
    // Each image gets a file of its size, because WebKit draws an image whose
    // request failed as high as its alt text, whatever its size is.
    const files = new Map(
      layouts
        .get(address)!
        .media.filter(({ kind }) => kind === 'img')
        .map(({ src, size }) => [src, png(...(size ?? [1024, 600]))]),
    );
    await page.context().route(
      (url) => files.has(url.href),
      (route) =>
        route.fulfill({
          contentType: 'image/png',
          body: files.get(route.request().url())!,
        }),
    );
    await page.goto(`${server.url}material-x/spec/${address}/`);
    await waitForFonts(page);

    return page;
  }

  /** The first page of the copy with a row of the shares `shares`. */
  function pageWithRow(shares: string): string {
    return PAGES.find(({ address }) =>
      layouts
        .get(address)!
        .rows.some(
          (cells) => cells.map(({ share }) => share).join('+') === shares,
        ),
    )!.address;
  }

  /** Each row of the page's article, by its cells' boxes. */
  function readRows(page: Page) {
    return page.evaluate(() => {
      const article = document
        .querySelector('.spec-article')!
        .getBoundingClientRect();

      return {
        width: article.width,
        rows: [...document.querySelectorAll('.spec-row')].map((row) => {
          const box = row.getBoundingClientRect();
          const cells = Array.from(row.children, (cell) => {
            const { left, right, top, bottom, width, height } =
              cell.getBoundingClientRect();

            return {
              share: (cell as HTMLElement).dataset['share']!,
              isEmpty: cell.childElementCount === 0,
              left,
              right,
              top,
              bottom,
              width,
              height,
              media: Array.from(
                cell.querySelectorAll('img, video'),
                (medium) => medium.getBoundingClientRect().width,
              ),
            };
          });

          return {
            shares: cells.map(({ share }) => share).join('+'),
            start: box.left - article.left,
            width: box.width,
            cells,
          };
        }),
      };
    });
  }

  for (const [shares, widths] of [
    ['1+2', [328, 676]],
    ['2+1', [676, 328]],
    ['1+1', [502, 502]],
    ['1+1+1', [328, 328, 328]],
  ] as const) {
    for (const [windowWidth, articleWidth] of [
      [1440, 1024],
      [2560, 1792],
    ] as const) {
      it(`should draw a row of ${shares} side by side as Material does, in a window of ${windowWidth}px`, async () => {
        const page = await openSpec(pageWithRow(shares), windowWidth);

        try {
          const { width, rows } = await readRows(page);
          const own = rows.filter((row) => row.shares === shares);

          expect(width).toBe(articleWidth);
          expect(own.length).toBeGreaterThan(0);

          for (const row of own) {
            expect(row.start).toBeCloseTo(0, 0);
            expect(row.width).toBeCloseTo(1024, 0);

            for (const [index, cell] of row.cells.entries()) {
              expect(Math.abs(cell.width - widths[index]!)).toBeLessThan(1);
              expect(cell.top).toBeCloseTo(row.cells[0]!.top, 0);

              if (index > 0) {
                expect(cell.left - row.cells[index - 1]!.right).toBeCloseTo(
                  20,
                  0,
                );
              }

              for (const medium of cell.media) {
                expect(medium).toBeCloseTo(cell.width, 0);
              }
            }
          }
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it('should draw the cells side by side in an article of 784px', async () => {
    const page = await openSpec(pageWithRow('1+2'), 1200);

    try {
      const { width, rows } = await readRows(page);

      expect(width).toBe(784);
      expect(
        rows.filter(({ cells }) =>
          cells.some(({ top }) => Math.abs(top - cells[0]!.top) > 1),
        ),
      ).toEqual([]);
    } finally {
      await page.context().close();
    }
  });

  for (const windowWidth of [1024, 599]) {
    it(`should draw the cells one under another, each as wide as the article, in a window of ${windowWidth}px`, async () => {
      // A page with an empty cell.
      const { address } = PAGES.find((page) =>
        layouts
          .get(page.address)!
          .rows.some((cells) =>
            cells.some(({ lines }) => lines.join('') === ''),
          ),
      )!;
      const page = await openSpec(address, windowWidth);

      try {
        const { width, rows } = await readRows(page);
        const cells = rows.flatMap((row) => row.cells);

        expect(cells.some(({ isEmpty }) => isEmpty)).toBe(true);
        expect(
          cells.filter(
            (cell) =>
              Math.abs(cell.width - width) > 1 ||
              cell.media.some((medium) => Math.abs(medium - width) > 1) ||
              (cell.isEmpty && cell.height !== 0),
          ),
        ).toEqual([]);
        expect(
          rows.filter((row) =>
            row.cells.some(
              ({ top }, index) =>
                index > 0 && top < row.cells[index - 1]!.bottom,
            ),
          ),
        ).toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }

  /** The page of the copy with the most videos, which has images too. */
  const [videoPage] = [...layouts]
    .map(([address, { media }]) => ({
      address,
      videos: media.filter(({ kind }) => kind === 'video'),
    }))
    .sort((a, b) => b.videos.length - a.videos.length);

  /** Each image and video of the page's article, by its box and its colors. */
  function readMedia(page: Page) {
    return page.evaluate(() => {
      const article = document.querySelector('.spec-article')!;
      const { width } = article.getBoundingClientRect();

      return Array.from(
        article.querySelectorAll<HTMLImageElement | HTMLVideoElement>(
          'img, video',
        ),
        (medium) => {
          const box = medium.getBoundingClientRect();
          const { backgroundColor, color } = getComputedStyle(medium);

          return {
            kind: medium.localName,
            isAlone: medium.closest('.spec-row') === null,
            fits: box.width <= Math.min(width, 1024) + 0.5,
            width: box.width,
            isDistorted:
              medium.hasAttribute('height') &&
              Math.abs(
                box.width / box.height -
                  Number(medium.getAttribute('width')) /
                    Number(medium.getAttribute('height')),
              ) >= 0.02,
            surface: backgroundColor,
            text: color,
          };
        },
      );
    });
  }

  for (const windowWidth of [599, 2560]) {
    it(`should draw no image or video wider than the article or 1024px in a window of ${windowWidth}px, each keeping its ratio`, async () => {
      const page = await openSpec(videoPage!.address, windowWidth);

      try {
        const media = await readMedia(page);

        expect({
          count: media.length,
          kinds: new Set(media.map(({ kind }) => kind)).size,
          wide: media.filter(({ fits }) => !fits).length,
          distorted: media.filter(({ isDistorted }) => isDistorted).length,
        }).toEqual({
          count: layouts.get(videoPage!.address)!.media.length,
          kinds: 2,
          wide: 0,
          distorted: 0,
        });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should draw an image alone 1024px wide in a window of 2560px', async () => {
    const page = await openSpec('components/buttons', 2560);

    try {
      const alone = (await readMedia(page)).filter(({ isAlone }) => isAlone);

      expect(new Set(alone.map(({ width }) => width))).toEqual(new Set([1024]));
    } finally {
      await page.context().close();
    }
  });

  for (const scheme of ['light', 'dark'] as const) {
    it(`should draw each image on a light surface, with its alt text at 4.5:1 or more, in the ${scheme} scheme (#1079)`, async () => {
      const page = await openSpec(videoPage!.address, 599, scheme);

      try {
        const images = (await readMedia(page)).filter(
          ({ kind }) => kind === 'img',
        );

        expect(new Set(images.map(({ surface }) => surface))).toEqual(
          new Set(['rgb(255, 255, 255)']),
        );
        expect(
          images.filter(({ text, surface }) => contrast(text, surface) < 4.5),
        ).toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    it(`should draw a black box with the browser’s controls for a video that the reader hasn’t played, in the ${scheme} scheme`, async () => {
      const page = await openSpec(videoPage!.address, 1440, scheme);

      try {
        const { data, width, height } = PNG.sync.read(
          await page.locator('.spec-article video').first().screenshot(),
        );
        // The colors of the box's lines from `top` to `bottom`, inside its round
        // corners, where the page's background shows.
        const readColors = (top: number, bottom: number) => {
          const colors = new Set<string>();

          for (let y = top; y < bottom; y++) {
            for (let x = 16; x < width - 16; x++) {
              const pixel = (y * width + x) * 4;
              colors.add(data.subarray(pixel, pixel + 3).join());
            }
          }

          return colors;
        };

        expect({
          // Each engine's controls are in the middle or at the bottom.
          top: readColors(16, 60),
          hasControls: [...readColors(16, height - 16)].some((color) =>
            color.split(',').every((channel) => Number(channel) >= 200),
          ),
        }).toEqual({ top: new Set(['0,0,0']), hasControls: true });
      } finally {
        await page.context().close();
      }
    });
  }

  it('should draw an image without a size at its cell’s width and its file’s ratio once it loads, with no referrer', async () => {
    const address = 'components/navigation-rail';
    const [first, second] = layouts
      .get(address)!
      .media.filter(({ kind, size }) => kind === 'img' && !size);
    // The files that the row serves at each image's address.
    const files = new Map([
      [first!.src, png(1352, 600)],
      [second!.src, png(4096, 2400)],
    ]);
    const referrers: Array<string | undefined> = [];
    const page = await openPage(browser, {
      viewport: { width: 2560, height: 800 },
    });
    await page.context().route(
      (url) => files.has(url.href),
      async (route) => {
        const request = route.request();
        referrers.push((await request.allHeaders())['referer']);
        await route.fulfill({
          contentType: 'image/png',
          body: files.get(request.url())!,
        });
      },
    );
    await page.goto(`${server.url}material-x/spec/${address}/`);

    const boxes = await page.evaluate(
      async (sources) =>
        await Promise.all(
          sources.map(async (src) => {
            const image = document.querySelector<HTMLImageElement>(
              `.spec-article img[src="${CSS.escape(src)}"]`,
            )!;
            image.loading = 'eager';
            await image.decode();
            const { width, height } = image.getBoundingClientRect();

            return [Math.round(width), Math.round(height)];
          }),
        ),
      [first!.src, second!.src],
    );

    expect({ boxes, referrers }).toEqual({
      boxes: [
        [first!.width, Math.round((first!.width * 600) / 1352)],
        [second!.width, Math.round((second!.width * 2400) / 4096)],
      ],
      referrers: [undefined, undefined],
    });
  });

  it('should request nothing from a video before the reader plays it, and then with no referrer', async () => {
    const [video] = videoPage!.videos;
    const sources = new Set(videoPage!.videos.map(({ src }) => src));
    const requests: Array<string | undefined> = [];
    const page = await openPage(browser, {
      viewport: { width: 1440, height: 1000 },
    });
    await page.context().route(
      ({ href }) => sources.has(href),
      async (route) => {
        requests.push(
          (await route.request().allHeaders())['referer'] ?? 'none',
        );
        await route.fulfill({ status: 404, body: '' });
      },
    );
    await page.goto(`${server.url}material-x/spec/${videoPage!.address}/`);
    await waitForFonts(page);
    const player = page
      .locator(`.spec-article video[src="${video!.src}"]`)
      .first();
    await player.scrollIntoViewIfNeeded();
    await setTimeout(2000);
    const before = [...requests];
    await player.evaluate((element: HTMLVideoElement) => {
      // The file that the row serves can't play.
      element.play().catch(() => {});
    });
    await expect.poll(() => requests.length).toBeGreaterThan(0);

    expect({ before, after: new Set(requests) }).toEqual({
      before: [],
      after: new Set(['none']),
    });
    await page.context().close();
  });

  for (const scheme of ['light', 'dark'] as const) {
    for (const windowWidth of [1440, 2560]) {
      it(`should draw each label's line under its image or video and as wide as it, with its colors' contrast, in the ${scheme} scheme and a window of ${windowWidth}px`, async () => {
        // The pages that together have each kind of label, in a row and alone.
        const wanted = new Set<string>();
        const addresses = [...layouts].flatMap(([address, { media }]) => {
          const kinds = media.flatMap(({ label, share }) =>
            label ? [`${label} ${share ? 'row' : 'alone'}`] : [],
          );
          const isNew = kinds.some((kind) => !wanted.has(kind));

          for (const kind of kinds) {
            wanted.add(kind);
          }

          return isNew ? [address] : [];
        });
        const labels: Array<{
          kind: string;
          gap: number;
          widths: number[];
          colors: string[];
          background: string;
        }> = [];

        for (const address of addresses) {
          // One page at a time, so that the engine draws one at once.
          // oxlint-disable-next-line no-await-in-loop
          const page = await openSpec(address, windowWidth, scheme);
          labels.push(
            // oxlint-disable-next-line no-await-in-loop
            ...(await page.evaluate(() =>
              Array.from(
                document.querySelectorAll<HTMLElement>('.spec-label'),
                (label) => {
                  const box = label.getBoundingClientRect();
                  const medium =
                    label.previousElementSibling!.firstElementChild!;
                  const mediumBox = medium.getBoundingClientRect();
                  const style = getComputedStyle(label);

                  return {
                    kind: `${label.dataset['label']!} ${label.closest('.spec-row') ? 'row' : 'alone'}`,
                    gap: box.top - mediumBox.bottom,
                    widths: [box.width, mediumBox.width],
                    colors: [
                      style.borderTopColor,
                      getComputedStyle(label.lastElementChild!).color,
                      getComputedStyle(label.firstElementChild!, '::before')
                        .color,
                    ],
                    background: getComputedStyle(document.body).backgroundColor,
                  };
                },
              ),
            )),
          );
          // oxlint-disable-next-line no-await-in-loop
          await page.context().close();
        }

        expect(new Set(labels.map(({ kind }) => kind))).toEqual(wanted);
        expect(
          labels.filter(
            ({ gap, widths: [line, medium] }) =>
              Math.abs(gap) > 1 || Math.abs(line! - medium!) > 1,
          ),
        ).toEqual([]);
        expect(
          labels.filter(({ colors, background }) =>
            colors.some((color) => contrast(color, background) < 4.5),
          ),
        ).toEqual([]);
        // Four pages one after another, which took up to 38 s in Firefox on a
        // busy machine (#1375).
      }, 120_000);
    }
  }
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

describe('Token names (repo:RD-289)', () => {
  /** A token table of the copy, or the tokens that the copy says one leaves out. */
  type Names = Readonly<{
    kind: 'table' | 'deprecated';
    set: string;
    names: readonly string[];
  }>;

  /** The token tables and the left-out tokens of a page of the copy, in order. */
  function readCopyNames(markdown: string): Names[] {
    const found: Array<{
      kind: Names['kind'];
      set: string;
      names: string[];
    }> = [];
    let set = '';

    for (const line of markdown.split('\n')) {
      set = /^\*\*.+\*\* \(`(md\.[^`]+)`\)$/u.exec(line)?.[1] ?? set;
      const token = /^\| `(md\.[^`]+)` \|/u.exec(line)?.[1];

      if (line === '| Token | Value |') {
        found.push({ kind: 'table', set, names: [] });
      } else if (token) {
        found.at(-1)!.names.push(token);
      } else if (line.startsWith('Left out of this table, deprecated: ')) {
        found.push({
          kind: 'deprecated',
          set,
          names: Array.from(line.matchAll(/`([^`]+)`/gu), ([, name]) => name!),
        });
      }
    }

    return found;
  }

  const names = new Map(
    [...copies].map(([address, text]) => [address, readCopyNames(text)]),
  );
  const isList = (element: Element) => hasClass(element, 'deprecated-tokens');

  /** The `<code>`s that hold the names of a drawn table or list. */
  function readCodes(element: Element): Element[] {
    return isList(element)
      ? findAll(element, ({ tagName }) => tagName === 'li').map(
          (item) => childElements(item)[0]!,
        )
      : findAll(element, ({ tagName }) => tagName === 'tr').flatMap((row) => {
          const [cell] = childElements(row);
          const [code] = cell?.tagName === 'td' ? childElements(cell) : [];

          return code?.tagName === 'code' && textOf(code).startsWith('md.')
            ? [code]
            : [];
        });
  }

  const quietPartsOf = (element: Element) =>
    findAll(element, (part) => hasClass(part, 'token-set-part')).map(textOf);

  it('should draw each paragraph of left-out tokens as a closed disclosure with their count and a list of them', () => {
    const expected = PAGES.map(({ address }) =>
      names
        .get(address)!
        .filter(({ kind }) => kind === 'deprecated')
        .map((paragraph) => ({
          tag: 'details',
          open: undefined,
          summary: `${paragraph.names.length} deprecated token${paragraph.names.length === 1 ? '' : 's'} left out of this table`,
          names: paragraph.names,
          buttons: 0,
        })),
    );

    expect(
      PAGES.map(({ address }) =>
        findAll(documentOf(address), isList).map((list) => ({
          tag: list.tagName,
          open: attribute(list, 'open'),
          summary: textOf(childElements(list)[0]!),
          names: findAll(list, ({ tagName }) => tagName === 'li').map(textOf),
          buttons: findAll(list, ({ tagName }) => tagName === 'button').length,
        })),
      ),
    ).toEqual(expected);
    // The copy has a paragraph with one token, and one with more.
    expect(
      new Set(expected.flat().map((list) => list.names.length === 1)).size,
    ).toBe(2);
    expect(
      PAGES.filter(({ address }) =>
        textOf(documentOf(address)).includes('Left out of this table'),
      ),
    ).toEqual([]);
  });

  it("should set the name of each table's set, and a dot, apart in the first column and the list, and nowhere else", () => {
    const differing = PAGES.filter(({ address }) => {
      const article = documentOf(address);
      const expected = names.get(address)!;
      const drawn = findAll(
        article,
        (element) =>
          isList(element) ||
          (element.tagName === 'table' && readCodes(element).length > 0),
      ).map((element) =>
        readCodes(element).map((code) => [textOf(code), quietPartsOf(code)]),
      );

      return (
        !isDeepStrictEqual(
          drawn,
          expected.map(({ set, names: tokens }) =>
            tokens.map((token) => [token, [`${set}.`]]),
          ),
        ) ||
        quietPartsOf(article).length !==
          expected.reduce((sum, { names: { length } }) => sum + length, 0)
      );
    }).map(({ address }) => address);

    expect({
      count: [...names.values()].flat().length > 100,
      differing,
    }).toEqual({ count: true, differing: [] });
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

    /** The spec page of `address` at `width`, with each of its lists open. */
    async function openLists(address: string, width: number): Promise<Page> {
      const page = await openPage(browser, {
        viewport: { width, height: 900 },
      });
      await page.goto(`${server.url}material-x/spec/${address}/`);
      await waitForFonts(page);
      await page.evaluate(() => {
        for (const list of document.querySelectorAll<HTMLDetailsElement>(
          '.deprecated-tokens',
        )) {
          list.open = true;
        }
      });

      return page;
    }

    for (const [width, columns] of [
      [390, 1],
      [1440, 2],
    ] as const) {
      it(`should draw the open list of Sliders in ${columns === 1 ? 'one column' : 'two columns'} at ${width}px, with each item whole in one and inside the article`, async () => {
        const page = await openLists('components/sliders', width);

        try {
          const reading = await page.evaluate(() => {
            const { left, right } = document
              .querySelector('.spec-article')!
              .getBoundingClientRect();
            const items = [
              ...document
                .querySelector('.deprecated-tokens')!
                .querySelectorAll('li'),
            ];
            const range = document.createRange();

            return {
              columns: new Set(
                items.map((item) =>
                  Math.round(item.getBoundingClientRect().left),
                ),
              ).size,
              divided: items.filter((item) => item.getClientRects().length > 1)
                .length,
              outside: items.filter((item) => {
                range.selectNodeContents(item);

                return [...range.getClientRects()].some(
                  (line) => line.left < left || line.right > right + 0.5,
                );
              }).length,
            };
          });

          expect(reading).toEqual({ columns, divided: 0, outside: 0 });
        } finally {
          await page.context().close();
        }
      });
    }

    it("should draw the set's part in the outline color, at 4.2:1 or more and less than the rest, in both schemes of each theme of the picker", async () => {
      const { roles, schemes } = JSON.parse(
        await readBuiltFile('schemes.json'),
      ) as Pick<Schemes, 'roles' | 'schemes'>;
      const page = await openLists('components/dialogs', 1280);

      try {
        const readings = await page.evaluate(
          ([names, themes]) => {
            const root = document.documentElement;
            const context = document.createElement('canvas').getContext('2d')!;
            // The color as it is drawn, whatever form its value has.
            const drawn = (color: string) => {
              context.fillStyle = color;
              context.fillRect(0, 0, 1, 1);

              return `rgb(${context.getImageData(0, 0, 1, 1).data.slice(0, 3).join()})`;
            };
            const parts = ['td', 'li'].map((cell) =>
              document.querySelector(`.spec-article ${cell} .token-set-part`)!,
            );

            return Object.values(themes).flatMap((pairs) =>
              [0, 1].map((scheme) => {
                names.forEach((role, index) => {
                  root.style.setProperty(
                    `--md-sys-color-${role}`,
                    pairs[index]![scheme]!,
                  );
                });

                return parts.map((part) => ({
                  outline: drawn(pairs[names.indexOf('outline')]![scheme]!),
                  surface: drawn(
                    getComputedStyle(document.body).backgroundColor,
                  ),
                  quiet: drawn(getComputedStyle(part).color),
                  rest: drawn(getComputedStyle(part.parentElement!).color),
                }));
              }),
            );
          },
          [roles, schemes] as const,
        );

        // Two parts in two schemes of twelve themes of each project.
        expect(readings.flat()).toHaveLength(Object.keys(schemes).length * 4);
        expect(
          readings.flat().filter(({ outline, surface, quiet, rest }) => {
            const ratio = contrast(quiet, surface);

            return (
              quiet !== outline ||
              ratio < 4.2 ||
              ratio >= contrast(rest, surface)
            );
          }),
        ).toEqual([]);
      } finally {
        await page.context().close();
      }
    });

    it('should let a reader select a name whole, in a table and in a list', async () => {
      const page = await openLists('components/dialogs', 1280);

      try {
        const [table, list] = names.get('components/dialogs')!;

        await expect(
          page.evaluate(() =>
            ['td', 'li'].map((cell) => {
              const selection = getSelection()!;
              selection.selectAllChildren(
                document
                  .querySelector(`.spec-article ${cell} .token-set-part`)!
                  .closest('code')!,
              );

              return selection.toString();
            }),
          ),
        ).resolves.toEqual([table!.names[0], list!.names[0]]);
      } finally {
        await page.context().close();
      }
    });
  });
});
