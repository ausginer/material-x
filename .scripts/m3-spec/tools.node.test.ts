import { describe, expect, it } from 'vitest';
import { convertPage } from './convert.ts';
import { renderIndex, type CopyManifest, type ManifestPage } from './copy.ts';
import { stalePages } from './fresh.ts';
import { pageImages } from './images.ts';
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
