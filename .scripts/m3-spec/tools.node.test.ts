import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { convertPage } from './convert.ts';
import { renderIndex, type CopyManifest, type ManifestPage } from './copy.ts';
import { stalePages } from './fresh.ts';
import { fetchImage, pageImages } from './images.ts';
import { rewriteLink, tabAnchors, tabSlug } from './links.ts';
import {
  changedParts,
  disallowed,
  inTarget,
  loadSources,
  oneRelease,
  pageAddress,
  sitemapAddresses,
  type Loaded,
} from './pull.ts';
import { report } from './report.ts';

const SITEMAP = [
  'https://m3.material.io/',
  'https://m3.material.io/components',
  'https://m3.material.io/components/switch/overview',
  'https://m3.material.io/components/switch/specs',
  'https://m3.material.io/styles/color/roles',
  'https://m3.material.io/develop/android',
  'https://m3.material.io/blog/building-with-m3-expressive',
]
  .map((url) => `<url><loc>${url}</loc></url>`)
  .join('');

describe('sitemapAddresses', () => {
  it('should keep the three sections and their own pages', () => {
    expect(sitemapAddresses(SITEMAP, undefined)).toEqual([
      'components',
      'components/switch/overview',
      'components/switch/specs',
      'styles/color/roles',
    ]);
  });

  it('should keep one section for a pull of a section (P17)', () => {
    expect(sitemapAddresses(SITEMAP, 'styles')).toEqual(['styles/color/roles']);
  });

  it('should keep one page’s tabs for a pull of a page (P17)', () => {
    expect(sitemapAddresses(SITEMAP, 'components/switch')).toEqual([
      'components/switch/overview',
      'components/switch/specs',
    ]);
  });
});

function loaded(release: string, ...visible: boolean[]): Loaded {
  return {
    url: '',
    release,
    contentFile: 'a.json',
    content: { sections: visible.map((isVisible) => ({ isVisible })) },
  };
}

describe('loadSources', () => {
  it('should list an address whose load requested no content file', async () => {
    const { sources, noContent } = await loadSources(
      [
        'components/switch/overview',
        'components/switch/specs',
        'styles/color/roles',
      ],
      (url) =>
        Promise.resolve(
          url.endsWith('roles') ? undefined : loaded('r', true, true),
        ),
    );
    expect([sources.map((source) => source.address), noContent]).toEqual([
      ['components/switch'],
      ['https://m3.material.io/styles/color/roles'],
    ]);
  });
});

describe('oneRelease', () => {
  it('should refuse a pull that saw two releases, and name their pages', () => {
    expect(() =>
      oneRelease([
        { address: 'components/switch', loaded: loaded('2026-11-19_06-20-01') },
        {
          address: 'styles/color/roles',
          loaded: loaded('2026-12-01_00-00-00'),
        },
      ]),
    ).toThrow(
      'The pull saw 2 releases: 2026-11-19_06-20-01 (components/switch); 2026-12-01_00-00-00 (styles/color/roles)',
    );
  });

  it('should give the one release of the pull', () => {
    expect(
      oneRelease([{ address: 'components/switch', loaded: loaded('r') }]),
    ).toBe('r');
  });
});

describe('inTarget', () => {
  it('should not take a page whose address only starts with the target’s', () => {
    expect(inTarget('components/switches', 'components/switch')).toBe(false);
  });
});

describe('disallowed', () => {
  const robots =
    'User-agent: *\nDisallow: /archive\nDisallow: /*?*q=\n\nUser-agent: other\nDisallow: /components';

  it('should disallow what robots.txt disallows for every agent', () => {
    expect([
      disallowed(robots)('/archive/x'),
      disallowed(robots)('/search?q=a'),
    ]).toEqual([true, true]);
  });

  it('should allow what only another agent’s rules disallow', () => {
    expect(disallowed(robots)('/components/switch/specs')).toBe(false);
  });
});

describe('pageAddress', () => {
  const sections = (...visible: boolean[]): unknown => ({
    sections: visible.map((isVisible) => ({ isVisible })),
  });

  it('should take a page of several tabs at its tab’s parent', () => {
    expect(pageAddress('components/switch/specs', sections(true, true))).toBe(
      'components/switch',
    );
  });

  it('should take a page of one visible tab at its own address', () => {
    expect(
      pageAddress('foundations/content-design/overview', sections(true, false)),
    ).toBe('foundations/content-design/overview');
  });
});

describe('tabSlug', () => {
  it('should write a section’s name as the site writes its tab’s address', () => {
    expect([
      tabSlug('Large & extra-large'),
      tabSlug('Tokens &amp; specs'),
    ]).toEqual(['large-extra-large', 'tokens-specs']);
  });
});

describe('rewriteLink', () => {
  const site = new Map([
    ['button-groups', { address: 'components/button-groups', inCopy: true }],
    [
      'motion-easing',
      { address: 'styles/motion/easing-and-duration', inCopy: false },
    ],
  ]);

  it('should link a page’s own address to the copy’s file and tab', () => {
    expect(
      rewriteLink(
        'https://m3.material.io/components/button-groups/overview',
        'components',
        site,
      ),
    ).toBe('components/button-groups.md#overview');
  });

  it('should link a page left out at its own address to its official address', () => {
    expect(
      rewriteLink(
        '/styles/motion/easing-and-duration/tokens-specs',
        'components/switch',
        site,
      ),
    ).toBe(
      'https://m3.material.io/styles/motion/easing-and-duration/tokens-specs',
    );
  });

  it('should link a tab to its heading’s anchor in the copy’s file', () => {
    const anchored = new Map([
      [
        'grids-spacing',
        {
          address: 'foundations/layout/grids-spacing',
          inCopy: true,
          anchors: tabAnchors(['Overview & principles', 'Specs']),
        },
      ],
      [
        'all-buttons',
        {
          address: 'components/all-buttons',
          inCopy: true,
          anchors: tabAnchors(['Tab 1']),
        },
      ],
    ]);
    expect([
      rewriteLink(
        '/m3/pages/grids-spacing/overview-principles',
        'components/switch',
        anchored,
      ),
      rewriteLink('/m3/pages/all-buttons/tab-1', 'components/switch', anchored),
    ]).toEqual([
      '../foundations/layout/grids-spacing.md#overview--principles',
      'all-buttons.md',
    ]);
  });

  it('should keep an address of the site that is no page of the map', () => {
    expect(
      rewriteLink(
        'https://m3.material.io/blog/expressive',
        'components/switch',
        site,
      ),
    ).toBe('https://m3.material.io/blog/expressive');
  });

  it('should keep a link to another site, without tracking', () => {
    expect(
      rewriteLink(
        'https://example.com/a?utm_medium=x&gl=us#b',
        'components/switch',
        new Map(),
      ),
    ).toBe('https://example.com/a#b');
  });
});

function manifestPage(overrides: Partial<ManifestPage>): ManifestPage {
  return {
    address: 'components/switch',
    slug: 'switch',
    title: 'Switch',
    release: '2026-11-19_06-20-01',
    pulled: '2026-12-02',
    contentFile: 'a4ad43f1.json',
    tabs: [
      { name: 'Specs', url: 'https://m3.material.io/components/switch/specs' },
    ],
    updatedTimestamp: '2026-07-17T07:03:01.922Z',
    latestChunkTimestamp: '2026-08-01T00:00:00.000Z',
    sha256: 'x',
    ...overrides,
  };
}

describe('stalePages (P19)', () => {
  const content = {
    updatedTimestamp: '2026-07-17T07:03:01.922Z',
    sections: [
      {
        contentBlocks: [
          { contentChunks: [{ updatedTimestamp: '2026-08-01T00:00:00.000Z' }] },
        ],
      },
    ],
  };
  const fetchContent = (): Promise<Response> =>
    Promise.resolve(Response.json(content));

  it('should list nothing against the manifest as pulled', async () => {
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [manifestPage({})],
    };
    expect(
      await stalePages(manifest, '2026-11-19_06-20-01', fetchContent),
    ).toEqual([]);
  });

  it('should list a page whose own timestamp differs from the manifest’s', async () => {
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [manifestPage({ updatedTimestamp: '2026-07-01T00:00:00.000Z' })],
    };
    expect(
      await stalePages(manifest, '2026-11-19_06-20-01', fetchContent),
    ).toEqual([{ address: 'components/switch', why: 'the page changed' }]);
  });

  it('should list a page whose content file can’t be read, and go on', async () => {
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [
        manifestPage({}),
        manifestPage({ address: 'styles/color/roles', contentFile: 'b.json' }),
      ],
    };
    const stale = await stalePages(manifest, 'r', (url) => {
      if (url.endsWith('a4ad43f1.json')) {
        return Promise.reject(new TypeError('fetch failed'));
      }
      return Promise.resolve(
        new Response('<!doctype html>', {
          headers: { 'content-type': 'text/html' },
        }),
      );
    });
    expect(
      stale.map((page) => [
        page.address,
        page.why.includes("couldn't be read"),
      ]),
    ).toEqual([
      ['components/switch', true],
      ['styles/color/roles', true],
    ]);
  });

  it('should list a page whose chunk is newer than the manifest’s timestamp', async () => {
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [
        manifestPage({ latestChunkTimestamp: '2026-07-01T00:00:00.000Z' }),
      ],
    };
    expect(
      await stalePages(manifest, '2026-11-19_06-20-01', fetchContent),
    ).toEqual([{ address: 'components/switch', why: 'a chunk changed' }]);
  });

  it('should read the content file at the release it is given', async () => {
    const urls: string[] = [];
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [manifestPage({})],
    };
    await stalePages(manifest, '2026-12-01_00-00-00', async (url) => {
      urls.push(url);
      return await fetchContent();
    });
    expect(urls).toEqual([
      'https://m3.material.io/_dsm/content/m3/2026-12-01_00-00-00/a4ad43f1.json',
    ]);
  });
});

describe('pageImages', () => {
  it('should read each image’s source and cache name from the page', () => {
    const markdown =
      '![Track](<https://firebasestorage.googleapis.com/a.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-5.png`';
    expect(pageImages(markdown, 'components/switch')).toEqual([
      {
        url: 'https://firebasestorage.googleapis.com/a.png?alt=media',
        name: 'specs-5.png',
      },
    ]);
  });
});

const PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d,
]);

const IMAGE = {
  url: 'https://firebasestorage.googleapis.com/a.png?alt=media',
  name: 'specs-5.png',
};

/** A cache directory of the row's own, removed when the row ends. */
async function cacheDirectory(): Promise<URL> {
  const path = await mkdtemp(join(tmpdir(), 'm3-spec-images-'));
  onTestFinished(async () => {
    await rm(path, { recursive: true, force: true });
  });

  return pathToFileURL(`${path}/`);
}

/** A `fetch` that answers every address with `body` as a PNG. */
function answer(body: Uint8Array<ArrayBuffer> | string): typeof fetch {
  return () =>
    Promise.resolve(
      new Response(body, {
        status: 200,
        headers: { 'content-type': 'image/png' },
      }),
    );
}

describe('fetchImage (#540)', () => {
  it('should count a body that is not a PNG as not fetched, write no file and fail the run', async () => {
    const directory = await cacheDirectory();
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { exitCode } = process;
    onTestFinished(() => {
      errors.mockRestore();
      process.exitCode = exitCode;
    });

    const fetched = await fetchImage(IMAGE, directory, answer('{}'));

    expect({
      fetched,
      files: await readdir(directory),
      named: errors.mock.calls.some(([line]) =>
        String(line).includes(IMAGE.url),
      ),
      exitCode: process.exitCode,
    }).toEqual({ fetched: false, files: [], named: true, exitCode: 1 });
  });

  // A PNG body with one byte of its signature changed to 0, which no byte of
  // the signature is: each row fails for a check that stops before that byte.
  it.each([1, 2, 3, 4, 5, 6, 7])(
    'should refuse a body that has the first %i bytes of the PNG signature and not the next',
    async (length) => {
      const directory = await cacheDirectory();
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { exitCode } = process;
      onTestFinished(() => {
        vi.restoreAllMocks();
        process.exitCode = exitCode;
      });

      const fetched = await fetchImage(
        IMAGE,
        directory,
        answer(PNG.with(length, 0)),
      );

      expect([fetched, await readdir(directory)]).toEqual([false, []]);
    },
  );

  it('should fetch again an image whose cached file is not a PNG', async () => {
    const directory = await cacheDirectory();
    const file = new URL(IMAGE.name, directory);
    await writeFile(file, '{}');

    const fetched = await fetchImage(IMAGE, directory, answer(PNG));

    expect([fetched, new Uint8Array(await readFile(file))]).toEqual([
      true,
      PNG,
    ]);
  });

  it('should keep a cached PNG without fetching it', async () => {
    const directory = await cacheDirectory();
    await writeFile(new URL(IMAGE.name, directory), PNG);
    const fetchImpl = vi.fn(answer(PNG));

    const fetched = await fetchImage(IMAGE, directory, fetchImpl);

    expect([fetched, fetchImpl.mock.calls.length]).toEqual([false, 0]);
  });

  it('should take a GIF body under a GIF name', async () => {
    const directory = await cacheDirectory();

    const fetched = await fetchImage(
      { url: IMAGE.url, name: 'specs-6.gif' },
      directory,
      answer('GIF89a\x01\x00'),
    );

    expect(fetched).toBe(true);
  });

  it('should refuse a PNG body under a GIF name', async () => {
    const directory = await cacheDirectory();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { exitCode } = process;
    onTestFinished(() => {
      vi.restoreAllMocks();
      process.exitCode = exitCode;
    });

    const fetched = await fetchImage(
      { url: IMAGE.url, name: 'specs-6.gif' },
      directory,
      answer(PNG),
    );

    expect(fetched).toBe(false);
  });
});

describe('renderIndex (P14)', () => {
  it('should list a page left out with its reason, its replacement and its addresses', () => {
    const index = renderIndex({
      copyVersion: 1,
      store: { release: 'r' },
      pages: [
        manifestPage({
          address: 'components/segmented-buttons',
          title: 'Segmented buttons',
          tabs: [
            {
              name: 'Overview',
              url: 'https://m3.material.io/components/segmented-buttons/overview',
            },
          ],
          leftOut: {
            reason:
              'Segmented buttons are no longer recommended. Use the [connected button group](button-groups.md#overview) instead.',
            replacement: {
              name: 'connected button group',
              address: 'components/button-groups',
            },
          },
        }),
      ],
    });
    expect(index).not.toContain('](button-groups.md');
    expect(index).toContain(
      '- Segmented buttons — left out: Segmented buttons are no longer recommended. Use the [connected button group](pages/components/button-groups.md#overview) instead.; instead: connected button group ([components/button-groups](pages/components/button-groups.md)) — <https://m3.material.io/components/segmented-buttons/overview>',
    );
  });
});

describe('report', () => {
  it('should list the sets and tokens that the generated tables leave out, by page and set', () => {
    const text = report({
      target: 'components/switch',
      date: '2026-12-02',
      release: 'r',
      store: 'r',
      previousReleases: [],
      added: [],
      removed: [],
      changed: [],
      noContent: [],
      pagesLeftOut: [],
      partsLeftOut: [],
      unruled: [],
      hidden: [],
      unknownLinks: [],
      gaps: [],
      setsLeftOut: [
        {
          page: 'components/switch',
          module: 'TOKEN_TABLE switch-id',
          set: 'Switch',
          tokenSetName: 'md.comp.switch',
          tokens: ['md.comp.switch.old'],
        },
        {
          page: 'components/switch',
          module: 'TOKEN_TABLE switch-id',
          set: 'Switch (baseline)',
          tokenSetName: 'md.comp.switch.baseline',
          signal: '(baseline)',
        },
      ],
    });
    expect(text).toContain(
      [
        '## Sets and tokens left out of generated tables: 2',
        '',
        '- components/switch, Switch (`md.comp.switch`): 1 deprecated token',
        '- components/switch, Switch (baseline) (`md.comp.switch.baseline`): the set, marked (baseline)',
      ].join('\n'),
    );
  });
});

type Section = readonly [name: string, html: string];

/** A page's Markdown as `pull()` writes it, from a content file of these sections. */
function pulledMarkdown(
  pulled: string,
  description: string | undefined,
  ...sections: Section[]
): string {
  const conversion = convertPage(
    {
      address: 'components/switch',
      content: {
        title: 'Switch',
        slug: 'switch',
        updatedTimestamp: '2026-01-02T00:00:00Z',
        ...(description === undefined ? {} : { description }),
        sections: sections.map(([name, html]) => ({
          name,
          isVisible: true,
          contentBlocks: [
            {
              pageContentBlockCanonId: `block-${name}`,
              contentChunks: [
                {
                  contentChunkType: 'TEXT',
                  htmlValue: html,
                  updatedTimestamp: '2026-01-01T00:00:00Z',
                },
              ],
            },
          ],
        })),
      },
      release: '2026-11-19_06-20-01',
      pulled,
    },
    new Map([['switch', { address: 'components/switch', inCopy: true }]]),
  );
  if (conversion.kind !== 'page') {
    throw new Error('components/switch is left out');
  }
  return conversion.markdown;
}

/** The report's _Pages changed_ list for one page's two texts. */
function pagesChanged(before: string, after: string): string {
  const parts = changedParts(before, after);
  const text = report({
    target: 'components/switch',
    date: '2026-12-03',
    release: 'r',
    store: 'r',
    previousReleases: [],
    added: [],
    removed: [],
    changed: parts.length > 0 ? [{ address: 'components/switch', parts }] : [],
    noContent: [],
    pagesLeftOut: [],
    partsLeftOut: [],
    unruled: [],
    hidden: [],
    unknownLinks: [],
    gaps: [],
    setsLeftOut: [],
  });
  return text.slice(
    text.indexOf('## Pages changed'),
    text.indexOf('## Addresses that requested no content file'),
  );
}

describe('changedParts (#475)', () => {
  const tabs: Section[] = [
    ['Overview', '<p>An overview.</p>'],
    ['Specs', '<p>The specs.</p>'],
  ];

  it('should list a page of one section whose text changed', () => {
    expect(
      pagesChanged(
        pulledMarkdown('2026-12-02', undefined, ['Tab 1', '<p>Old.</p>']),
        pulledMarkdown('2026-12-03', undefined, ['Tab 1', '<p>New.</p>']),
      ),
    ).toBe('## Pages changed: 1\n\n- components/switch: the page\n\n');
  });

  it('should name the text above the first tab when only the lead changed', () => {
    expect(
      pagesChanged(
        pulledMarkdown('2026-12-02', 'The old lead.', ...tabs),
        pulledMarkdown('2026-12-03', 'The new lead.', ...tabs),
      ),
    ).toBe(
      '## Pages changed: 1\n\n- components/switch: the text above the first tab\n\n',
    );
  });

  it('should list nothing when only the pull date changed', () => {
    expect(
      pagesChanged(
        pulledMarkdown('2026-12-02', 'The lead.', ...tabs),
        pulledMarkdown('2026-12-03', 'The lead.', ...tabs),
      ),
    ).toBe('## Pages changed: 0\n\n\n');
  });

  it('should name only the tab that changed', () => {
    expect(
      pagesChanged(
        pulledMarkdown('2026-12-02', 'The lead.', ...tabs),
        pulledMarkdown('2026-12-03', 'The lead.', tabs[0]!, [
          'Specs',
          '<p>The new specs.</p>',
        ]),
      ),
    ).toBe('## Pages changed: 1\n\n- components/switch: Specs\n\n');
  });
});
