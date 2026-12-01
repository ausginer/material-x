// Which store sets describe the select's menu, and what each gives for the
// four parts that the select's menu package gives by hand. Run from
// packages/tproc:
//     node ../../.plan/by-hand-rows-2/probes/menu-sets.ts
import { readFileSync } from 'node:fs';
import store from '@ydinjs/tproc/store/index.js';

const SETS = [
  'md.comp.filled-select',
  'md.comp.outlined-select',
  'md.comp.menu',
  'md.comp.menus',
  'md.comp.menus.standard',
];

// The parts, as each set's own token names spell them.
const PARTS =
  /(between-space|leading-space|trailing-space|top-space|bottom-space|padding|gap|disabled\.label-text\.opacity|list-item\.container\.height|menu-item\.height)$/;

const { source } = JSON.parse(readFileSync('tokens/manifest.json', 'utf8'));
console.log(
  `# store release ${source.release}, database ${source.databases[0].versionName}`,
);

for (const name of SETS) {
  const set = store.getSet(name);
  if (!set) {
    console.log(`\n## ${name}: absent`);
    continue;
  }
  console.log(`\n## ${name} | ${set.displayName} | ${set.description ?? ''}`);
  for (const token of set.tokens) {
    if (!PARTS.test(token.tokenName) || /horizontal/.test(token.tokenName)) {
      continue;
    }
    const selection = store.select(token);
    const resolved =
      selection?.entry?.resolvedValue ?? selection?.value ?? 'no selection';
    console.log(
      [
        token.tokenName,
        JSON.stringify(resolved),
        store.isTokenDeprecated(token)
          ? `DEPRECATED: ${token.deprecationMessage?.message ?? '(set)'}`
          : 'current',
      ].join('\t'),
    );
  }
}
