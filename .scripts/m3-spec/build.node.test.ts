import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { markdownToHtml } from 'satteri';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
/* eslint-disable import-x/no-relative-packages */
import { toCSSValue } from '../../packages/tproc/src/processToken.ts';
import type {
  StoredSet,
  StoredToken,
} from '../../packages/tproc/src/store/schema.ts';
import { Store } from '../../packages/tproc/src/store/Store.ts';
/* eslint-enable import-x/no-relative-packages */
import { buildCopy, buildPage, type BuildStore } from './build.ts';
import { MODULE_END, moduleMarker, type TokenModule } from './convert.ts';
import { serializeManifest, type CopyManifest } from './copy.ts';

function token(tokenName: string, px: number, deprecated = false): StoredToken {
  return {
    tokenName,
    displayName: tokenName,
    tokenValueType: 'length',
    values: [{ length: { value: px, unit: 'DIPS' } }],
    ...(deprecated && { deprecationMessage: { message: 'gone' } }),
  };
}

function set(
  tokenSetName: string,
  displayName: string,
  ...tokens: StoredToken[]
): StoredSet {
  return { tokenSetName, displayName, tokens };
}

function buildStore(height = 32, oldDeprecated = true): BuildStore {
  const store = new Store({
    context: { contextTagGroups: [] },
    sets: [
      set(
        'md.comp.switch',
        'Switch',
        token('md.comp.switch.track.height', height),
        token('md.comp.switch.old', 1, oldDeprecated),
      ),
      set(
        'md.comp.switch.baseline',
        'Switch (baseline)',
        token('md.comp.switch.baseline.width', 4),
      ),
      set(
        'md.comp.fab',
        'FAB - Standard',
        token('md.comp.fab.container.height', 56),
      ),
      set(
        'md.comp.chip',
        ' Chip - Common ',
        token('md.comp.chip.container.height', 32),
      ),
    ],
    tables: [
      {
        kind: 'TOKEN_TABLE',
        componentId: 'switch-id',
        componentName: 'Switch',
        tokenSetNames: ['md.comp.switch', 'md.comp.switch.baseline'],
      },
    ],
  });
  return { release: '2026-11-19_06-20-01', store, toCSSValue };
}

function moduleOf(module: TokenModule): string {
  return `${moduleMarker(module)}\n${MODULE_END}`;
}

const PAGE = [
  "Modified: with token values from tproc's store at its release ⟨⟩.",
  '',
  'Track height: `md.comp.switch.track.height`, and [`md.comp.switch.track.height`](../x.md).',
  '',
  moduleOf({ type: 'TOKEN_TABLE', componentId: 'switch-id' }),
  '',
].join('\n');

describe('buildPage', () => {
  it('should change nothing when it runs on its own output (P9)', () => {
    const once = buildPage(PAGE, buildStore()).markdown;
    expect(buildPage(once, buildStore()).markdown).toBe(once);
  });

  it('should write the store’s value after a token name in the text', () => {
    expect(buildPage(PAGE, buildStore()).markdown).toContain(
      'Track height: `md.comp.switch.track.height` ⟨store 2026-11-19_06-20-01: 32px⟩, and [`md.comp.switch.track.height`](../x.md) ⟨store 2026-11-19_06-20-01: 32px⟩.',
    );
  });

  it('should write the store’s release in the attribution', () => {
    expect(buildPage(PAGE, buildStore()).markdown).toContain(
      "with token values from tproc's store at its release ⟨2026-11-19_06-20-01⟩.",
    );
  });

  it('should change exactly the parts that show a changed value (P10)', () => {
    const before = buildPage(PAGE, buildStore()).markdown.split('\n');
    const after = buildPage(PAGE, buildStore(36)).markdown.split('\n');
    const changed = after.flatMap((line, i) =>
      line === before[i] ? [] : [line],
    );
    expect(changed).toEqual([
      'Track height: `md.comp.switch.track.height` ⟨store 2026-11-19_06-20-01: 36px⟩, and [`md.comp.switch.track.height`](../x.md) ⟨store 2026-11-19_06-20-01: 36px⟩.',
      '| `md.comp.switch.track.height` | 36px |',
    ]);
  });

  it('should mark a name that the store doesn’t have (P11)', () => {
    expect(
      buildPage('See `md.sys.missing.token`.', buildStore()).markdown,
    ).toBe(
      'See `md.sys.missing.token` ⟨store 2026-11-19_06-20-01: not a token of the store⟩.',
    );
  });

  it('should mark a deprecated token (P11)', () => {
    expect(buildPage('See `md.comp.switch.old`.', buildStore()).markdown).toBe(
      'See `md.comp.switch.old` ⟨store 2026-11-19_06-20-01: deprecated, 1px⟩.',
    );
  });
});

describe('buildPage token modules (P18)', () => {
  it('should give a module that lists no sets its table’s sets from the manifest, and name the baseline set and the deprecated token it leaves out', () => {
    const { markdown } = buildPage(
      moduleOf({ type: 'TOKEN_TABLE', componentId: 'switch-id' }),
      buildStore(),
    );
    expect(markdown).toBe(
      [
        '<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"switch-id"} -->',
        "Token values from tproc's store at release 2026-11-19_06-20-01, in the rendered context.",
        '',
        '**Switch** (`md.comp.switch`)',
        '',
        '| Token | Value |',
        '| --- | --- |',
        '| `md.comp.switch.track.height` | 32px |',
        '',
        'Left out of this table, deprecated: `md.comp.switch.old`.',
        '',
        'Left out: **Switch (baseline)** (`md.comp.switch.baseline`), a set marked (baseline).',
        '<!-- /m3-spec:tokens -->',
      ].join('\n'),
    );
  });

  it('should return what the tables leave out, as it returns the gaps', () => {
    expect(
      buildPage(
        moduleOf({ type: 'TOKEN_TABLE', componentId: 'switch-id' }),
        buildStore(),
      ).leftOut,
    ).toEqual([
      {
        module: 'TOKEN_TABLE switch-id',
        set: 'Switch',
        tokenSetName: 'md.comp.switch',
        tokens: ['md.comp.switch.old'],
      },
      {
        module: 'TOKEN_TABLE switch-id',
        set: 'Switch (baseline)',
        tokenSetName: 'md.comp.switch.baseline',
        signal: '(baseline)',
      },
    ]);
  });

  it('should change nothing on a second build of its tables', () => {
    const once = buildPage(
      moduleOf({ type: 'TOKEN_TABLE', componentId: 'switch-id' }),
      buildStore(),
    ).markdown;
    expect(buildPage(once, buildStore()).markdown).toBe(once);
  });

  it('should drop a token’s line and add its row when the store no longer marks it deprecated', () => {
    const before = buildPage(
      moduleOf({ type: 'TOKEN_TABLE', componentId: 'switch-id' }),
      buildStore(),
    ).markdown;
    const after = buildPage(before, buildStore(32, false)).markdown;
    expect([
      after.includes('Left out of this table'),
      after.includes('| `md.comp.switch.old` | 1px |'),
    ]).toEqual([false, true]);
  });

  it('should give a module that lists sets exactly those, matched by display name', () => {
    const { markdown } = buildPage(
      moduleOf({
        type: 'TOKEN_TABLE',
        componentId: 'switch-id',
        sets: ['FAB – Standard'],
      }),
      buildStore(),
    );
    expect([
      markdown.includes('`md.comp.fab`'),
      markdown.includes('`md.comp.switch`'),
    ]).toEqual([true, false]);
  });

  it('should write a table’s title in bold without the spaces around its set’s name (#1346)', () => {
    const { markdown } = buildPage(
      moduleOf({
        type: 'TOKEN_TABLE',
        componentId: 'chip-id',
        sets: ['Chip - Common'],
      }),
      buildStore(),
    );
    expect(markdownToHtml(markdown).html).toContain(
      '<p><strong>Chip - Common</strong> (<code>md.comp.chip</code>)</p>',
    );
  });

  it('should mark a set name that matches no set of the store as a gap', () => {
    expect(
      buildPage(
        moduleOf({
          type: 'TOKEN_TABLE',
          componentId: 'switch-id',
          sets: ['Spacing'],
        }),
        buildStore(),
      ).gaps,
    ).toEqual([
      {
        module: 'TOKEN_TABLE switch-id',
        name: '"Spacing", which matches 0 sets of the store',
      },
    ]);
  });

  it('should mark a component that the manifest doesn’t list as a gap', () => {
    expect(
      buildPage(
        moduleOf({ type: 'TOKEN_TABLE', componentId: 'scroll-id' }),
        buildStore(),
      ).gaps,
    ).toEqual([
      {
        module: 'TOKEN_TABLE scroll-id',
        name: "the TOKEN_TABLE table of component scroll-id, which the store's manifest doesn't list",
      },
    ]);
  });
});

describe('buildCopy', () => {
  let directory: string;
  let copy: URL;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'm3-spec-build-'));
    copy = pathToFileURL(`${directory}/`);
    await mkdir(join(directory, 'pages/components'), { recursive: true });
    await writeFile(join(directory, 'pages/components/switch.md'), PAGE);
    const manifest: CopyManifest = {
      copyVersion: 1,
      store: { release: null },
      pages: [
        {
          address: 'components/switch',
          slug: 'switch',
          title: 'Switch',
          release: '2026-11-19_06-20-01',
          pulled: '2026-12-02',
          contentFile: 'a.json',
          tabs: [],
          updatedTimestamp: '',
          latestChunkTimestamp: '',
          sha256: '',
        },
      ],
    };
    await writeFile(
      join(directory, 'manifest.json'),
      serializeManifest(manifest),
    );
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('should fail the check before the build and pass it after (P10)', async () => {
    const before = await buildCopy(buildStore(), { check: true, copy });
    await buildCopy(buildStore(), { copy });
    const after = await buildCopy(buildStore(), { check: true, copy });
    expect([before.changed, after.changed]).toEqual([
      ['index.md', 'manifest.json', 'pages/components/switch.md'],
      [],
    ]);
  });

  it('should record the store’s release and the page’s SHA-256 in the manifest', async () => {
    await buildCopy(buildStore(), { copy });
    const manifest = JSON.parse(
      await readFile(join(directory, 'manifest.json'), 'utf8'),
    ) as CopyManifest;
    expect([manifest.store.release, manifest.pages[0]!.sha256]).toEqual([
      '2026-11-19_06-20-01',
      expect.stringMatching(/^[\da-f]{64}$/u),
    ]);
  });

  it('should write nothing in a check', async () => {
    await buildCopy(buildStore(), { check: true, copy });
    expect(
      await readFile(join(directory, 'pages/components/switch.md'), 'utf8'),
    ).toBe(PAGE);
  });
});
