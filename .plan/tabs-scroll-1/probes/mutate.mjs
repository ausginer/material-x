// The mutations of the report: node mutate.mjs element|site, from the repository's root. Each one
// edits a source, runs the rows in Chromium, prints the rows that fail and restores the source.
// Words after the kind take only the mutations whose name has one of them.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const TABS = 'packages/material-x/src/tabs/';
const HOOK = TABS + 'hooks/useBarScroll.ts';
const CORE = TABS + 'TabsCore.ts';
const BAR = TABS + 'styles/bar/main.styles.css';
const HAS_SLOTTED = 'packages/material-x/src/core/polyfills/has-slotted.ts';

// The first position's item, and the read of the items that keeps `shown`.
const TARGET =
  'shown?.selected\n      ? shown\n      : items.get().find((item) => item.selected);';
const KEPT = 'if (!shown || !current.includes(shown))';

const MUTATIONS = {
  element: [
    [
      '508dbd585: only the former item counts',
      CORE,
      TARGET,
      'shown?.selected ? shown : undefined;',
    ],
    [
      'A: the selected item is looked for only at a read of the items',
      CORE,
      TARGET,
      'shown?.selected ? shown : undefined;',
      KEPT,
      'if (!shown?.selected || !current.includes(shown))',
    ],
    [
      'B: the first selected item, for each scroll',
      CORE,
      TARGET,
      'items.get().find((item) => item.selected);',
    ],
    [
      'D: an appended item counts as one that the page selects',
      CORE,
      '      append: look,\n',
      '',
    ],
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

const RUNS = {
  element: [
    'packages/material-x',
    [
      '--project',
      'browser',
      'tests/tabs/tabs.browser.test.ts',
      '-t',
      'scrollable mx',
    ],
  ],
  site: [
    'packages/site',
    [
      'tests/rows/snapshot-fixture.node.test.ts',
      'tests/rows/components.node.test.ts',
      '-t',
      '#1173|#1174',
    ],
  ],
};

const kind = process.argv[2];
const words = process.argv.slice(3);
const [cwd, args] = RUNS[kind];
for (const [name, path, ...edits] of MUTATIONS[kind]) {
  if (words.length > 0 && !words.some((word) => name.includes(word))) continue;
  const source = readFileSync(path, 'utf8');
  let mutated = source;
  for (let index = 0; index < edits.length; index += 2) {
    if (mutated.split(edits[index]).length !== 2)
      throw new Error('not one place: ' + name);
    mutated = mutated.replace(edits[index], () => edits[index + 1]);
  }
  writeFileSync(path, mutated);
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
        .map((line) => line.replace(/^.*?test\.ts(?::\d+)?/u, '')),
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
