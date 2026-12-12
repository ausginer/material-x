/**
 * `repo:RD-165` property 5, over the built package: the names that the
 * switch's runtime module registers are those that its built sheet uses,
 * after the build renames them. `tests/list/press.node.test.ts` reads that no
 * name is registered by two runtime modules.
 */
import { readFile } from 'node:fs/promises';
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

describe('repo:RD-165 property 5: the registered names', () => {
  it('should register in src/switch/press.runtime.ts the names that the built sheet uses', async () => {
    const source = namesIn(
      await read('src/switch/press.runtime.ts'),
      /'(--_[\w-]+)'/gu,
    );
    const built = namesIn(
      await read('switch/press.runtime.js'),
      /"(--[\w-]+)"/gu,
    );
    const renames = JSON.parse(await readFile(RENAMES, 'utf8')) as Record<
      string,
      string
    >;
    const sheet = await read('switch/styles/default/main.css.js');

    expect(source).toEqual(['--_rest-inline-size', '--_rest-block-size']);
    expect(built).toEqual(source.map((name) => renames[name]));
    expect(
      built.filter((name) => !new RegExp(`${name}\\b`, 'u').test(sheet)),
    ).toEqual([]);
  });
});
