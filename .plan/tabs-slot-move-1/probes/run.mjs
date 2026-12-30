// Runs the rows of #1281, unmutated and with each mutation of the repair. From the repository root:
//   node .plan/tabs-slot-move-1/probes/run.mjs <output file> <engine> <rows|related|mutations> [text]
// With a text, only the mutations whose name has it run. Each mutation is one edit of the working tree's source, or the source of a commit, and is reverted after its run.
// It waits before each run until the machine has memory for a browser.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out, engine, what, only = ''] = process.argv;
const BASE = 'eee5b7d84';
const T = 'packages/material-x/src/tabs/';
const TAB = T + 'TabCore.ts';
const BAR = T + 'TabsCore.ts';
const SOURCES = [TAB, BAR, T + 'tab.ts', T + 'link-tab.ts'];
const MUTATIONS = [
  ['the source of ' + BASE, BASE],
  ['the source of 47747f650', '47747f650'],
  [
    "the tab doesn't announce that its slot moved it",
    TAB,
    '      host.dispatchEvent(new Event(CHILD_CONNECTED));\n',
    '      // eslint-disable-next-line no-void\n      void CHILD_CONNECTED;\n',
  ],
  [
    "the tab's motion goes on when its slot moves it",
    TAB,
    'animation.cancel();',
    'void animation;',
  ],
  [
    'a slot attribute that leaves the tab in its slot ends the motion',
    TAB,
    'if (!old && !value) {',
    'if (old === value) {',
  ],
  [
    'the tab does nothing when it goes to the slot without a name',
    TAB,
    'if (!old && !value) {',
    'if (!value) {',
  ],
  [
    'the bar reacts to a tab that its slot no longer has',
    BAR,
    'if (!assigned.includes(item)) {',
    'if (assigned.length < 0) {',
  ],
  [
    "the bar doesn't find the tabs that a forwarded slot passes on",
    BAR,
    'slot.assignedElements({ flatten: true })',
    'slot.assignedElements()',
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
