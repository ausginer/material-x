import { describe, expect, it } from 'vitest';
import {
  applyStoredScheme,
  SCHEME_KEY,
} from '../../src/theme/apply-stored-scheme.ts';
import { listPages, readBuiltFile } from '../support/site.ts';

describe('G2: no client runtime', () => {
  it('should build each stub page and 404.html', async () => {
    // A spec page's routes are SP1's (`repo:RD-162` property 1), and a
    // component page's CC1's (`repo:RD-172`).
    const pages = (await listPages()).filter(
      (page) =>
        !/^material-x\/(?:spec|components)\/.+\/index\.html$/u.test(page),
    );

    expect(pages).toEqual([
      '404.html',
      'api/index.html',
      'material-x/components/index.html',
      'material-x/get-started/index.html',
      'material-x/index.html',
      'material-x/spec/index.html',
      'roadmap/index.html',
    ]);
  });

  it('should have no island and no script but the inline scripts and the entries of the site', async () => {
    const entries = new Set<string>();
    const specEntries = new Set<string>();
    const paths = await listPages();
    const pages = await Promise.all(paths.map(readBuiltFile));
    const ENTRY = /^ type="module" src="\/_astro\/[^"]+\.js"$/u;

    pages.forEach((html, index) => {
      const scripts = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gu),
      ];
      const path = paths[index]!;
      // The spec's pages and `/material-x/spec/` also load the spec's own entry
      // (`repo:RD-162` property 8), and the components' pages theirs
      // (`repo:RD-172` property 15).
      const isSpec = path.startsWith('material-x/spec/');
      const isComponents = path.startsWith('material-x/components/');
      // Home and Get started load their own (`repo:RD-173`), and Home shows
      // the page's selection in its recolor bar with an inline script
      // (`repo:RD-170` property 9).
      const isHome = path === 'material-x/index.html';
      const isGetStarted = path === 'material-x/get-started/index.html';
      // The API reference's list loads the element of its cards
      // (`repo:RD-242`).
      const isAPI = path === 'api/index.html';
      // A component's page shows its sections with an inline script
      // (`repo:RD-190`).
      const isComponentPage = /^material-x\/components\/.+\//u.test(path);
      // Each page with a page tree moves its list to the current page with an
      // inline script (`repo:RD-288` property 2).
      const hasTree = isComponentPage || /^material-x\/spec\/.+\//u.test(path);
      const hasEntry =
        isSpec || isComponents || isHome || isGetStarted || isAPI;

      expect(html).not.toContain('astro-island');
      expect(scripts.map(([, attributes]) => attributes)).toEqual([
        '',
        ...(isHome || isComponentPage ? [''] : []),
        ...(hasTree ? [''] : []),
        expect.stringMatching(ENTRY),
        ...(hasEntry ? [expect.stringMatching(ENTRY)] : []),
      ]);
      expect(scripts[0]?.[2]).toContain(applyStoredScheme.name);
      expect(scripts[0]?.[2]).toContain(JSON.stringify(SCHEME_KEY));
      const modules = scripts.filter(([, attributes]) => attributes);
      entries.add(modules[0]![1]!);

      if (isSpec) {
        // The entry's content hash, which names the same module on each.
        specEntries.add(/\.([\w-]+)\.js"$/u.exec(modules[1]![1]!)![1]!);
      }
    });

    // Every page has the same site entry, and every spec page the same
    // spec entry.
    expect([entries.size, specEntries.size]).toEqual([1, 1]);
  });
});
