/**
 * `repo:RD-156` properties 2, 6 and 9, over the built package: the names that
 * the press's runtime module registers are those that the sheets use, after
 * the build renames them, and the public surface has no press timing.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');
/** The build's names for the private properties, by their source names. */
const RENAMES = resolve(
  ROOT,
  '../../node_modules/.cache/css/css-private-props.json',
);

const read = (path: string): Promise<string> =>
  readFile(resolve(ROOT, path), 'utf8');

/** The names, in their order, that the text quotes and that `pattern` matches. */
function namesIn(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(([, name]) => name!);
}

describe('repo:RD-156 properties 2 and 6: the registered names', () => {
  it('should register under each name the name that the built sheets use for it', async () => {
    const source = namesIn(
      await read('src/button/press.runtime.ts'),
      /'(--_[\w-]+)'/gu,
    );
    const built = namesIn(
      await read('button/press.runtime.js'),
      /"(--[\w-]+)"/gu,
    );
    const renames = JSON.parse(await readFile(RENAMES, 'utf8')) as Record<
      string,
      string
    >;
    const sheet = await read('button/styles/default/main.css.js');

    expect(source).toHaveLength(9);
    expect(built).toEqual(source.map((name) => renames[name]));
    expect(
      built.filter((name) => !new RegExp(`${name}\\b`, 'u').test(sheet)),
    ).toEqual([]);
  });
});

describe('repo:RD-156 property 9: the public surface', () => {
  it('should name no press timing in custom-elements.json or the published types', async () => {
    const files = ['custom-elements.json'];

    for await (const file of glob('**/*.d.ts', {
      cwd: ROOT,
      exclude: (name) => ['node_modules', 'src', 'tests'].includes(name),
    })) {
      files.push(file);
    }

    const naming: string[] = [];

    for (const file of files) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const text = await read(file);

      if (/--md-button-press-(?:duration|easing)/u.test(text)) {
        naming.push(file);
      }
    }

    expect(files.length).toBeGreaterThan(1);
    expect(naming).toEqual([]);
  });
});
