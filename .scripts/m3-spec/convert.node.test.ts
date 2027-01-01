import { describe, expect, it } from 'vitest';
import { convertPage, type Conversion, type ConvertedPage } from './convert.ts';
import type { SiteMap } from './links.ts';

type Chunk = Readonly<Record<string, unknown>>;

function text(html: string, extra: Chunk = {}): Chunk {
  return {
    contentChunkType: 'TEXT',
    htmlValue: html,
    updatedTimestamp: '2026-01-01T00:00:00Z',
    flex: 1,
    ...extra,
  };
}

function image(name: string, flex: number): Chunk {
  return {
    contentChunkType: 'IMAGE',
    imageUrl: `https://a/${name}.png`,
    altText: name,
    footer: `<p>Caption of ${name}</p>`,
    captionModifier: 'DO',
    flex,
  };
}

function section(name: string, ...chunks: Chunk[]): Chunk {
  return {
    name,
    isVisible: true,
    contentBlocks: [
      { pageContentBlockCanonId: `block-${name}`, contentChunks: chunks },
    ],
  };
}

function content(...sections: Chunk[]): Chunk {
  return {
    title: 'Switch',
    slug: 'switch',
    updatedTimestamp: '2026-01-02T00:00:00Z',
    sections,
  };
}

const SITE_MAP: SiteMap = new Map([
  ['switch', { address: 'components/switch', inCopy: true }],
  ['button-groups', { address: 'components/button-groups', inCopy: true }],
  [
    'motion-easing',
    { address: 'styles/motion/easing-and-duration', inCopy: false },
  ],
]);

function convert(address: string, file: unknown): Conversion {
  return convertPage(
    {
      address,
      content: file,
      release: '2026-11-19_06-20-01',
      pulled: '2026-12-02',
    },
    SITE_MAP,
  );
}

/** A content file with each chunk in a block of its own, so with no row. */
function withoutRows(file: Chunk): Chunk {
  const sections = file['sections'] as ReadonlyArray<
    Readonly<{ contentBlocks: ReadonlyArray<{ contentChunks: Chunk[] }> }>
  >;
  return {
    ...file,
    sections: sections.map((part) => ({
      ...part,
      contentBlocks: part.contentBlocks.flatMap((block) =>
        block.contentChunks.map((chunk) => ({
          ...block,
          contentChunks: [chunk],
        })),
      ),
    })),
  };
}

/** Each line of a row's mark, with the blank line before it. */
const MARK_LINES = /\n\n<!-- \/?m3-spec:(?:row|cell)\b[^\n]*-->(?=\n)/gu;

/**
 * A page of the copy. Without its rows' marks, it is byte for byte what the
 * converter writes for the same chunks outside a row.
 */
function page(address: string, file: Chunk): ConvertedPage {
  const result = convert(address, file);
  const unmarked = convert(address, withoutRows(file));
  if (result.kind !== 'page' || unmarked.kind !== 'page') {
    throw new Error(`${address} is left out`);
  }
  expect(result.markdown.replaceAll(MARK_LINES, '')).toBe(unmarked.markdown);
  return result;
}

const NOTE = (text: string): string =>
  `<div class="fr-banner note"><div class="fr-banner-icon">star</div><div class="fr-banner-content note"><div class="fr-banner-label">Note:</div><div class="fr-banner-description">${text}</div></div></div>`;

describe('convertPage allow list (P1)', () => {
  it('should refuse a field that neither list names, and name the page and the field', () => {
    expect(() =>
      convert(
        'components/switch',
        content(section('Specs', text('<p>a</p>', { authorEmail: 'x' }))),
      ),
    ).toThrow(/components\/switch: the chunk field `authorEmail`/u);
  });

  it('should refuse a chunk type that the list doesn’t have', () => {
    expect(() =>
      convert(
        'components/switch',
        content(section('Specs', { contentChunkType: 'IFRAME' })),
      ),
    ).toThrow(/components\/switch: the chunk type `IFRAME`/u);
  });

  it('should refuse an element that the list doesn’t have', () => {
    expect(() =>
      convert(
        'components/switch',
        content(section('Specs', text('<p><script>x</script></p>'))),
      ),
    ).toThrow(/components\/switch: the element <script>/u);
  });

  it('should refuse a module type that the list doesn’t have', () => {
    expect(() =>
      convert(
        'components/switch',
        content(
          section('Specs', {
            contentChunkType: 'RESOURCE',
            libraryModuleType: 'PLAYGROUND',
          }),
        ),
      ),
    ).toThrow(/the module type `PLAYGROUND`/u);
  });

  it('should drop the fields that the dropped list names', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text('<p>Kept</p>', { pageContentChunkId: 'chunk-id-1' }),
        ),
      ),
    );
    expect([
      markdown.includes('Kept'),
      markdown.includes('chunk-id-1'),
    ]).toEqual([true, false]);
  });
});

describe('convertPage attributes and links (P2)', () => {
  it('should drop ids, styles, dir and classes', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text('<p id="p1" dir="ltr" class="x" style="color:red">Plain</p>'),
        ),
      ),
    );
    expect(markdown).toMatch(/\n\nPlain\n$/u);
  });

  it('should write a spanned table out in full', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text(
            '<table><thead><tr><th>Element</th><th>Attribute</th><th>Value</th></tr></thead><tbody><tr><th rowspan="2">Track</th><td>Height</td><td>32dp</td></tr><tr><td>Width</td><td>52dp</td></tr></tbody></table>',
          ),
        ),
      ),
    );
    expect(markdown).toContain(
      '| Track | Height | 32dp |\n| Track | Width | 52dp |',
    );
  });

  it('should link a page in the copy to its file', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text('<p><a href="/m3/pages/button-groups/overview">groups</a></p>'),
        ),
      ),
    );
    expect(markdown).toContain('[groups](button-groups.md#overview)');
  });

  it('should link a page left out to its official address', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text(
            '<p><a href="/m3/pages/motion-easing/tokens-specs">easing</a></p>',
          ),
        ),
      ),
    );
    expect(markdown).toContain(
      '[easing](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)',
    );
  });

  it('should keep a link to a slug that the map doesn’t have at its absolute address, and list it', () => {
    const { markdown, unknownLinks } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text(
            '<p><a href="/google-material-3/pages/develop/android">Android</a></p>',
          ),
        ),
      ),
    );
    expect([
      markdown.includes(
        '[Android](https://m3.material.io/google-material-3/pages/develop/android)',
      ),
      unknownLinks,
    ]).toEqual([
      true,
      ['https://m3.material.io/google-material-3/pages/develop/android'],
    ]);
  });

  it('should remove utm_ and the other tracking parameters', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text(
            '<p><a href="https://developer.android.com/x?utm_source=m3&amp;hl=en&amp;page=2">x</a></p>',
          ),
        ),
      ),
    );
    expect(markdown).toContain('[x](https://developer.android.com/x?page=2)');
  });

  it('should keep a tooltip’s text and its link', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text(
            '<p>Through <app-froala-tooltip-element description="Long text" link-url="/m3/pages/button-groups/overview">groups</app-froala-tooltip-element>.</p>',
          ),
        ),
      ),
    );
    expect(markdown).toContain('Through [groups](button-groups.md#overview).');
  });
});

describe('convertPage scan (P3)', () => {
  it('should refuse a page whose text holds utm_ outside a link', () => {
    expect(() =>
      convert(
        'components/switch',
        content(section('Specs', text('<p>Add utm_source to the address</p>'))),
      ),
    ).toThrow(/components\/switch: text that matches \/utm/u);
  });

  it('should refuse a page left out whose reason holds an email-like string', () => {
    const note = NOTE(
      'This is no longer recommended in the Material 3 Expressive update. Write to someone@example.com.',
    );
    expect(() =>
      convert(
        'components/segmented-buttons',
        content(section('Overview', text(note)), section('Specs', text(note))),
      ),
    ).toThrow(/components\/segmented-buttons: text that matches/u);
  });

  it('should refuse a page whose output holds an email-like string', () => {
    expect(() =>
      convert(
        'components/switch',
        content(section('Specs', text('<p>Write to someone@example.com</p>'))),
      ),
    ).toThrow(/components\/switch: text that matches/u);
  });
});

describe('convertPage determinism (P4)', () => {
  it('should give byte-identical output for the same content file', () => {
    const file = content(
      section('Specs', text('<h2>Measurements</h2><p>Target 48dp</p>')),
    );
    expect(page('components/switch', file).markdown).toBe(
      page('components/switch', file).markdown,
    );
  });
});

describe('convertPage attribution (P5)', () => {
  const { markdown } = page(
    'components/switch',
    content(
      section('Overview', text('<p>a</p>')),
      section('Specs', text('<p>b</p>')),
    ),
  );

  it('should name each tab’s exact official address', () => {
    expect(markdown).toContain(
      '- Overview: <https://m3.material.io/components/switch/overview>\n- Specs: <https://m3.material.io/components/switch/specs>',
    );
  });

  it('should say that the official page wins', () => {
    expect(markdown).toContain(
      'The official page wins wherever this copy differs.',
    );
  });

  it('should attribute the content under CC BY 4.0 with the release and the date', () => {
    expect(markdown).toMatch(
      /Material Design 3 content by Google LLC.*CC BY 4\.0 \(<https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/>\)\. Modified: .*baseline content.*endorsed by Google\. Page release 2026-11-19_06-20-01, pulled on 2026-12-02\./u,
    );
  });
});

describe('convertPage what the site shows and hides (P22)', () => {
  it('should leave out a section that isn’t visible, and count it', () => {
    const { markdown, tabs, hidden } = page(
      'components/switch',
      content(section('Overview', text('<p>a</p>')), {
        ...section('Hidden', text('<p>secret</p>')),
        isVisible: false,
      }),
    );
    expect([markdown.includes('secret'), tabs.length, hidden]).toEqual([
      false,
      1,
      { sections: 1, blocks: 0 },
    ]);
  });

  it('should take the latest chunk timestamp from every chunk, a hidden section’s included', () => {
    const { latestChunk } = page(
      'components/switch',
      content(section('Overview', text('<p>a</p>')), {
        ...section(
          'Hidden',
          text('<p>b</p>', { updatedTimestamp: '2026-05-01T00:00:00Z' }),
        ),
        isVisible: false,
      }),
    );
    expect(latestChunk).toBe('2026-05-01T00:00:00Z');
  });

  it('should head the page with its headerTitle', () => {
    const { markdown, title } = page('components/switch', {
      ...content(section('Specs', text('<p>a</p>'))),
      headerTitle: 'Switches',
    });
    expect([markdown.startsWith('# Switches\n'), title]).toEqual([
      true,
      'Switches',
    ]);
  });

  it('should decode the character references of a plain text field', () => {
    const { markdown } = page('components/switch', {
      ...content(section('Specs', text('<p>a</p>'))),
      headerTitle: 'Grids &amp; spacing',
    });
    expect(markdown.startsWith('# Grids & spacing\n')).toBe(true);
  });

  it('should refuse an element in a plain text field', () => {
    expect(() =>
      convert('components/switch', {
        ...content(section('Specs', text('<p>a</p>'))),
        title: '<b>Switch</b>',
      }),
    ).toThrow(/components\/switch: the element <b> in a plain text field/u);
  });

  it('should write adjacent strong runs as one', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section(
          'Specs',
          text('<p>The <strong>E</strong><strong>nter</strong> key</p>'),
        ),
      ),
    );
    expect(markdown).toContain('The **Enter** key');
  });

  it('should write the description as the lead whatever isDescriptionVisible says', () => {
    const { markdown } = page('components/switch', {
      ...content(section('Specs', text('<p>a</p>'))),
      description: 'Switches toggle a setting',
      isDescriptionVisible: false,
    });
    expect(markdown).toContain('\n\nSwitches toggle a setting\n\n');
  });

  it('should give a caption the custom name in place of its modifier’s label, linked by its linkUrl', () => {
    const { markdown } = page(
      'components',
      content(
        section('Tab 1', {
          contentChunkType: 'IMAGE',
          imageUrl: 'https://firebasestorage.googleapis.com/x/c.png',
          altText: 'c',
          footer: '<p>Buttons let people take action</p>',
          captionModifier: 'DO',
          captionModifierCustomName: 'Button groups',
          linkUrl: '/m3/pages/button-groups/overview',
        }),
      ),
    );
    expect(markdown).toContain(
      '**[Button groups](components/button-groups.md#overview)**\n\nButtons let people take action',
    );
  });

  it('should write a caption’s custom name in bold without the spaces around it (#1346)', () => {
    const { markdown } = page(
      'components',
      content(
        section('Tab 1', {
          ...image('a', 1),
          captionModifierCustomName: ' Button groups ',
        }),
      ),
    );
    expect(markdown).toContain('\n\n**Button groups**\n\nCaption of a');
  });

  it('should refuse a caption modifier that has no label', () => {
    expect(() =>
      convert(
        'components/switch',
        content(
          section('Specs', {
            contentChunkType: 'IMAGE',
            imageUrl: 'https://a/b.png',
            captionModifier: 'MAYBE',
          }),
        ),
      ),
    ).toThrow(/the caption modifier `MAYBE`/u);
  });

  it('should leave out a hidden block, and count it', () => {
    const { markdown, hidden } = page('components/switch', {
      ...content(),
      sections: [
        {
          name: 'Specs',
          isVisible: true,
          contentBlocks: [
            { isHidden: true, contentChunks: [text('<p>secret</p>')] },
          ],
        },
      ],
    });
    expect([markdown.includes('secret'), hidden]).toEqual([
      false,
      { sections: 0, blocks: 1 },
    ]);
  });
});

describe('convertPage media', () => {
  it('should write an image with its alt text, size, source and cache name', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section('Specs', {
          contentChunkType: 'IMAGE',
          imageUrl: 'https://firebasestorage.googleapis.com/x/a.png?alt=media',
          imageWidth: 1004,
          imageHeight: 600,
          altText: 'Measurements of switches',
        }),
      ),
    );
    expect(markdown).toContain(
      '![Measurements of switches](<https://firebasestorage.googleapis.com/x/a.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-1.png`',
    );
  });

  it('should write a caption and its label after its image', () => {
    const { markdown } = page(
      'components/switch',
      content(
        section('Guidelines', {
          contentChunkType: 'IMAGE',
          imageUrl: 'https://firebasestorage.googleapis.com/x/b.png',
          altText: 'b',
          footer: '<ol><li>Track</li><li>Handle</li></ol>',
          captionModifier: "DON'T",
        }),
      ),
    );
    expect(markdown).toContain("**Don't**\n\n1. Track\n2. Handle");
  });
});

describe('convertPage rows (repo:RD-283)', () => {
  /** The page's Markdown under its head, with each block of `blocks` a list of chunks. */
  function body(...blocks: Chunk[][]): string {
    const { markdown } = page('components/switch', {
      ...content(),
      sections: [
        {
          name: 'Specs',
          isVisible: true,
          contentBlocks: blocks.map((contentChunks) => ({ contentChunks })),
        },
      ],
    });
    return markdown.slice(markdown.indexOf('## Specs\n\n') + 10);
  }

  /** The rows of `markdown`, each as its cells' shares and their text. */
  function rows(markdown: string): Array<Array<[number, string]>> {
    return [
      ...markdown.matchAll(
        /^<!-- m3-spec:row -->\n\n([\s\S]*?)\n?^<!-- \/m3-spec:row -->$/gmu,
      ),
    ].map(([, row]) =>
      row!
        .split('<!-- m3-spec:cell ')
        .slice(1)
        .map((cell) => {
          const end = cell.indexOf(' -->');
          return [
            (JSON.parse(cell.slice(0, end)) as { share: number }).share,
            cell.slice(end + 4).trim(),
          ];
        }),
    );
  }

  const A = `![a](<https://a/a.png>) — size not given, \`just m3-spec-images components/switch\` → \`.m3-spec-cache/images/components/switch/specs-1.png\`\n\n**Do**\n\nCaption of a`;

  it('should write each mark as a comment on a line and in a block of its own', () => {
    expect(body([text('<h4>Label</h4><p>Text</p>'), image('a', 2)])).toBe(
      `<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Label

Text

<!-- m3-spec:cell {"share":2} -->

${A}

<!-- /m3-spec:row -->
`,
    );
  });

  it('should give each cell the share of its chunk, in order', () => {
    const p = (flex: number): Chunk => text('<p>t</p>', { flex });
    expect(
      rows(
        body([p(1), p(2)], [p(2), p(1)], [p(1), p(1)], [p(1), p(1), p(1)]),
      ).map((cells) => cells.map(([share]) => share)),
    ).toEqual([
      [1, 2],
      [2, 1],
      [1, 1],
      [1, 1, 1],
    ]);
  });

  it('should write an EMPTY or NULL chunk as a cell mark alone', () => {
    expect(
      rows(
        body(
          [{ contentChunkType: 'EMPTY', flex: 1 }, image('a', 2)],
          [
            text('<p>b</p>', { flex: 2 }),
            { contentChunkType: 'NULL', flex: 1 },
          ],
        ),
      ),
    ).toEqual([
      [
        [1, ''],
        [2, A],
      ],
      [
        [2, 'b'],
        [1, ''],
      ],
    ]);
  });

  it('should write no mark for a block of one chunk', () => {
    expect(body([text('<p>a</p>', { flex: 2 })], [text('<p>b</p>')])).toBe(
      'a\n\nb\n',
    );
  });

  it('should refuse a share that the list doesn’t have', () => {
    expect(() =>
      body([text('<p>a</p>'), text('<p>b</p>', { flex: 3 })]),
    ).toThrow(/components\/switch: the share 3 of a row's cell/u);
  });

  it('should keep the rows balanced where a baseline part runs from one into others', () => {
    expect(
      rows(
        body(
          [
            text('<p>Before</p><h3>Baseline switch</h3><p>Cut</p>'),
            image('cut', 2),
          ],
          [text('<h4>Cut</h4>'), image('cut', 1), image('cut', 1)],
          [text('<p>Cut</p>'), text('<h3>Kept</h3>', { flex: 2 })],
        ),
      ),
    ).toEqual([
      [
        [1, 'Before'],
        [2, ''],
      ],
      [
        [1, ''],
        [2, '#### Kept'],
      ],
    ]);
  });
});

describe('convertPage page left out (P14)', () => {
  it('should leave out a component page whose every tab opens with the note in a row', () => {
    const note = text(
      NOTE(
        'This is no longer recommended in the Material 3 Expressive update.',
      ),
    );
    expect(
      convert(
        'components/segmented-buttons',
        content(
          section('Overview', note, image('a', 2)),
          section('Specs', note),
        ),
      ).kind,
    ).toBe('left-out');
  });

  it('should leave out a component page whose every tab opens with the note', () => {
    const note = NOTE(
      'Segmented buttons are no longer recommended in the Material 3 expressive update. Use the <a href="/m3/pages/button-groups/overview/">connected button group</a> instead.',
    );
    const result = convert(
      'components/segmented-buttons',
      content(section('Overview', text(note)), section('Specs', text(note))),
    );
    expect(result).toMatchObject({
      kind: 'left-out',
      reason: expect.stringMatching(
        /^Segmented buttons are no longer recommended/u,
      ),
      replacement: {
        name: 'connected button group',
        address: 'components/button-groups',
      },
      tabs: [
        {
          name: 'Overview',
          url: 'https://m3.material.io/components/segmented-buttons/overview',
        },
        {
          name: 'Specs',
          url: 'https://m3.material.io/components/segmented-buttons/specs',
        },
      ],
    });
  });

  it('should keep a component page whose tabs open with a caution that says it, not a note', () => {
    const caution = NOTE(
      'This is no longer recommended in the Material 3 Expressive update.',
    ).replaceAll('note', 'caution');
    expect(
      convert(
        'components/fab',
        content(
          section('Overview', text(caution)),
          section('Specs', text(caution)),
        ),
      ).kind,
    ).toBe('page');
  });

  it('should refuse a component page on which some tabs open with the note and not all', () => {
    const note = NOTE(
      'This is no longer recommended in the Material 3 Expressive update.',
    );
    expect(() =>
      convert(
        'components/segmented-buttons',
        content(
          section('Overview', text(note)),
          section('Specs', text('<p>b</p>')),
        ),
      ),
    ).toThrow(
      /components\/segmented-buttons: a "no longer recommended" note that opens some of its tabs and not all/u,
    );
  });

  it('should read a page that the rulings list names for its record alone, and refuse the same chunk on another page', () => {
    const file = content(
      section('Applying easing', { contentChunkType: '', flex: 1 }),
      section('Specs', text('<p>a</p>', { authorEmail: 'x' })),
    );
    expect(convert('styles/motion/easing-and-duration', file)).toMatchObject({
      kind: 'left-out',
      title: 'Switch',
      slug: 'switch',
      tabs: [{ name: 'Applying easing' }, { name: 'Specs' }],
      updated: '2026-01-02T00:00:00Z',
      latestChunk: '2026-01-01T00:00:00Z',
    });
    expect(() => convert('styles/shape', file)).toThrow(
      /styles\/shape: the chunk type ``/u,
    );
  });

  it('should leave out a page that the rulings list names', () => {
    expect(
      convert(
        'styles/motion/transitions',
        content(section('Overview', text('<p>a</p>'))),
      ),
    ).toMatchObject({
      kind: 'left-out',
      reason: expect.stringContaining('450-Q4'),
      replacement: { address: 'styles/motion/overview' },
    });
  });
});

describe('convertPage part left out (P15)', () => {
  const file = content(
    section(
      'Specs',
      text('<h2>Variants</h2><p>Kept before</p>'),
      text('<h3>Baseline variants</h3><p>Dropped text</p>'),
      {
        contentChunkType: 'RESOURCE',
        libraryModuleType: 'TOKEN_TABLE',
        resourceName: 'designSystems/a/components/b',
        flex: 1,
      },
      text('<h4>Deeper</h4><p>Dropped too</p>'),
      text('<h3>Expressive variants</h3><p>Kept after</p>'),
    ),
  );

  it('should drop a baseline heading’s part with its modules up to the next heading of its level', () => {
    const { markdown } = page('components/switch', file);
    expect([
      markdown.includes('Kept before'),
      markdown.includes('Dropped'),
      markdown.includes('m3-spec:tokens'),
      markdown.includes('Kept after'),
    ]).toEqual([true, false, false, true]);
  });

  it('should name the part in the page’s head', () => {
    expect(page('components/switch', file).markdown).toContain(
      '- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/switch#block-Specs>',
    );
  });

  it('should keep a baseline heading on a styles page, with no head line and no report line', () => {
    const { markdown, leftOut, unruled } = page('styles/color/static', file);
    expect([
      markdown.includes('Dropped text'),
      leftOut.length,
      unruled.length,
    ]).toEqual([true, 0, 0]);
  });

  it('should keep a no-longer-recommended note on a styles page, and report it as unruled', () => {
    const note = NOTE(
      'This style is no longer recommended in the Material 3 Expressive update.',
    );
    const { markdown, leftOut, unruled } = page(
      'styles/color/static',
      content(
        section('Overview', text(note)),
        section('Specs', text('<p>b</p>')),
      ),
    );
    expect([
      markdown.includes('no longer recommended'),
      leftOut.length,
      unruled,
    ]).toEqual([
      true,
      0,
      [
        {
          tab: 'Overview',
          signal: 'a "no longer recommended" note',
          text: 'This style is no longer recommended in the Material 3 Expressive update.',
        },
      ],
    ]);
  });

  it('should leave out a styles page that the rulings list names, with no unruled line for its note', () => {
    const note = NOTE(
      'This is no longer recommended in the Material 3 Expressive update.',
    );
    const result = convert(
      'styles/motion/transitions',
      content(section('Overview', text(note))),
    );
    expect([result.kind, 'unruled' in result]).toEqual(['left-out', false]);
  });
});

describe('convertPage variant table (P16)', () => {
  const file = content(
    section(
      'Overview',
      text(
        '<table><thead><tr><th>Variant</th><th>M3</th><th>M3 Expressive</th></tr></thead><tbody><tr><td>FAB</td><td>Available</td><td>Available</td></tr><tr><td>Small FAB</td><td>Available</td><td>Not recommended</td></tr></tbody></table>',
      ),
    ),
  );

  it('should drop the M3 column and the rows marked Not recommended', () => {
    const { markdown } = page('components/fab', file);
    expect([
      markdown.includes(
        '| Variant | M3 Expressive |\n| --- | --- |\n| FAB | Available |\n',
      ),
      markdown.includes('Small FAB'),
    ]).toEqual([true, false]);
  });

  it('should name the table in the page’s head', () => {
    expect(page('components/fab', file).leftOut).toEqual([
      {
        what: 'the M3 column of a variant table, and the 1 row marked Not recommended',
        signal: 'an M3 and an M3 Expressive column',
        tab: 'Overview',
        url: 'https://m3.material.io/components/fab#block-Overview',
      },
    ]);
  });

  describe('with a bold head (#1288)', () => {
    const bold = content(
      section(
        'Overview',
        text(
          '<table><thead><tr><th><strong>Variant</strong></th><th><strong>M3</strong></th><th><strong>M3 Expressive</strong></th></tr></thead><tbody><tr><td>FAB</td><td>Available</td><td>Available</td></tr><tr><td>Small FAB</td><td>Available</td><td>Not recommended</td></tr></tbody></table>',
        ),
      ),
    );

    it('should drop the M3 column and the rows marked Not recommended', () => {
      const { markdown } = page('components/fab', bold);
      expect([
        markdown.includes(
          '| **Variant** | **M3 Expressive** |\n| --- | --- |\n| FAB | Available |\n',
        ),
        markdown.includes('Small FAB'),
      ]).toEqual([true, false]);
    });

    it('should name the table in the page’s head', () => {
      expect(page('components/fab', bold).leftOut).toEqual(
        page('components/fab', file).leftOut,
      );
    });
  });
});
