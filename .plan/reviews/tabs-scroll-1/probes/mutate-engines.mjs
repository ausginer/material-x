// .plan/tabs-scroll-1/probes/mutate.mjs in the engines that MX_TEST_ENGINES lists, with the experiment
// `fix`: MX_TEST_ENGINES=firefox node mutate-engines.mjs element|site|fix, from the repository's root.
// The source is restored after each one, and the last mutant's build stays.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const TABS = 'packages/material-x/src/tabs/';
const HOOK = TABS + 'hooks/useBarScroll.ts';
const CORE = TABS + 'TabsCore.ts';
const BAR = TABS + 'styles/bar/main.styles.css';
const HAS_SLOTTED = 'packages/material-x/src/core/polyfills/has-slotted.ts';

const MUTATIONS = {
  element: [
    [
      'no start at a read of the items',
      CORE,
      '        start();\n        updateTabStop',
      '        updateTabStop',
    ],
    [
      'no start at a new selection',
      CORE,
      '      revealSelected();\n      start();',
      '      revealSelected();',
    ],
    [
      'no start at a change of the layout',
      CORE,
      "=== 'scrollable' });\n      start();",
      "=== 'scrollable' });",
    ],
    [
      'an item wider than the bar shows its left in both directions',
      HOOK,
      "=== 'rtl' ? right : left",
      "=== 'rtl' ? left : left",
    ],
    ['a hidden item counts', HOOK, '!box?.width', '!box'],
    [
      "the page's scroll-behavior applies",
      HOOK,
      "reveal('instant')",
      'reveal()',
    ],
    [
      'a bar without a width counts',
      HOOK,
      'entry!.contentRect.width === 0 || ',
      '',
    ],
    [
      'scrollIntoView',
      HOOK,
      'bar.scrollBy({ left: shift, behavior });',
      "[...bar.querySelector('slot')!.assignedElements()].find((item) => item.matches('[selected]'))!.shadowRoot!.querySelector('.host')!.scrollIntoView({ inline: 'nearest', behavior });",
    ],
  ],
  site: [
    [
      "no restore of the visitor's position",
      HOOK,
      'let kept = scrolled;',
      'let kept = scrolled * 0;',
    ],
    [
      "the selected tab wins over the visitor's position",
      HOOK,
      'if (bar.scrollLeft === 0)',
      'if (bar.isConnected)',
    ],
    ["an upgraded tab doesn't keep its width", BAR, '--_flex: none;', ''],
    [
      'the slots with content are marked at their slotchange alone, as before #1138',
      HAS_SLOTTED,
      '  useConnected(host, () => {\n    for (const slot of slots) {\n      mark(slot);\n    }\n  });\n',
      '',
    ],
  ],
};

MUTATIONS.fix = [
  [
    'EXPERIMENT: shown is the selected item at each read',
    CORE,
    'if (!shown || !current.includes(shown))',
    'if (!shown?.selected || !current.includes(shown))',
  ],
];
const RUNS = {
  element: [
    'packages/material-x',
    ['tests/tabs/tabs.browser.test.ts', '-t', 'scrollable mx'],
  ],
  site: [
    'packages/site',
    [
      '--no-file-parallelism',
      'tests/rows/snapshot-fixture.node.test.ts',
      'tests/rows/components.node.test.ts',
      '-t',
      '#1173|#1174',
    ],
  ],
};

RUNS.fix = [
  'packages/material-x',
  ['tests/tabs/tabs.browser.test.ts', 'tests/tabs/link-tabs.browser.test.ts'],
];
const kind = process.argv[2];
const only = process.argv[3];
const [cwd, args] = RUNS[kind];
for (const [name, path, from, to] of MUTATIONS[kind]) {
  if (only && !name.includes(only)) continue;
  const source = readFileSync(path, 'utf8');
  if (source.split(from).length !== 2)
    throw new Error('not one place: ' + name);
  writeFileSync(
    path,
    source.replace(from, () => to),
  );
  try {
    const run = spawnSync(
      'aube',
      ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...args],
      { cwd, encoding: 'utf8', maxBuffer: 1e9 },
    );
    // The reporter writes the failures to stderr.
    const stdout = run.stdout + run.stderr;
    const failed = new Set(
      stdout
        .split('\n')
        .filter((line) => /^\s*FAIL /u.test(line))
        .map((line) => line.trim()),
    );
    console.log(
      '== ' +
        name +
        ': ' +
        failed.size +
        ' fail;' +
        (/ Tests .*/u.exec(stdout)?.[0] ?? ' no result'),
    );
    for (const row of failed) console.log('  ' + row);
  } finally {
    writeFileSync(path, source);
  }
}
console.log(
  execFileSync('git', ['status', '--short', 'packages'], { encoding: 'utf8' }),
);
