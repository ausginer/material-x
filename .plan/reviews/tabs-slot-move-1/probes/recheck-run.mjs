// The recheck's runs of #1281, after run.mjs of the feature proof. From the repository root:
//   node .plan/reviews/tabs-slot-move-1/probes/recheck-run.mjs <output file> <kind>:<engine>...
// A kind is rows, related, mut, or probe-N, which runs probe-N.browser.test.ts.txt. probe-N-base and probe-N-proof
// run it with the tabs' source of the base and of the feature proof's head, and probe-N-mutant with the second mutation. Each edit of the working tree is reverted after its run.
// It waits before each run until the machine has memory for a browser.
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import {
  appendFileSync,
  copyFileSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
const W = process.cwd(),
  HERE = import.meta.dirname,
  REP = tmpdir() + '/tabs-slot-move-recheck.json';
const [, , out, ...jobs] = process.argv;
const P = W + '/packages/material-x',
  T = P + '/src/tabs/',
  PROBE = P + '/tests/tabs/zz-review-probe.browser.test.ts';
const SRC = ['TabCore.ts', 'TabsCore.ts', 'tab.ts', 'link-tab.ts'].map(
    (n) => T + n,
  ),
  HEAD = '666d82700',
  PROOF = '47747f650',
  BASE = 'eee5b7d84';
const TABS = ['tabs', 'link-tabs', 'tabs-reduced-motion'].map(
  (n) => 'tests/tabs/' + n + '.browser.test.ts',
);
const REL = [
  'tests/tabs/tabs.spec.browser.test.ts',
  'tests/tabs/link-tabs.spec.browser.test.ts',
  'tests/parent-child.browser.test.ts',
  'tests/parent-child-sequences.browser.test.ts',
  'tests/forwarded-children.browser.test.ts',
  'tests/forwarded-slots.browser.test.ts',
  'tests/roving-children.browser.test.ts',
  'tests/traits-baseline.browser.test.ts',
  'tests/first-paint.browser.test.ts',
  'tests/core/utils',
];
const MUT = [
  [
    'a slot attribute that leaves the tab in its slot ends the motion',
    'TabCore.ts',
    'if (!old && !value) {',
    'if (old === value) {',
  ],
  [
    'the tab does nothing when it goes to the slot without a name',
    'TabCore.ts',
    'if (!old && !value) {',
    'if (!value) {',
  ],
  [
    'the tab does nothing when it leaves the slot without a name',
    'TabCore.ts',
    'if (!old && !value) {',
    'if (!old) {',
  ],
  [
    "the tab doesn't announce that its slot moved it",
    'TabCore.ts',
    '      host.dispatchEvent(new Event(CHILD_CONNECTED));\n',
    '      void CHILD_CONNECTED;\n',
  ],
  [
    "the tab's motion goes on when its slot moves it",
    'TabCore.ts',
    'animation.cancel();',
    'void animation;',
  ],
  [
    'the bar reacts to a tab that its slot no longer has',
    'TabsCore.ts',
    'if (!assigned.includes(item)) {',
    'if (assigned.length < 0) {',
  ],
  [
    "the bar doesn't find the tabs that a forwarded slot passes on",
    'TabsCore.ts',
    'slot.assignedElements({ flatten: true })',
    'slot.assignedElements()',
  ],
  [
    'the bar takes a drawn tab that its slot no longer has',
    'TabsCore.ts',
    'drawn && assigned.includes(drawn)',
    'drawn && assigned.length > 0',
  ],
];
const wait = () => {
  for (;;) {
    const a = JSON.parse(
      execFileSync('.scripts/coordinator.sh', ['status', 'memory'], {
        encoding: 'utf8',
      }),
    ).memory.anon;
    if (a < 11000) return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
  }
};
const run = (files, engine) => {
  wait();
  const r = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...files],
    {
      cwd: P,
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  return (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
};
const sum = (t) =>
  [
    ...(t.match(/^\s*(Test Files|Tests) .*/gm) ?? [
      'NO RESULT ' + t.slice(-3000),
    ]),
    ...new Set(t.split('\n').filter((l) => /^\s*FAIL |^\w*Error: /.test(l))),
  ]
    .map((l) => l.trim())
    .join('\n');
const restore = () => {
  for (const f of SRC)
    writeFileSync(
      f,
      execFileSync('git', ['show', HEAD + ':' + f.slice(W.length + 1)]),
    );
};
const say = (n, r) => appendFileSync(out, '== ' + n + '\n' + r + '\n\n');
for (const job of jobs) {
  const [kind, engine] = job.split(':');
  try {
    if (kind === 'rows')
      say(engine + ", the tabs' three behavior files", sum(run(TABS, engine)));
    else if (kind === 'related')
      say(engine + ', the related files', sum(run(REL, engine)));
    else if (kind.startsWith('probe')) {
      copyFileSync(
        HERE +
          '/' +
          kind.replace(/-(base|proof|mutant)$/, '') +
          '.browser.test.ts.txt',
        PROBE,
      );
      if (/-(base|proof)$/.test(kind))
        for (const f of SRC)
          writeFileSync(
            f,
            execFileSync('git', [
              'show',
              (kind.endsWith('-base') ? BASE : PROOF) +
                ':' +
                f.slice(W.length + 1),
            ]),
          );
      if (kind.endsWith('-mutant')) {
        const [, f, from, to] = MUT[1];
        writeFileSync(
          T + f,
          readFileSync(T + f, 'utf8').replace(from, () => to),
        );
      }
      rmSync(REP, { force: true });
      run(
        [PROBE.slice(P.length + 1), '--reporter=json', '--outputFile=' + REP],
        engine,
      );
      const J = JSON.parse(readFileSync(REP, 'utf8')).testResults.flatMap(
        (f) => f.assertionResults,
      );
      const L = J.map(
        (a) => a.meta?.read ?? 'NO READING ' + a.status + ' ' + a.fullName,
      ).sort();
      say(engine + ', ' + kind, L.length + ' readings\n' + L.join('\n'));
    } else
      for (const [name, f, from, to] of MUT) {
        restore();
        const s = readFileSync(T + f, 'utf8');
        if (s.split(from).length !== 2) {
          say(name, 'NOT ONE PLACE');
          continue;
        }
        writeFileSync(
          T + f,
          s.replace(from, () => to),
        );
        say(engine + ', ' + name, sum(run(TABS, engine)));
      }
  } finally {
    restore();
    rmSync(PROBE, { force: true });
  }
}
say('end', 'done');
