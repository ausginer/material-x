import { readdir } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import {
  applyStoredScheme,
  SCHEME_KEY,
} from '../../src/theme/apply-stored-scheme.ts';
import { DIST, readBuiltFile } from '../support/site.ts';

/** Every page that the build writes, by its path under the output. */
async function listPages(): Promise<string[]> {
  const entries = await readdir(DIST, { recursive: true });

  return entries
    .filter((entry) => entry.endsWith('.html') && !entry.startsWith('pagefind'))
    .sort();
}

describe('G2: no client runtime', () => {
  it('should build each stub page and 404.html', async () => {
    // A spec page's routes are SP1's (`repo:RD-162` property 1).
    const pages = (await listPages()).filter(
      (page) => !/^spec\/.+\/index\.html$/u.test(page),
    );

    expect(pages).toEqual([
      '404.html',
      'components/index.html',
      'get-started/index.html',
      'index.html',
      'roadmap/index.html',
      'spec/index.html',
    ]);
  });

  it('should have no island and no script but the inline scheme script, the site entry, and on a spec page the spec entry', async () => {
    const entries = new Set<string>();
    const specEntries = new Set<string>();
    const paths = await listPages();
    const pages = await Promise.all(paths.map(readBuiltFile));
    const ENTRY = /^ type="module" src="\/material-x\/_astro\/[^"]+\.js"$/u;

    pages.forEach((html, index) => {
      const scripts = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gu),
      ];
      // The spec's pages and `/spec/` also load the spec's own entry
      // (`repo:RD-162` property 8).
      const isSpec = paths[index]!.startsWith('spec/');

      expect(html).not.toContain('astro-island');
      expect(scripts.map(([, attributes]) => attributes)).toEqual([
        '',
        expect.stringMatching(ENTRY),
        ...(isSpec ? [expect.stringMatching(ENTRY)] : []),
      ]);
      expect(scripts[0]?.[2]).toContain(applyStoredScheme.name);
      expect(scripts[0]?.[2]).toContain(JSON.stringify(SCHEME_KEY));
      entries.add(scripts[1]![1]!);

      if (isSpec) {
        // The entry's content hash, which names the same module on each.
        specEntries.add(/\.([\w-]+)\.js"$/u.exec(scripts[2]![1]!)![1]!);
      }
    });

    // Every page has the same site entry, and every spec page the same
    // spec entry.
    expect([entries.size, specEntries.size]).toEqual([1, 1]);
  });
});
