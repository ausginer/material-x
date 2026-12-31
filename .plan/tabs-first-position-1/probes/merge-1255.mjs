// The runs of the merge with #1255, on the joined code. From the repository root:
//   node .plan/tabs-first-position-1/probes/merge-1255.mjs <output file>
// It runs one browser at a time, and starts one only while the machine has memory for it.
// The mutations of #1233, #1234 and #1274 are those of mutate.mjs. Those of #1218 are
// .plan/release-update-1/probes/mutate.mjs's, with "drawn" in place of "shown".
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out] = process.argv;
const S = 'packages/material-x/src/';
const TABS = S + 'tabs/TabsCore.ts';
const MUTATE = '.plan/tabs-first-position-1/probes/mutate.mjs';
const HAS = 'slot.assignedElements({ flatten: true }).includes(drawn)';
const MOTION = 'tests/tabs/tabs-reduced-motion.browser.test.ts';
const BEHAVIOR = [
  'tests/tabs/tabs.browser.test.ts',
  'tests/tabs/link-tabs.browser.test.ts',
  MOTION,
];
const LINKS = [
  'tests/core/utils/useChildContext.browser.test.ts',
  'tests/parent-child.browser.test.ts',
  'tests/parent-child-sequences.browser.test.ts',
  MOTION,
];
const M = [
  [
    "the release runs the former parent's update",
    S + 'core/utils/useChildren.ts',
    'context.get(child)!.withdraw();\n  };',
    'context.get(child)!.withdraw();\n    update?.(children);\n  };',
  ],
  [
    "the select doesn't give active again",
    S + 'select/hooks/useSelection.ts',
    '        active: option === active.active,\n',
    '',
  ],
  [
    'the tabs ask their children, and not their slot',
    TABS,
    HAS,
    'items.get().includes(drawn)',
  ],
  ['the tabs start a motion from any drawn tab', TABS, HAS, 'slot'],
  [
    'the tabs leave a running motion when the drawn tab left',
    TABS,
    'if (item !== drawn) {',
    'if (item !== drawn && (!drawn || ' + HAS + ')) {',
  ],
];
const FIRST_READ = [
  "the indicator's first read is gone",
  S + 'tabs/TabCore.ts',
  "        indicator.getBoundingClientRect();\n        indicator.style.transition = 'none';",
  "        indicator.style.transition = 'none';",
];
const LATE = [
  'each nextFrame() 500ms late',
  'packages/material-x/tests/browser.ts',
  'export async function nextFrame(): Promise<void> {\n',
  'export async function nextFrame(): Promise<void> {\n  const busy = performance.now();\n  while (performance.now() - busy < 500);\n',
];

const say = (text) => appendFileSync(out, text + '\n');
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
    execFileSync('sleep', ['15']);
  }
};
const run = (engine, files) => {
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
  const lines = text.split('\n').map((line) => line.trim());
  const totals = lines.filter((line) =>
    /^(Test Files|Tests|Errors) /.test(line),
  );

  return [
    ...(totals.length > 0 ? totals : ['NO RESULT ' + text.slice(-600)]),
    ...lines.filter((line) => /^FAIL |^\w*Error: /.test(line)),
  ].join('\n');
};
const mutated = (engine, [name, path, from, to], files) => {
  const source = readFileSync(path, 'utf8');
  let result = 'NOT ONE PLACE';

  if (source.split(from).length === 2) {
    try {
      writeFileSync(
        path,
        source.replace(from, () => to),
      );
      result = run(engine, files);
    } finally {
      writeFileSync(path, source);
    }
  }

  say('== ' + engine + ', ' + name + '\n' + result + '\n');
};

say('# The files, unmutated\n');
for (const engine of ['chromium', 'firefox', 'webkit']) {
  say(
    '== ' +
      engine +
      ', the three behavior files\n' +
      run(engine, BEHAVIOR) +
      '\n',
  );
}
say('== chromium, tests/tabs/\n' + run('chromium', ['tests/tabs/']) + '\n');
say('== chromium, the files of #1218\n' + run('chromium', LINKS) + '\n');

say('# The mutations of #1218\n');
for (const mutation of M) {
  mutated('chromium', mutation, LINKS);
}
mutated('webkit', FIRST_READ, [MOTION]);

say('# The late frames of #1274\n');
mutated('webkit', LATE, [MOTION]);

say('# The mutations of #1233, #1234 and #1274\n');
// The names are the first strings of the entries of mutate.mjs's list.
const names = [
  ...readFileSync(MUTATE, 'utf8')
    .split('const FILES')[0]
    .matchAll(/^ {2}\[\s*(?:'([^']+)'|"([^"]+)")/gm),
].map(([, single, double]) => single ?? double);
for (const [engine, list] of [
  ['chromium', names],
  ['webkit', names.slice(0, 1)],
]) {
  for (const name of list) {
    waitForMemory();
    execFileSync('node', [MUTATE, out, engine, name]);
  }
}
say('ALL DONE');
