// Runs the tabs' rows, unmutated and with each mutation of the repairs of #1327 and #1328. From the repository root:
//   node .plan/tabs-shown-tab-1/probes/run.mjs <output file> <engine> <rows|related|mutations> [text]
// With a text, only the mutations whose name has it run. Each mutation is one edit of the working tree's source, or the tabs' source of a commit, and is reverted after its run.
// It waits before each run until the machine has memory for a browser.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out, engine, what, only = ''] = process.argv;
const BASE = '2992e0828';
const T = 'packages/material-x/src/tabs/';
const TAB = T + 'TabCore.ts';
const BAR = T + 'TabsCore.ts';
const SCROLL = T + 'hooks/useBarScroll.ts';
const SOURCES = [TAB, BAR, SCROLL];
const MUTATIONS = [
  ['the source of ' + BASE, BASE],
  [
    "the tab doesn't announce itself before its selection",
    TAB,
    'if (selected && hasConnected) {',
    'if (selected && !hasConnected) {',
  ],
  [
    'the tab announces itself before its first connection too',
    TAB,
    'if (selected && hasConnected) {',
    'if (selected) {',
  ],
  [
    "the tab's motion goes on when its container releases it",
    TAB,
    '    endMotion,\n  );',
    '  );',
  ],
  [
    "the tab's motion goes on when its slot attribute moves it",
    TAB,
    '      endMotion();\n',
    '',
  ],
  [
    'the bar reads the property of a tab that joins, and not its state',
    BAR,
    "item.matches(':state(selected)')",
    'item.selected',
  ],
  [
    'the bar scrolls by scrollBy',
    SCROLL,
    'bar.scrollTo({ left: bar.scrollLeft + shift, behavior })',
    'bar.scrollBy({ left: shift, behavior })',
  ],
];
const TABS = ['tabs', 'link-tabs', 'tabs-reduced-motion'].map(
  (name) => `tests/tabs/${name}.browser.test.ts`,
);
const RELATED = [
  'tests/tabs/tabs.spec.browser.test.ts',
  'tests/tabs/link-tabs.spec.browser.test.ts',
  'tests/parent-child',
  'tests/forwarded-children.browser.test.ts',
  'tests/forwarded-slots.browser.test.ts',
  'tests/roving-children.browser.test.ts',
  'tests/first-paint.browser.test.ts',
  'tests/default-keywords.browser.test.ts',
  'tests/traits-baseline.browser.test.ts',
  'tests/slotted-content.browser.test.ts',
  'tests/axe.browser.test.ts',
  'tests/core',
];

const waitForMemory = () => {
  for (;;) {
    const status = execFileSync(
      '.scripts/coordinator.sh',
      ['status', 'memory'],
      { encoding: 'utf8' },
    );

    if (JSON.parse(status).memory.anon < 11000) {
      return;
    }

    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10_000);
  }
};

const run = (files) => {
  waitForMemory();
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...files],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
  const rows = text
    .split('\n')
    .filter((line) => /^\s*FAIL |^\w*Error: /.test(line))
    .map((line) => line.trim());

  return [
    /^\s*Tests .*/m.exec(text)?.[0].trim() ?? 'NO RESULT ' + text.slice(-2000),
    ...rows,
  ].join('\n');
};

const report = (name, result) => {
  appendFileSync(out, `== ${engine}, ${name}\n${result}\n\n`);
};

if (what === 'rows') {
  report("the tabs' three behavior files", run(TABS));
} else if (what === 'related') {
  report('the related files', run(RELATED));
} else {
  for (const [name, path, from, to] of MUTATIONS.filter(([mutation]) =>
    mutation.includes(only),
  )) {
    const saved = SOURCES.map((source) => readFileSync(source, 'utf8'));

    try {
      if (from) {
        const source = readFileSync(path, 'utf8');

        if (source.split(from).length !== 2) {
          report(name, 'NOT ONE PLACE');
          continue;
        }

        writeFileSync(
          path,
          source.replace(from, () => to),
        );
      } else {
        for (const source of SOURCES) {
          writeFileSync(
            source,
            execFileSync('git', ['show', `${path}:${source}`]),
          );
        }
      }

      report(name, run(TABS));
    } finally {
      SOURCES.forEach((source, index) => {
        writeFileSync(source, saved[index]);
      });
    }
  }
}
