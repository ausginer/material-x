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

type RestoredSelector = Readonly<{
  pseudoElement: string;
  tags: readonly string[];
}>;

/** Each `:where()` selector of the restore file: its pseudo-element and its sorted tags. */
async function restoredSelectors(): Promise<readonly RestoredSelector[]> {
  const css = (
    await readFile(resolve(ROOT, 'preflight-restore.css'), 'utf8')
  ).replaceAll(/\/\*.*?\*\//gsu, '');

  return Array.from(
    css.matchAll(/:where\(([^)]*)\)(::[\w-]+)?/gu),
    ([, list, pseudoElement]) => ({
      pseudoElement: pseudoElement ?? '',
      tags: list!
        .split(',')
        .map((tag) => tag.trim())
        .toSorted(),
    }),
  );
}

describe('preflight-restore.css', () => {
  it('should select exactly the element, its ::before and its ::after, each over the tags that the runtime entries define', async () => {
    const tags = await definedTags();

    expect(await restoredSelectors()).toStrictEqual([
      { pseudoElement: '', tags },
      { pseudoElement: '::before', tags },
      { pseudoElement: '::after', tags },
    ]);
  });
});
