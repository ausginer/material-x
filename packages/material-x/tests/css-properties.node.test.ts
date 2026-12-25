/**
 * Each CSS property that the package offers a page is read by a rule of its
 * built sheets, so that setting it does something (#1111). The build writes the
 * sheets without comments and keeps the names of these properties.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');
/** The directories of the package root that hold no published file. */
const UNPUBLISHED = ['node_modules', 'src', 'tests'];

/** A property that a sheet reads, with or without a fallback. */
const READ = /var\(\s*(--[\w-]+)/gu;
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
    [
      'has in its type of CSS properties',
      async () => await namesIn('**/*.d.ts', TYPED),
    ],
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
