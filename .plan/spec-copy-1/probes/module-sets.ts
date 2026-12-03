// For every token module (TOKEN_TABLE and the system kinds) in the page
// content JSONs of a directory: whether its configuration lists the sets it
// shows, and whether each listed display name matches exactly one set of
// tproc's store, after the dash and space normalisation of the earlier
// probe (tokens-notice-1). Prints counts and the unmatched names.
// Run: node .plan/spec-copy-1/probes/module-sets.ts <dir> <routes.txt>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import store from '../../../packages/tproc/src/store/index.ts';

const [dir, routesFile] = process.argv.slice(2) as [string, string];
const slugOf = new Map(
  readFileSync(routesFile, 'utf8')
    .trim()
    .split('\n')
    .map((l) => l.split(' ').reverse() as [string, string]),
);
const norm = (s: string) => s.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
const byName = Map.groupBy(
  [...store.sets].filter((s) => s.displayName),
  (s) => norm(s.displayName!),
);
let listed = 0,
  unlisted = 0,
  names = 0,
  matched = 0;
const unmatched: string[] = [],
  noList: string[] = [];
for (const f of readdirSync(dir)) {
  const page = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const s of page.sections)
    for (const b of s.contentBlocks)
      for (const c of b.contentChunks) {
        if (!c.libraryModuleType || c.libraryModuleType === 'STATUS_TABLE')
          continue;
        const sets: string[] | undefined =
          c.moduleConfigurationOverrides?.tokenSets;
        if (!sets?.length) {
          unlisted++;
          noList.push(
            `${slugOf.get(f)} [${s.name}] ${c.libraryModuleType} ${String(c.resourceName).split('/').pop()}`,
          );
          continue;
        }
        listed++;
        for (const n of sets) {
          names++;
          if (byName.get(norm(n))?.length === 1) matched++;
          else
            unmatched.push(
              `${slugOf.get(f)}: ${n} (${byName.get(norm(n))?.length ?? 0})`,
            );
        }
      }
}
console.log(
  `modules with a set list: ${listed}, listing ${names} names, of which ${matched} match exactly one store set`,
);
console.log(
  `unmatched (store matches in brackets):\n  ${unmatched.join('\n  ')}`,
);
console.log(
  `modules with no set list, which show every set of their table: ${unlisted}\n  ${noList.join('\n  ')}`,
);
