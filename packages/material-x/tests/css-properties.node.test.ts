/**
 * Each CSS property that the package offers a page is read by a rule of its
 * built sheets, so that setting it does something (#1111), and is both in the
 * elements' documentation and in their types (#1113). The build writes the
 * sheets without comments and keeps the names of these properties. It gives
 * the private ones, `--_*`, shorter names, in the sheets and in the scripts.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
/** The directories of the package root that hold no published file. */
const UNPUBLISHED = ['node_modules', 'src', 'tests'];

/** A property that a sheet reads, with or without a fallback. */
const READ = /var\(\s*(--[\w-]+)/gu;
/** A private property that is read under the name that it has in the sources. */
const READ_PRIVATE = /var\(\s*(--_[\w-]+)/gu;
/** A property of an element's type of CSS properties. */
const TYPED = /"(--[\w-]+)"\?:/gu;

type Manifest = Readonly<{
  modules: ReadonlyArray<
    Readonly<{
      declarations?: ReadonlyArray<
        Readonly<{ cssProperties?: ReadonlyArray<Readonly<{ name: string }>> }>
      >;
    }>
  >;
}>;

/** The names that `name` captures in the built files that `pattern` matches. */
async function namesIn(
  pattern: string,
  name: RegExp,
): Promise<ReadonlySet<string>> {
  const names = new Set<string>();

  for await (const file of glob(pattern, {
    cwd: ROOT,
    exclude: (entry) => UNPUBLISHED.includes(entry),
  })) {
    const text = await readFile(resolve(ROOT, file), 'utf8');

    for (const [, found] of text.matchAll(name)) {
      names.add(found!);
    }
  }

  return names;
}

/** The names that the elements' types of CSS properties have. */
async function typedNames(): Promise<ReadonlySet<string>> {
  return await namesIn('**/*.d.ts', TYPED);
}

/** The names that the elements' documentation has. */
async function documentedNames(): Promise<ReadonlySet<string>> {
  const { modules } = JSON.parse(
    await readFile(resolve(ROOT, 'custom-elements.json'), 'utf8'),
  ) as Manifest;

  return new Set(
    modules
      .flatMap(({ declarations = [] }) => declarations)
      .flatMap(({ cssProperties = [] }) => cssProperties)
      .map(({ name }) => name),
  );
}

describe('the CSS properties of the elements (#1111)', () => {
  it.each([
    ['documents', documentedNames],
    ['has in its type of CSS properties', typedNames],
  ] as const)(
    'should be read by a rule of the built sheets, each one that an element %s',
    async (_, offeredNames) => {
      const offered = await offeredNames();
      const read = await namesIn('**/*.css.js', READ);

      expect(offered.size).toBeGreaterThan(0);
      expect([...offered].filter((name) => !read.has(name))).toEqual([]);
    },
  );
});

describe('the private CSS properties', () => {
  // In a script, the build renames a string that is a property's name, and not
  // a `var()` inside a longer one, which then reads a property that no sheet
  // sets.
  it('should not be read under a name of the sources in a built script or sheet', async () => {
    await expect(namesIn('**/*.js', READ_PRIVATE)).resolves.toEqual(new Set());
  });
});

describe('the documentation and the types of the CSS properties (#1113)', () => {
  it.each([
    ['documents', 'in a type', documentedNames, typedNames],
    ['has in its type', 'documented', typedNames, documentedNames],
  ] as const)(
    'should have each CSS property that an element %s also %s',
    async (_, __, namesOfOne, namesOfOther) => {
      const names = await namesOfOne();
      const others = await namesOfOther();

      expect(names.size).toBeGreaterThan(0);
      expect([...names].filter((name) => !others.has(name))).toEqual([]);
    },
  );
});
