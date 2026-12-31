/**
 * `repo:RD-143`'s rows that read the builds: the site's, the site's without
 * the snapshot, the fixture's, and material-x's. They run once, in the
 * Chromium project, because the snapshot runs in Chromium alone.
 */
import {
  cp,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  MARKER,
  record,
  RECORDING,
  type Recording,
} from '../src/snapshot/page.ts';
import { serializePages, UNDEFINED_RULE } from '../src/snapshot/snapshot.ts';
import { serveSite, type SiteServer } from './support/serve.ts';
import { DIST, isRedirect, launchBrowser } from './support/site.ts';
import {
  BUILDS,
  FIXTURE_BASE,
  refuseOtherOrigins,
  settle,
  SITE_ASTRO,
} from './support/snapshot.ts';

type Element5 = DefaultTreeAdapterMap['element'];
type Node5 = DefaultTreeAdapterMap['node'];
type Template5 = DefaultTreeAdapterMap['template'];

const ROOT = resolve(import.meta.dirname, '..');
const SITE_BASE = '/';
const PASS = resolve(BUILDS, 'pass');
const PASS_ASTRO = resolve(BUILDS, 'pass-astro');
const FAIL = resolve(BUILDS, 'fail');
const FAIL_ASTRO = resolve(BUILDS, 'fail-astro');

/** The six link elements, which delegate their focus. */
const LINKS = [
  'mx-link-button',
  'mx-link-icon-button',
  'mx-link-fab',
  'mx-link-card',
  'mx-list-link-item',
  'mx-navigation-item',
];

/**
 * The options of a row that parses every page of the site. Without coverage
 * such a row takes about 2 s, and `verify` runs it so. The limit is for a local
 * run with `--coverage`, which makes the parse many times longer.
 */
const SITE_PARSE_OPTIONS = { timeout: 120_000 };

async function listPages(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true });
  return entries
    .filter((entry) => entry.endsWith('.html') && !isRedirect(entry))
    .sort();
}

async function readPages(dir: string): Promise<Map<string, string>> {
  const pages = await listPages(dir);
  return new Map(
    await Promise.all(
      pages.map(
        async (page) =>
          [page, await readFile(join(dir, page), 'utf8')] as const,
      ),
    ),
  );
}

/** The elements of a tree in tree order, without a template's content. */
function elementsOf(node: Node5, found: Element5[] = []): Element5[] {
  if ('tagName' in node) {
    found.push(node);
  }

  if ('childNodes' in node) {
    for (const child of node.childNodes) {
      elementsOf(child, found);
    }
  }

  return found;
}

function attributeOf(element: Element5, name: string): string | undefined {
  return element.attrs.find((attribute) => attribute.name === name)?.value;
}

function isDeclarativeRoot(element: Element5): element is Template5 {
  return (
    element.tagName === 'template' &&
    attributeOf(element, 'shadowrootmode') !== undefined
  );
}

/** Every declarative root of `html`, nested ones included, with its host. */
function rootsOf(
  html: string,
): Array<Readonly<{ host: Element5; root: Template5 }>> {
  const roots: Array<Readonly<{ host: Element5; root: Template5 }>> = [];
  const walk = (node: Node5) => {
    for (const element of elementsOf(node)) {
      if (isDeclarativeRoot(element)) {
        roots.push({ host: element.parentNode as Element5, root: element });
        walk(element.content);
      }
    }
  };

  walk(parse(html));
  return roots;
}

/**
 * The style element of the head that holds the rule on undefined elements and
 * the `@property` rules.
 */
function isHeadRules(element: Element5): boolean {
  const [text] = element.childNodes;

  return (
    element.tagName === 'style' &&
    text !== undefined &&
    'value' in text &&
    text.value.startsWith(UNDEFINED_RULE)
  );
}

/**
 * The style elements that the snapshot adds to the head of `document`: its
 * rules, and then each of the document's adopted sheets, up to the head's end.
 */
function headStylesOf(document: Node5): readonly Element5[] {
  const head = elementsOf(document).find(({ tagName }) => tagName === 'head')!;
  const children = elementsOf(head);
  const start = children.findIndex(isHeadRules);

  return start < 0 ? [] : children.slice(start);
}

/**
 * `html` without what the snapshot adds: its declarative roots, its markers,
 * its rule on undefined elements with the `@property` rules, and the document's
 * sheets.
 */
function strip(html: string): string {
  const removals: Array<readonly [start: number, end: number]> = [];
  const document = parse(html, { sourceCodeLocationInfo: true });
  const headStyles = headStylesOf(document);

  for (const element of elementsOf(document)) {
    const location = element.sourceCodeLocation!;

    if (isDeclarativeRoot(element)) {
      removals.push([location.startOffset, location.endOffset]);
    }

    const marker = location.attrs?.[MARKER];

    if (marker) {
      // With the space before it.
      removals.push([marker.startOffset - 1, marker.endOffset]);
    }

    if (headStyles.includes(element)) {
      removals.push([location.startOffset, location.endOffset]);
    }
  }

  let result = html;

  for (const [start, end] of removals.sort((a, b) => b[0] - a[0])) {
    result = result.slice(0, start) + result.slice(end);
  }

  return result;
}

let browser: Browser;
let astroServer: SiteServer;
let site: Map<string, string>;
let siteAstro: Map<string, string>;

beforeAll(async () => {
  [browser, astroServer, site, siteAstro] = await Promise.all([
    launchBrowser(),
    serveSite(SITE_ASTRO),
    readPages(DIST),
    readPages(SITE_ASTRO),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), astroServer.close()]);
});

/** The serialized site's page at `path`. */
function sitePage(path: string): string {
  return site.get(`${path}index.html`)!;
}

describe('PL-2: one tree, in the build', () => {
  for (const [name, dir, options] of [
    ['the site', DIST, SITE_PARSE_OPTIONS],
    ['the fixture', PASS, {}],
  ] as const) {
    it(
      `should declare shadowrootdelegatesfocus on each link element's root of ${name}`,
      options,
      async () => {
        const roots = [...(await readPages(dir)).values()].flatMap(rootsOf);
        const links = roots.filter(({ host }) => LINKS.includes(host.tagName));

        expect(
          new Set(links.map(({ host }) => host.tagName)).size,
        ).toBeGreaterThan(name === 'the site' ? 2 : 5);
        expect(
          links.filter(
            ({ root }) =>
              attributeOf(root, 'shadowrootdelegatesfocus') === undefined,
          ),
        ).toEqual([]);
      },
    );

    it(
      `should start each root of ${name} with its style elements`,
      options,
      async () => {
        const roots = [...(await readPages(dir)).values()].flatMap(rootsOf);
        const isStyle = (node: Node5) =>
          'tagName' in node && node.tagName === 'style';
        const styled = roots.filter(({ root }) =>
          root.content.childNodes.some(isStyle),
        );
        // A node of any kind, text included, before a style element.
        const misplaced = styled.filter(({ root }) => {
          const nodes = root.content.childNodes;

          return nodes
            .slice(0, nodes.findLastIndex(isStyle))
            .some((node) => !isStyle(node));
        });

        expect(styled.length).toBeGreaterThan(0);
        expect(misplaced.map(({ host }) => host.tagName)).toEqual([]);
      },
    );
  }
});

describe('PL-5: the cost', () => {
  const MATERIAL_X = resolve(ROOT, '../material-x');

  it('should have no prerender entry in material-x', async () => {
    const manifest = JSON.parse(
      await readFile(join(MATERIAL_X, 'package.json'), 'utf8'),
    ) as Readonly<{ exports: object; files: readonly string[] }>;
    const files = JSON.parse(
      await readFile(join(MATERIAL_X, 'files.json'), 'utf8'),
    ) as Readonly<{ runtime: readonly string[] }>;

    expect(
      [
        ...Object.keys(manifest.exports),
        ...manifest.files,
        ...files.runtime,
      ].filter((entry) => entry.includes('prerender')),
    ).toEqual([]);
  });

  it("should import no module of the serialization from material-x's build", async () => {
    const manifest = JSON.parse(
      await readFile(join(MATERIAL_X, 'package.json'), 'utf8'),
    ) as Readonly<{ files: readonly string[] }>;
    const modules = (
      await Promise.all(
        manifest.files.map(async (entry) =>
          (
            await readdir(join(MATERIAL_X, entry), { recursive: true }).catch(
              () => [],
            )
          )
            .filter((file) => file.endsWith('.js'))
            .map((file) => join(MATERIAL_X, entry, file)),
        ),
      )
    ).flat();
    const importers = (
      await Promise.all(
        modules.map(async (file) => {
          const text = await readFile(file, 'utf8');
          return /\bfrom\s*["'](?:playwright|parse5|[^"']*snapshot[^"']*)["']/u.test(
            text,
          )
            ? [file]
            : [];
        }),
      )
    ).flat();

    expect(modules.length).toBeGreaterThan(0);
    expect(importers).toEqual([]);
  });
});

describe('PL-6: the site, in its sheet', () => {
  it('should have no :not(:defined) rule and no ::part(impl) rule that places a navigation item', async () => {
    const sheet = await readFile(
      join(ROOT, 'src/styles/chrome.styles.css'),
      'utf8',
    );

    expect(sheet).not.toMatch(/:not\(:defined\)/u);
    expect(sheet).not.toMatch(
      /mx-navigation-(?:item|rail|bar)[^{]*::part\(impl\)/u,
    );
  });
});

/** What the recorder kept on a page, for its light DOM's elements. */
type Recorded = Readonly<{
  /** Each element's adopted sheets' given texts, by its index. */
  sheets: Readonly<Record<number, readonly string[]>>;
  /** Each element's custom states, by its index. */
  states: Readonly<Record<number, readonly string[]>>;
  /** Each registered property's name, in order. */
  properties: readonly string[];
}>;

/**
 * Opens the site's page at `path`, without the snapshot, with the snapshot's
 * recorder, once its elements upgrade.
 */
async function readRecording(path: string): Promise<Recorded> {
  const context = await browser.newContext({
    viewport: { width: 800, height: 900 },
  });

  try {
    await refuseOtherOrigins(context, astroServer.url);
    await context.addInitScript(record, RECORDING);
    const page = await context.newPage();
    await page.goto(`${astroServer.url}${path}`);
    await settle(page);

    return await page.evaluate((name) => {
      const { texts, internals, registered } = (
        window as unknown as Record<string, Recording>
      )[name]!;
      const sheets: Record<number, string[]> = {};
      const states: Record<number, string[]> = {};

      [...document.querySelectorAll('*')].forEach((element, index) => {
        const given = element.shadowRoot?.adoptedStyleSheets.flatMap(
          (sheet) => texts.get(sheet) ?? [],
        );
        const own = internals.get(element)?.states;

        if (given?.length) {
          sheets[index] = given;
        }

        if (own?.size) {
          states[index] = [...own].sort();
        }
      });

      return {
        sheets,
        states,
        properties: registered.map(({ name: property }) => property),
      };
    }, RECORDING);
  } finally {
    await context.close();
  }
}

/**
 * The serialized page's light DOM elements, without the elements that the
 * snapshot adds: its declarative roots and its style elements in the head.
 */
function lightElementsOf(html: string): Element5[] {
  const document = parse(html);
  const headStyles = headStylesOf(document);

  return elementsOf(document).filter(
    (element) => !isDeclarativeRoot(element) && !headStyles.includes(element),
  );
}

describe('PL-7: the serialization', () => {
  for (const path of ['material-x/', 'material-x/components/']) {
    describe(`/${path}`, () => {
      // A constant binding, which the rows below read.
      const read: {
        recorded?: Recorded;
        elements?: Element5[];
        html?: string;
      } = {};

      beforeAll(async () => {
        read.recorded = await readRecording(path);
        read.html = sitePage(path);
        read.elements = lightElementsOf(read.html);
      });

      it("should hold each sheet's given text in its root, with the marker for :state()", () => {
        const given = Object.fromEntries(
          Object.entries(read.recorded!.sheets).map(([index, texts]) => [
            index,
            texts.map((text) =>
              text.replaceAll(/:state\(([^)]+)\)/gu, `[${MARKER}~="$1"]`),
            ),
          ]),
        );
        const serialized = Object.fromEntries(
          read.elements!.flatMap((element, index) => {
            const root = element.childNodes.find(
              (node): node is Template5 =>
                'tagName' in node && isDeclarativeRoot(node),
            );
            const styles = root?.content.childNodes.flatMap((node) =>
              'tagName' in node && node.tagName === 'style'
                ? node.childNodes.map((text) =>
                    'value' in text ? text.value : '',
                  )
                : [],
            );

            return styles?.length ? [[String(index), styles]] : [];
          }),
        );

        expect(Object.keys(given).length).toBeGreaterThan(0);
        expect(serialized).toEqual(given);
      });

      it('should mark each host with exactly its custom states', () => {
        const markers = Object.fromEntries(
          read.elements!.flatMap((element, index) => {
            const marker = attributeOf(element, MARKER);
            return marker ? [[String(index), marker.split(' ').sort()]] : [];
          }),
        );

        expect(Object.keys(markers).length).toBeGreaterThan(0);
        expect(markers).toEqual(read.recorded!.states);
      });

      it('should write each registered property as an @property rule in the head', () => {
        const head = elementsOf(parse(read.html!)).find(
          ({ tagName }) => tagName === 'head',
        )!;
        const rules = elementsOf(head)
          .filter(({ tagName }) => tagName === 'style')
          .flatMap(({ childNodes }) =>
            childNodes.flatMap((text) =>
              'value' in text
                ? [...text.value.matchAll(/@property (--[\w-]+)/gu)]
                : [],
            ),
          )
          .map(([, name]) => name);

        expect(rules.length).toBeGreaterThan(0);
        expect(rules).toEqual([...new Set(read.recorded!.properties)]);
      });
    });
  }

  for (const [name, dir, options] of [
    ['the site', DIST, SITE_PARSE_OPTIONS],
    ['the fixture', PASS, {}],
  ] as const) {
    it(
      `should hold, in the head of each page of ${name}, a rule that sets transition: none on every undefined element`,
      options,
      async () => {
        const pages = await readPages(dir);
        const missing = [...pages].filter(([, html]) => {
          const head = elementsOf(parse(html)).find(
            ({ tagName }) => tagName === 'head',
          )!;

          return !elementsOf(head).some(
            ({ tagName, childNodes }) =>
              tagName === 'style' &&
              childNodes.some(
                (text) =>
                  'value' in text &&
                  text.value.includes(':not(:defined){transition:none}'),
              ),
          );
        });

        expect(pages.size).toBeGreaterThan(0);
        expect(missing.map(([page]) => page)).toEqual([]);
      },
    );
  }

  it(
    'should leave each page of the site, without what it adds, as Astro wrote it',
    SITE_PARSE_OPTIONS,
    () => {
      expect([...site.keys()]).toEqual([...siteAstro.keys()]);

      for (const [page, html] of site) {
        expect(strip(html), page).toBe(siteAstro.get(page));
      }
    },
  );

  // The site's pages take longer to serialize than a row's default 30 s, and
  // more than twice as long beside the other rows as alone.
  it(
    'should serialize the site to the same bytes a second time',
    {
      timeout: 240_000,
    },
    async () => {
      const again = await serializePages(SITE_ASTRO, SITE_BASE);

      expect(again).toEqual(site);
    },
  );

  it(
    'should serialize the site to the same bytes with the network available',
    {
      timeout: 240_000,
    },
    async () => {
      const networked = await serializePages(SITE_ASTRO, SITE_BASE, {
        isNetworkAllowed: true,
      });

      expect(networked).toEqual(site);
    },
  );

  it('should leave each page of the fixture, without what it adds, as Astro wrote it', async () => {
    const [pass, passAstro] = await Promise.all([
      readPages(PASS),
      readPages(PASS_ASTRO),
    ]);

    expect([...pass.keys()]).toEqual([...passAstro.keys()]);

    for (const [page, html] of pass) {
      expect(strip(html), page).toBe(passAstro.get(page));
    }
  });

  it('should serialize a page whose script sets an element reference, without the attribute that it leaves', async () => {
    const html = await readFile(join(PASS, 'reference/index.html'), 'utf8');
    const [odd] = elementsOf(parse(html)).filter(
      ({ tagName }) => tagName === 'x-odd',
    );

    expect(elementsOf(odd!).some(isDeclarativeRoot)).toBe(true);
    expect(attributeOf(odd!, 'aria-describedby')).toBeUndefined();
  });

  it('should serialize a page with a tooltip that describes its button, without the attributes that the tooltip leaves', async () => {
    const html = await readFile(join(PASS, 'tooltip/index.html'), 'utf8');
    const [tooltip] = elementsOf(parse(html)).filter(
      ({ tagName }) => tagName === 'mx-tooltip',
    );
    const button = elementsOf(tooltip!).find(
      ({ tagName }) => tagName === 'button',
    )!;

    expect(elementsOf(tooltip!).some(isDeclarativeRoot)).toBe(true);
    expect(button.attrs.map(({ name }) => name)).toEqual(['type']);
  });

  it("should keep a declaration that Chromium doesn't parse", async () => {
    await expect(
      readFile(join(PASS, 'edge/index.html'), 'utf8'),
    ).resolves.toContain('-moz-osx-font-smoothing:grayscale');
  });

  describe('a build that fails', () => {
    const output = inject('fixtureFailOutput') ?? '';

    for (const failure of [
      'css-text/index.html: x-odd: sheet 0 differs from its given text',
      'delete-rule/index.html: x-odd: sheet 0 differs from its given text',
      'grouping-rule/index.html: x-odd: sheet 0 differs from its given text',
      'insert-rule/index.html: x-odd: sheet 0 differs from its given text',
      'set-property/index.html: x-odd: sheet 0 differs from its given text',
      'never/index.html: x-never is still undefined',
      'writes/index.html: html > body > x-odd: added data-late=""',
      'empty-aria/index.html: html > body > x-odd: added aria-describedby=""',
      'mark/index.html: html > body > x-odd: added data-mx-described=""',
    ]) {
      it(`should name ${failure.slice(0, failure.indexOf(':'))}`, () => {
        expect(output).toContain(failure);
      });
    }

    it('should write no page, the passing one included', async () => {
      const [fail, failAstro] = await Promise.all([
        readPages(FAIL),
        readPages(FAIL_ASTRO),
      ]);

      expect(output).not.toBe('');
      expect(fail.get('ok/index.html')).toBeDefined();
      expect(fail).toEqual(failAstro);
    });
  });

  describe('a page that requests another origin', () => {
    let directory: string;
    let requests: number;
    let close: () => Promise<void>;

    beforeAll(async () => {
      const remote = createServer((_, response) => {
        requests += 1;
        response
          .writeHead(200, { 'content-type': 'text/css' })
          .end('x-odd{outline:1px solid red}');
      });
      await new Promise<void>((done) => {
        remote.listen(0, '127.0.0.1', done);
      });
      const { port } = remote.address() as { port: number };
      close = () =>
        new Promise((done) => {
          remote.close(() => done());
        });

      directory = await mkdtemp(
        join(ROOT, 'tests', 'fixture', 'dist', 'remote-'),
      );
      await cp(PASS_ASTRO, directory, { recursive: true });
      const edge = join(directory, 'edge/index.html');
      await writeFile(
        edge,
        (await readFile(edge, 'utf8')).replace(
          'http://127.0.0.1:1/remote.css',
          `http://127.0.0.1:${port}/remote.css`,
        ),
      );
    });

    afterAll(async () => {
      await close();
      await rm(directory, { recursive: true, force: true });
    });

    it('should serialize it, and send no request out of the served build', async () => {
      requests = 0;
      const pages = await serializePages(directory, FIXTURE_BASE);

      expect(pages.get('edge/index.html')).toContain('shadowrootmode');
      expect(requests).toBe(0);
    });

    it('should send the request when the refusal is removed', async () => {
      requests = 0;
      await serializePages(directory, FIXTURE_BASE, { isNetworkAllowed: true });

      expect(requests).toBeGreaterThan(0);
    });
  });
});
