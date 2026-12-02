// For every page content JSON in a directory: counts the Material token
// names that the pages' HTML and alt text mention, and how many the
// committed store resolves, is missing or marks deprecated; and checks that
// each TOKEN_TABLE module's component id is a row of the store's manifest.
// Prints counts and token names, which are the store's own, and no page text.
// Run: node .plan/spec-copy-1/probes/tokens-in-pages.ts <dir>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import store from '../../../packages/tproc/src/store/index.ts';

const manifest = JSON.parse(
  readFileSync(
    new URL('../../../packages/tproc/tokens/manifest.json', import.meta.url),
    'utf8',
  ),
);
const tableIds = new Set(
  manifest.tables.map((t: { componentId: string }) => t.componentId),
);
const dir = process.argv[2]!;
const name = /\bmd\.(?:sys|comp|ref)\.[a-z0-9-]+(?:\.[a-z0-9-]+)*/g;
const mentions = new Map<string, number>();
let pagesWith = 0,
  modules = 0,
  modulesInStore = 0;
const modulesMissing = new Set<string>();
for (const f of readdirSync(dir)) {
  const page = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  let any = false;
  for (const s of page.sections)
    for (const b of s.contentBlocks)
      for (const c of b.contentChunks) {
        const text = `${c.htmlValue ?? ''} ${c.altText ?? ''}`.replace(
          /<[^>]+>/g,
          ' ',
        );
        for (const m of text.matchAll(name)) {
          any = true;
          mentions.set(m[0], (mentions.get(m[0]) ?? 0) + 1);
        }
        if (c.libraryModuleType === 'TOKEN_TABLE') {
          modules++;
          const id = String(c.resourceName).split('components/')[1];
          if (tableIds.has(id)) modulesInStore++;
          else modulesMissing.add(`${id} on ${page.slug}`);
        }
      }
  if (any) pagesWith++;
}
let resolved = 0,
  deprecated = 0;
const missing: string[] = [];
for (const n of mentions.keys()) {
  const token = store.getToken(n.replace(/\.$/, ''));
  if (!token) {
    missing.push(n);
    continue;
  }
  if (store.select(token)) resolved++;
  if (store.isTokenDeprecated(token)) deprecated++;
}
console.log(`pages mentioning a token name: ${pagesWith}`);
console.log(
  `distinct names: ${mentions.size}, mentions: ${[...mentions.values()].reduce((a, b) => a + b, 0)}`,
);
console.log(
  `resolved in the rendered context: ${resolved}, of which deprecated: ${deprecated}, not in the store: ${missing.length}`,
);
console.log(
  `not in the store (a prefix of a name, a set name, or a token the store lacks):\n  ${missing.sort().join('\n  ')}`,
);
console.log(
  `TOKEN_TABLE modules: ${modules}, whose component the manifest lists: ${modulesInStore}`,
);
for (const m of modulesMissing) console.log(`  not in the manifest: ${m}`);
