/**
 * `/material-x/spec/`'s files (`repo:RD-162` properties 1, 2, 9 and 10): rows
 * SP1, SP2, SP14 and SP15 of `.plan/site-spec-1/site-spec-plan.md`, read from
 * the built site and from the site built from the fixture copy.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { DIST } from '../support/site.ts';

const ROOT = resolve(import.meta.dirname, '../..');
const COPY = resolve(ROOT, '../../m3-spec');
const FIXTURE_DIST = resolve(ROOT, 'tests/fixture/dist/spec-copy');
const ORIGIN = 'https://ydinjs.ausginer.com/';

type CopyManifest = Readonly<{
  store: Readonly<{ release: string }>;
  pages: ReadonlyArray<
    Readonly<{
      address: string;
      title: string;
      release: string;
      tabs: ReadonlyArray<Readonly<{ name: string; url: string }>>;
      sha256?: string;
    }>
  >;
}>;

const copyManifest = JSON.parse(
  await readFile(resolve(COPY, 'manifest.json'), 'utf8'),
) as CopyManifest;

/** The copy's pages, in its index's order: the manifest's pages with a file. */
const PAGES = copyManifest.pages.filter(({ sha256 }) => sha256 !== undefined);

/** Every file that a build writes under `/material-x/spec/`, by its path from there. */
async function specFiles(dist: string): Promise<string[]> {
  const spec = resolve(dist, 'material-x/spec');
  const entries = await readdir(spec, { recursive: true, withFileTypes: true });

  return entries
    .filter((entry) => !entry.isDirectory())
    .map((entry) =>
      relative(spec, join(entry.parentPath, entry.name)).replaceAll('\\', '/'),
    )
    .sort();
}

/** The `/material-x/spec/` paths that the copy's pages give, with the section's own. */
function expectedFiles(addresses: readonly string[]): string[] {
  return [
    'index.html',
    'manifest.json',
    ...addresses.flatMap((address) => [
      `${address}.md`,
      `${address}.highlighted.txt`,
      `${address}/index.html`,
    ]),
  ].sort();
}

/** A path under the base from an absolute address of the site. */
function builtPath(address: string): string {
  expect(address.startsWith(ORIGIN)).toBe(true);
  const path = address.slice(ORIGIN.length);

  return path.endsWith('/') ? `${path}index.html` : path;
}

describe('SP1: routes', () => {
  it('should write a rendered page, a Markdown file and its highlighted copy for each page, /material-x/spec/, its manifest, and nothing else under /material-x/spec/', async () => {
    await expect(specFiles(DIST)).resolves.toEqual(
      expectedFiles(PAGES.map(({ address }) => address)),
    );
  });

  it('should write /llms.txt', async () => {
    await expect(readFile(resolve(DIST, 'llms.txt'), 'utf8')).resolves.toMatch(
      /^# /u,
    );
  });

  it("should write the routes of the fixture copy's three pages and no others", async () => {
    await expect(specFiles(FIXTURE_DIST)).resolves.toEqual(
      expectedFiles([
        'components',
        'components/fixture',
        'components/navigation-rail',
      ]),
    );
  });
});

describe("SP2: the Markdown is the copy's file", () => {
  it('should serve each page as its file, byte for byte', async () => {
    const differing: string[] = [];

    await Promise.all(
      PAGES.map(async ({ address }) => {
        const [served, file] = await Promise.all([
          readFile(resolve(DIST, 'material-x/spec', `${address}.md`)),
          readFile(resolve(COPY, 'pages', `${address}.md`)),
        ]);

        if (!served.equals(file)) {
          differing.push(address);
        }
      }),
    );

    expect(differing).toEqual([]);
  });

  it("should name each page's Markdown in its head", async () => {
    const pages = await Promise.all(
      PAGES.map(async ({ address }) => {
        const html = await readFile(
          resolve(DIST, 'material-x/spec', address, 'index.html'),
          'utf8',
        );
        const head = html.slice(0, html.indexOf('</head>'));

        return [...head.matchAll(/<link\b[^>]*\brel="alternate"[^>]*>/gu)].map(
          ([link]) => [
            /\btype="([^"]*)"/u.exec(link)?.[1],
            /\bhref="([^"]*)"/u.exec(link)?.[1],
          ],
        );
      }),
    );

    expect(pages).toEqual(
      PAGES.map(({ address }) => [
        ['text/markdown', `/material-x/spec/${address}.md`],
      ]),
    );
  });
});

describe('SP14: llms.txt', () => {
  const read = () => readFile(resolve(DIST, 'llms.txt'), 'utf8');

  it('should have one title and a summary that names Google and CC BY 4.0', async () => {
    const lines = (await read()).split('\n');
    const summary = lines.find((line) => line.startsWith('> ')) ?? '';

    expect({
      titles: lines.filter((line) => line.startsWith('# ')).length,
      google: summary.includes('Google'),
      license: summary.includes('CC BY 4.0'),
    }).toEqual({ titles: 1, google: true, license: true });
  });

  it("should list each group's pages by title and the absolute address of their Markdown", async () => {
    const sections = (await read()).split(/^## /mu).slice(1);
    const listed = sections.map((section) => {
      const [heading, ...lines] = section.split('\n');

      return [
        heading,
        lines
          .filter((line) => line.startsWith('- '))
          .map((line) => /^- \[(.*)\]\((.*)\)$/u.exec(line)?.slice(1)),
      ];
    });

    expect(listed).toEqual(
      ['Components', 'Foundations', 'Styles'].map((title) => [
        title,
        PAGES.filter(({ address }) =>
          address.startsWith(title.toLowerCase()),
        ).map(({ address, title: pageTitle }) => [
          pageTitle,
          `${ORIGIN}material-x/spec/${address}.md`,
        ]),
      ]),
    );
  });

  it('should list addresses that resolve in the build', async () => {
    const addresses = [...(await read()).matchAll(/\]\((.*)\)$/gmu)].map(
      ([, address]) => address!,
    );
    const missing = (
      await Promise.all(
        addresses.map(
          async (address) =>
            await readFile(resolve(DIST, builtPath(address))).then(
              () => null,
              () => address,
            ),
        ),
      )
    ).filter(Boolean);

    expect({ count: addresses.length, missing }).toEqual({
      count: PAGES.length,
      missing: [],
    });
  });
});

describe('SP15: manifest.json', () => {
  type Manifest = Readonly<{
    version: number;
    storeRelease: string;
    notice: string;
    license: string;
    pages: ReadonlyArray<Readonly<Record<string, unknown>>>;
  }>;

  const read = async () =>
    JSON.parse(
      await readFile(resolve(DIST, 'material-x/spec/manifest.json'), 'utf8'),
    ) as Manifest;

  it("should give the format's version, the store's release, and the notice with its license", async () => {
    const { version, storeRelease, notice, license } = await read();

    expect({ version, storeRelease, notice, license }).toEqual({
      version: 1,
      storeRelease: copyManifest.store.release,
      notice: await readFile(resolve(COPY, 'NOTICE'), 'utf8'),
      license: 'https://creativecommons.org/licenses/by/4.0/',
    });
  });

  it("should list each page once in the index's order, with its fields", async () => {
    const { pages } = await read();

    expect(pages.map(({ sha256: _, ...page }) => page)).toEqual(
      PAGES.map(({ address, title, release, tabs }) => ({
        address,
        title,
        group: address.split('/')[0],
        release,
        tabs,
        page: `${ORIGIN}material-x/spec/${address}/`,
        markdown: `${ORIGIN}material-x/spec/${address}.md`,
      })),
    );
  });

  it('should give the SHA-256 of each served Markdown file', async () => {
    const { pages } = await read();
    const sums = await Promise.all(
      pages.map(async ({ markdown }) =>
        createHash('sha256')
          .update(await readFile(resolve(DIST, builtPath(String(markdown)))))
          .digest('hex'),
      ),
    );

    expect(pages.map(({ sha256 }) => sha256)).toEqual(sums);
  });

  it('should give addresses that resolve in the build', async () => {
    const { pages } = await read();
    const missing = (
      await Promise.all(
        pages
          .flatMap(({ page, markdown }) => [String(page), String(markdown)])
          .map(
            async (address) =>
              await readFile(resolve(DIST, builtPath(address))).then(
                () => null,
                () => address,
              ),
          ),
      )
    ).filter(Boolean);

    expect(missing).toEqual([]);
  });
});
