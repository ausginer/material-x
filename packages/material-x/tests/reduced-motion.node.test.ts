/**
 * `repo:RD-148` properties 1, 5 and 6, over the built package and the sources:
 * one rule sets the reduced-motion multiplier, each built multiplier names the
 * property that it sets, and no other sheet repeats it by hand.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'src');
const HOST = 'core/styles/host/host.css.js';

/** The rule that sets the multiplier, as the production build writes it. */
const SETTER =
  /@media \(prefers-reduced-motion:reduce\)\{:host\{(--[\w-]+):0\}\}/gu;
/** A multiplier that the build writes into a duration. */
const MULTIPLIER = /\* var\((--[\w-]+),1\)\)/gu;
/** A rule under the preference, in a source sheet without its comments. */
const REDUCE_RULE = /@media[^{]*prefers-reduced-motion/u;

/** Each built sheet's CSS, by its path from the package's root. */
async function builtSheets(): Promise<ReadonlyMap<string, string>> {
  const sheets = new Map<string, string>();

  for await (const file of glob('**/*.css.js', {
    cwd: ROOT,
    exclude: (name) => ['node_modules', 'src', 'tests'].includes(name),
  })) {
    sheets.set(file, await readFile(resolve(ROOT, file), 'utf8'));
  }

  return sheets;
}

describe('repo:RD-148 the built package', () => {
  it('should set the multiplier in one rule, the host sheet’s, to 0 under reduced motion', async () => {
    const setters = [...(await builtSheets())].flatMap(([file, css]) =>
      [...css.matchAll(SETTER)].map(([, name]) => `${file} ${name}`),
    );

    expect(setters).toEqual([
      expect.stringMatching(new RegExp(`^${HOST} --`, 'u')),
    ]);
  });

  it('should name, in each multiplier of each sheet, the property that the host rule sets', async () => {
    const sheets = await builtSheets();
    const [[, name] = []] = sheets.get(HOST)!.matchAll(SETTER);
    const names = new Map<string, Set<string>>();

    for (const [file, css] of sheets) {
      for (const [, written] of css.matchAll(MULTIPLIER)) {
        names.set(file, (names.get(file) ?? new Set()).add(written!));
      }
    }

    // Motion is in the button's, the checkbox's and the text field's sheets,
    // so a build that writes no multiplier fails here too.
    expect(names.size).toBeGreaterThan(10);
    expect(
      [...names].filter(([, written]) =>
        [...written].some((item) => item !== name),
      ),
    ).toEqual([]);
  });
});

describe('repo:RD-148 the sources', () => {
  it('should keep a reduced-motion rule only in the host sheet and the indicators’ sheets', async () => {
    const files: string[] = [];

    for await (const file of glob('**/*.css', { cwd: SRC })) {
      const css = (await readFile(resolve(SRC, file), 'utf8')).replaceAll(
        /\/\*[\s\S]*?\*\//gu,
        '',
      );

      if (REDUCE_RULE.test(css)) {
        files.push(file);
      }
    }

    expect(files.toSorted()).toEqual([
      'core/styles/host/host.styles.css',
      'loading-indicator/styles/default/main.styles.css',
      'progress-indicator/styles/circular/main.styles.css',
      'progress-indicator/styles/linear/main.styles.css',
    ]);
  });

  it('should name the multiplier in no source sheet but the host sheet', async () => {
    const files: string[] = [];

    for await (const file of glob(['**/*.css', '**/*.css.ts'], { cwd: SRC })) {
      if ((await readFile(resolve(SRC, file), 'utf8')).includes('--_motion')) {
        files.push(file);
      }
    }

    expect(files).toEqual(['core/styles/host/host.styles.css']);
  });
});
