/**
 * `repo:RD-164` properties 5, 8 and 10, over the built package: the names that
 * the list's, the shared press's, the FAB's (#1177) and the chips'
 * (`repo:RD-287`) runtime modules register are those that the sheets use, after
 * the build renames them; no name is registered by two modules; and the public
 * surface has no press timing.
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
/** The directories of the package root that hold no published file. */
const UNPUBLISHED = ['node_modules', 'src', 'tests'];

const read = (path: string): Promise<string> =>
  readFile(resolve(ROOT, path), 'utf8');

/** The names, in their order, that the text quotes and that `pattern` matches. */
function namesIn(text: string, pattern: RegExp): string[] {
  return [...text.matchAll(pattern)].map(([, name]) => name!);
}

/** Whether `sheet` reads or declares `name`. */
function uses(sheet: string, name: string): boolean {
  return new RegExp(`${name}\\b`, 'u').test(sheet);
}

describe('repo:RD-164 properties 5 and 8: the registered names', () => {
  it.each([
    [
      'src/list/press.runtime.ts',
      'list/press.runtime.js',
      ['list/styles/item/interactive-box.css.js'],
    ],
    [
      'src/core/animations/press/press.runtime.ts',
      'core/animations/press/press.runtime.js',
      [
        'list/styles/item/interactive-box.css.js',
        'button/styles/default/main.css.js',
      ],
    ],
    [
      'src/fab/unfold.runtime.ts',
      'fab/unfold.runtime.js',
      ['fab/styles/extended/main.css.js'],
    ],
    [
      'src/chip/press.runtime.ts',
      'chip/press.runtime.js',
      ['chip/styles/filter/main.css.js', 'chip/styles/input/main.css.js'],
    ],
  ])(
    'should register in %s the names that the built sheets use',
    async (sourcePath, builtPath, sheetPaths) => {
      const source = namesIn(await read(sourcePath), /'(--_[\w-]+)'/gu);
      const built = namesIn(await read(builtPath), /"(--[\w-]+)"/gu);
      const renames = JSON.parse(await readFile(RENAMES, 'utf8')) as Record<
        string,
        string
      >;
      const sheets = await Promise.all(sheetPaths.map(read));

      expect(source.length).toBeGreaterThan(0);
      expect(built).toEqual(source.map((name) => renames[name]));
      expect(
        built.filter((name) => !sheets.every((sheet) => uses(sheet, name))),
      ).toEqual([]);
    },
  );

  it('should register each name in one runtime module of the built package', async () => {
    const registrars = new Map<string, string[]>();

    for await (const file of glob('**/*.runtime.js', {
      cwd: ROOT,
      exclude: (name) => UNPUBLISHED.includes(name),
    })) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      for (const name of namesIn(await read(file), /"(--[\w-]+)"/gu)) {
        registrars.set(name, [...(registrars.get(name) ?? []), file]);
      }
    }

    expect(registrars.size).toBeGreaterThan(3);
    expect([...registrars].filter(([, files]) => files.length > 1)).toEqual([]);
  });
});

describe('repo:RD-164 property 10: the public surface', () => {
  it('should name no list item press timing in custom-elements.json or the published types', async () => {
    const files = ['custom-elements.json'];

    for await (const file of glob('**/*.d.ts', {
      cwd: ROOT,
      exclude: (name) => UNPUBLISHED.includes(name),
    })) {
      files.push(file);
    }

    const naming: string[] = [];

    for (const file of files) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const text = await read(file);

      if (/--md-list-item-press-(?:duration|easing)/u.test(text)) {
        naming.push(file);
      }
    }

    expect(files.length).toBeGreaterThan(1);
    expect(naming).toEqual([]);
  });
});
