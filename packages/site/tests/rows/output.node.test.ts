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

  it('should have no island and no script but the inline scheme script and one site entry', async () => {
    const entries = new Set<string>();

    const pages = await Promise.all((await listPages()).map(readBuiltFile));

    for (const html of pages) {
      const scripts = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gu),
      ];

      expect(html).not.toContain('astro-island');
      expect(scripts.map(([, attributes]) => attributes)).toEqual([
        '',
        expect.stringMatching(
          /^ type="module" src="\/material-x\/_astro\/[^"]+\.js"$/u,
        ),
      ]);
      expect(scripts[0]?.[2]).toContain(applyStoredScheme.name);
      expect(scripts[0]?.[2]).toContain(JSON.stringify(SCHEME_KEY));
      entries.add(scripts[1]![1]!);
    }

    // Every page has the same entry, the site's own.
    expect(entries.size).toBe(1);
  });
});
