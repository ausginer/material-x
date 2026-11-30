import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };

const ROOT = resolve(import.meta.dirname, '..');

/** The tags that the runtime entries define, sorted. */
async function definedTags(): Promise<readonly string[]> {
  const sources = await Promise.all(
    files.runtime.map(
      async (entry) =>
        await readFile(resolve(ROOT, 'src', `${entry}.ts`), 'utf8'),
    ),
  );

  return sources
    .flatMap((source) =>
      Array.from(
        source.matchAll(/customElements\.define\(\s*'([^']+)'/gu),
        ([, tag]) => tag!,
      ),
    )
    .toSorted();
}

/** The tag list of each `:where()` in the restore file, sorted. */
async function restoredTagLists(): Promise<ReadonlyArray<readonly string[]>> {
  const css = (
    await readFile(resolve(ROOT, 'preflight-restore.css'), 'utf8')
  ).replaceAll(/\/\*.*?\*\//gsu, '');

  return Array.from(css.matchAll(/:where\(([^)]*)\)/gu), ([, list]) =>
    list!
      .split(',')
      .map((tag) => tag.trim())
      .toSorted(),
  );
}

describe('preflight-restore.css', () => {
  it('should name exactly the tags that the runtime entries define, for the element, ::before and ::after', async () => {
    const tags = await definedTags();

    expect(await restoredTagLists()).toStrictEqual([tags, tags, tags]);
  });
});
