/**
 * `repo:RD-153` properties 1, 4 and 5 and `repo:RD-148` property 5, over the
 * built package and the sources: the document sheet's one rule sets the
 * reduced-motion multiplier to 0 under the preference, that rule, each built
 * multiplier and each indicator's style query name one property, no other
 * sheet sets it, and no component sheet has a reduced-motion rule.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'src');
const DOCUMENT = 'core/styles/document/document.css.js';

/** The rule that sets the multiplier, as the production build writes it. */
const SETTER =
  /^@media \(prefers-reduced-motion:reduce\)\{:root\{(--[\w-]+):0\}\}$/u;
/** An indicator's style query of the multiplier. */
const QUERY = /@container style\((--[\w-]+):0\)/gu;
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

/** The multiplier's name in the built package, from the document sheet. */
function multiplierOf(sheets: ReadonlyMap<string, string>): string {
  const [, name = ''] = SETTER.exec(sheets.get(DOCUMENT)!) ?? [];

  return name;
}

/** The names that `pattern` captures in each sheet, by the sheet's path. */
function namesBy(
  sheets: ReadonlyMap<string, string>,
  pattern: RegExp,
): ReadonlyMap<string, ReadonlySet<string>> {
  const names = new Map<string, Set<string>>();

  for (const [file, css] of sheets) {
    for (const [, written] of css.matchAll(pattern)) {
      names.set(file, (names.get(file) ?? new Set()).add(written!));
    }
  }

  return names;
}

/** The sheets of `names` that name anything but `name`. */
const namingOther = (
  names: ReadonlyMap<string, ReadonlySet<string>>,
  name: string,
): string[] =>
  [...names]
    .filter(([, written]) => [...written].some((item) => item !== name))
    .map(([file]) => file);

describe('repo:RD-153 the built package', () => {
  it('should set the multiplier in one rule, the document sheet’s: 0 on the root under reduced motion', async () => {
    const sheets = await builtSheets();
    const name = multiplierOf(sheets);
    const declarations = [...sheets].flatMap(([file, css]) =>
      declarationsOf(css, name).map((declaration) => `${file} ${declaration}`),
    );

    expect(name).toMatch(/^--/u);
    expect(declarations).toEqual([
      `${DOCUMENT} @media (prefers-reduced-motion:reduce) :root 0`,
    ]);
  });

  it('should name, in each multiplier of each sheet, the property that the document sheet’s rule sets', async () => {
    const sheets = await builtSheets();
    const names = namesBy(sheets, MULTIPLIER);

    // Motion is in the button's, the checkbox's and the text field's sheets,
    // so a build that writes no multiplier fails here too.
    expect(names.size).toBeGreaterThan(10);
    expect(namingOther(names, multiplierOf(sheets))).toEqual([]);
  });

  it('should name, in each indicator’s style query, the property that the document sheet’s rule sets', async () => {
    const sheets = await builtSheets();
    const names = namesBy(sheets, QUERY);

    expect([...names.keys()].toSorted()).toEqual([
      'loading-indicator/styles/default/main.css.js',
      'progress-indicator/styles/circular/main.css.js',
      'progress-indicator/styles/linear/main.css.js',
    ]);
    expect(namingOther(names, multiplierOf(sheets))).toEqual([]);
  });
});

describe('repo:RD-153 the sources', () => {
  it('should keep a reduced-motion rule only in the document sheet', async () => {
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

    expect(files).toEqual(['core/styles/document/document.styles.css']);
  });

  it('should name the multiplier in no source sheet but the document sheet, the carousel’s and the indicators’ sheets', async () => {
    const files: string[] = [];

    for await (const file of glob(['**/*.css', '**/*.css.ts'], { cwd: SRC })) {
      if ((await readFile(resolve(SRC, file), 'utf8')).includes('--_motion')) {
        files.push(file);
      }
    }

    expect(files.toSorted()).toEqual([
      'carousel/styles/default/main.styles.css',
      'core/styles/document/document.styles.css',
      'loading-indicator/styles/default/main.styles.css',
      'progress-indicator/styles/circular/main.styles.css',
      'progress-indicator/styles/linear/main.styles.css',
    ]);
  });
});
