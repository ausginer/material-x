/**
 * `repo:RD-148` properties 1, 5 and 6 and `repo:RD-149` properties 1 and 3,
 * over the built package and the sources: the host sheet declares the
 * reduced-motion multiplier `initial` in an anonymous layer and sets it to 0
 * under the preference, both rules and each built multiplier name one
 * property, and no other sheet sets or repeats it.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'src');
const HOST = 'core/styles/host/host.css.js';

/** The rule that sets the multiplier, as the production build writes it. */
const SETTER =
  /@media \(prefers-reduced-motion:reduce\)\{:host\{(--[\w-]+):0\}\}/u;
/** A multiplier that the build writes into a duration. */
const MULTIPLIER = /\* var\((--[\w-]+),1\)\)/gu;
/** A rule under the preference, in a source sheet without its comments. */
const REDUCE_RULE = /@media[^{]*prefers-reduced-motion/u;

/** A built module's CSS, the text that it passes to `replaceSync`. */
const SHEET_TEXT = /replaceSync\(`([^`]*)`\)/u;

/** Each built sheet's CSS, by its path from the package's root. */
async function builtSheets(): Promise<ReadonlyMap<string, string>> {
  const sheets = new Map<string, string>();

  for await (const file of glob('**/*.css.js', {
    cwd: ROOT,
    exclude: (name) => ['node_modules', 'src', 'tests'].includes(name),
  })) {
    const [, css = ''] =
      SHEET_TEXT.exec(await readFile(resolve(ROOT, file), 'utf8')) ?? [];
    sheets.set(file, css);
  }

  return sheets;
}

/**
 * Each declaration of `name` in minified `css`, as the preludes of the blocks
 * around it and its value: `@layer :host initial`.
 */
function declarationsOf(css: string, name: string): string[] {
  const declarations: string[] = [];
  const preludes: string[] = [];
  let start = 0;

  for (let index = 0; index < css.length; index += 1) {
    const char = css[index];

    if (char === '{') {
      preludes.push(css.slice(start, index));
      start = index + 1;
    } else if (char === '}' || char === ';') {
      if (css.startsWith(`${name}:`, start)) {
        const value = css.slice(start + name.length + 1, index);
        declarations.push([...preludes, value].join(' '));
      }

      if (char === '}') {
        preludes.pop();
      }

      start = index + 1;
    }
  }

  return declarations;
}

describe('repo:RD-148 and repo:RD-149 the built package', () => {
  it('should set the multiplier in two rules, the host sheet’s: initial in an anonymous layer, and 0 under reduced motion', async () => {
    const sheets = await builtSheets();
    const [, name = ''] = SETTER.exec(sheets.get(HOST)!) ?? [];
    const declarations = [...sheets].flatMap(([file, css]) =>
      declarationsOf(css, name).map((declaration) => `${file} ${declaration}`),
    );

    expect(name).toMatch(/^--/u);
    expect(declarations).toEqual([
      `${HOST} @layer :host initial`,
      `${HOST} @media (prefers-reduced-motion:reduce) :host 0`,
    ]);
  });

  it('should name, in each multiplier of each sheet, the property that the host sheet’s two rules set', async () => {
    const sheets = await builtSheets();
    const [, name] = SETTER.exec(sheets.get(HOST)!) ?? [];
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
