import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';
import { checkAmericanSpelling } from './american-spelling.ts';

Object.assign(process.env, SCRATCH_GIT_ENV);

const MANIFEST = 'packages/material-x/custom-elements.json';

let root: string;

const git = async (...args: string[]): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    execFile('git', args, { cwd: root }, (error) => {
      if (error) {
        reject(new Error(`git ${args.join(' ')} failed`, { cause: error }));
      } else {
        resolve();
      }
    });
  });
};

/** Writes each file, keyed by its path relative to the root. */
async function writeFiles(
  files: Readonly<Record<string, string>>,
): Promise<void> {
  await Promise.all(
    Object.entries(files).map(async ([path, text]) => {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), text);
    }),
  );
}

/** Writes each file and has Git track it. */
async function trackFiles(
  files: Readonly<Record<string, string>>,
): Promise<void> {
  await writeFiles(files);
  await git('add', '--', ...Object.keys(files));
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'american-spelling-'));
  await git('init', '-q');
  await writeFiles({ [MANIFEST]: '{}' });
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('checkAmericanSpelling', () => {
  it.each([
    'packages/site/roadmap.json',
    'packages/site/src/pages/index.astro',
    'packages/site/tests/rows/home.node.test.ts',
    'packages/material-x/src/badge/badge.mdx',
    'packages/drag/src/sortable.stories.tsx',
    'packages/core/src/utils/spring.ts',
    'packages/box-quad/src/index.ts',
  ])('should refuse a British word in %s', async (path) => {
    await trackFiles({ [path]: 'A color.\nTwo colours.\n' });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: 2, word: 'colours', american: 'colors' },
    ]);
  });

  it("should refuse a British word in a description of material-x's custom elements manifest", async () => {
    await writeFiles({
      [MANIFEST]: JSON.stringify(
        { description: 'The default\ncolours keep their contrast.' },
        null,
        2,
      ),
    });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path: MANIFEST, line: 2, word: 'colours', american: 'colors' },
    ]);
  });

  it("should refuse a British word in a file's name", async () => {
    const path = 'packages/site/src/fonts/licences.ts';
    await trackFiles({ [path]: '' });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: null, word: 'licences', american: 'licenses' },
    ]);
  });

  it('should refuse a British word inside an identifier', async () => {
    const path = 'packages/site/src/theme/seeds.ts';
    await trackFiles({ [path]: 'const seedColour = NEIGHBOUR_COUNT;' });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: 1, word: 'Colour', american: 'color' },
      { path, line: 1, word: 'NEIGHBOUR', american: 'neighbor' },
    ]);
  });

  it.each([
    ['analysed', 'analyzed'],
    ['artefact', 'artifact'],
    ['behaviour', 'behavior'],
    ['cancelling', 'canceling'],
    ['catalogue', 'catalog'],
    ['catalogued', 'cataloged'],
    ['cataloguing', 'cataloging'],
    ['centred', 'centered'],
    ['centres', 'centers'],
    ['centring', 'centering'],
    ['colourise', 'colorize'],
    ['defence', 'defense'],
    ['favourite', 'favorite'],
    ['fulfil', 'fulfill'],
    ['grey', 'gray'],
    ['honour', 'honor'],
    ['judgement', 'judgment'],
    ['labelled', 'labeled'],
    ['licence', 'license'],
    ['localise', 'localize'],
    ['metres', 'meters'],
    ['normalisation', 'normalization'],
    ['recoloured', 'recolored'],
    ['whilst', 'while'],
  ])('should refuse %s and name %s', async (word, american) => {
    const path = 'packages/site/src/site.ts';
    await trackFiles({ [path]: word });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: 1, word, american },
    ]);
  });

  it('should pass American words that contain part of a British form', async () => {
    await trackFiles({
      'packages/site/src/site.ts':
        'analyses, cancellation, emphasis, fulfilled, nameTree, organism, specialist',
    });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });

  it("should pass aria-labelledby and the DOM's names that are made from it", async () => {
    await trackFiles({
      'packages/site/src/site.ts': 'aria-labelledby ariaLabelledByElements',
    });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });

  it("should pass the names of Material's grey tokens", async () => {
    await trackFiles({
      'packages/site/src/site.ts':
        'md.ref.palette.grey0 md.ref.palette.grey50 md.ref.palette.grey-variant100',
    });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });

  it('should refuse grey in a name that is not a token of Material', async () => {
    const path = 'packages/site/src/styles/tile.styles.css';
    await trackFiles({ [path]: '.grey-variant0 {}\n.grey50 {}\n' });

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: 1, word: 'grey', american: 'gray' },
      { path, line: 2, word: 'grey', american: 'gray' },
    ]);
  });

  it("should pass a font's license text", async () => {
    await trackFiles({ 'packages/site/fonts/OFL.txt': 'This licence' });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });

  it('should pass a British word in a file outside the sources', async () => {
    await trackFiles({
      'packages/material-x/src/badge/badge.ts': '// The colour',
      'packages/box-quad/.plan/probes/demo.stories.tsx': '// The colour',
      'README.md': 'The colour',
    });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });

  it('should read the other files when a tracked file is deleted and the deletion is not staged', async () => {
    const path = 'packages/site/src/site.ts';
    const deleted = 'packages/site/src/fonts/licences.ts';
    await trackFiles({ [path]: 'The colour', [deleted]: 'The colour' });
    await rm(join(root, deleted));

    expect(await checkAmericanSpelling(root)).toEqual([
      { path, line: 1, word: 'colour', american: 'color' },
    ]);
  });

  it("should pass a file that Git doesn't track", async () => {
    await writeFiles({ 'packages/site/dist/index.html': 'The colour' });

    expect(await checkAmericanSpelling(root)).toEqual([]);
  });
});
