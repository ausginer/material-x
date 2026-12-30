// The runs of the recheck of #1241's merge with #1255. From the repository's root:
//   node recheck-3.mjs <output directory> <probe file> <steps, comma-separated> [engines, comma-separated]
// One browser at a time, each edit reverted after its run.
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
const [, , OUT, PROBE, STEP, ENGINES = 'chromium,firefox,webkit'] =
  process.argv;
const S = 'packages/material-x/src/';
const T = S + 'tabs/';
const C = T + 'TabsCore.ts';
const TESTS = 'packages/material-x/tests/';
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
];
const FORWARDED = [
  'tests/forwarded-children.browser.test.ts',
  'tests/roving-children.browser.test.ts',
];
const SPECS = [
  'tests/tabs/tabs.spec.browser.test.ts',
  'tests/tabs/link-tabs.spec.browser.test.ts',
];
const HAS = 'slot.assignedElements({ flatten: true }).includes(drawn)';
const NEW = 'put it back unselected';
const say = (file, text) => appendFileSync(OUT + '/' + file, text + '\n');
const waitForMemory = () => {
  for (;;) {
    const { memory } = JSON.parse(
      execFileSync('.scripts/coordinator.sh', ['status', 'memory'], {
        encoding: 'utf8',
      }),
    );
    if (memory.anon < 11000) return;
    execFileSync('sleep', ['15']);
  }
};
const vitest = (engine, args) => {
  waitForMemory();
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...args],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  const lines = (stdout + stderr)
    .replace(/\x1b\[[0-9;]*m/g, '')
    .split('\n')
    .map((l) => l.trim());
  const totals = lines.filter((l) => /^(Test Files|Tests|Errors) /.test(l));
  return [
    ...(totals.length
      ? totals
      : ['NO RESULT ' + lines.join('\n').slice(-1500)]),
    ...lines
      .filter((l) => /^FAIL |^\w*Error: /.test(l))
      .map((l) => l.replace(/^FAIL\s+(\|[^|]*\|)?\s*/, 'FAIL ')),
  ].join('\n');
};
const edited = ([path, from, to], run) => {
  const source = readFileSync(path, 'utf8');
  if (source.split(from).length !== 2) return 'NOT ONE PLACE';
  try {
    writeFileSync(
      path,
      source.replace(from, () => to),
    );
    return run();
  } finally {
    writeFileSync(path, source);
  }
};
const atCommit = (commit, run) => {
  try {
    execFileSync('git', ['checkout', '-q', commit, '--', T]);
    return run();
  } finally {
    execFileSync('git', ['checkout', '-q', 'HEAD', '--', T]);
  }
};
const LATE = [
  TESTS + 'browser.ts',
  'export async function nextFrame(): Promise<void> {\n',
  'export async function nextFrame(): Promise<void> {\n  const busy = performance.now();\n  while (performance.now() - busy < 500);\n',
];
const M = [
  [
    'the tabs ask their children, and not their slot',
    C,
    HAS,
    'items.get().includes(drawn)',
  ],
  ['the tabs start a motion from any drawn tab', C, HAS, 'slot'],
  [
    'the tabs leave a running motion when the drawn tab left',
    C,
    'if (item !== drawn) {',
    'if (item !== drawn && (!drawn || ' + HAS + ')) {',
  ],
  [
    "the indicator's first read is gone",
    T + 'TabCore.ts',
    "        indicator.getBoundingClientRect();\n        indicator.style.transition = 'none';",
    "        indicator.style.transition = 'none';",
  ],
  [
    'a read keeps a drawn that has left the bar',
    C,
    'drawn && !current.includes(drawn)',
    'false',
  ],
  [
    'a read keeps a latest that has left the bar',
    C,
    'latest && !current.includes(latest)',
    'false',
  ],
  [
    'a selection starts no motion',
    C,
    'if (item !== drawn) {',
    'if (item === host) {',
  ],
  [
    'a selection always counts as drawn',
    C,
    'latest = item;',
    'latest = item; drawn = item;',
  ],
  [
    'no drawn item: the indicator is left as it is',
    C,
    'if (item !== drawn) {',
    'if (drawn && item !== drawn) {',
  ],
  [
    'mine: the slot is asked without its forwarded slots',
    C,
    HAS,
    'slot.assignedElements().includes(drawn)',
  ],
  [
    "the release runs the former parent's update",
    S + 'core/utils/useChildren.ts',
    'context.get(child)!.withdraw();\n  };',
    'context.get(child)!.withdraw();\n    update?.(children);\n  };',
  ],
];
const withProbe = (run) => {
  const at = TESTS + 'tabs/recheck-3-probe.browser.test.ts';
  copyFileSync(PROBE, at);
  try {
    return run('tests/tabs/recheck-3-probe.browser.test.ts');
  } finally {
    rmSync(at);
  }
};
const STEPS = {
  suites(e) {
    say(
      'suites.txt',
      '== ' +
        e +
        ", the tabs' three behavior files, unmutated\n" +
        vitest(e, BEHAVIOR) +
        '\n',
    );
    say(
      'suites.txt',
      '== ' +
        e +
        ", the tabs' contracts, and the shared files of the children, unmutated\n" +
        vitest(e, [...SPECS, ...LINKS, ...FORWARDED]) +
        '\n',
    );
  },
  probe: (e) =>
    say(
      'probe.txt',
      '== ' + e + '\n' + withProbe((p) => vitest(e, [p])) + '\n',
    ),
  before(e) {
    for (const [name, commit] of [
      ["main's tabs at cef71505a", 'cef71505a'],
      ["the branch's tabs at a205bbef8", 'a205bbef8'],
    ]) {
      say(
        'before.txt',
        '== ' +
          e +
          ', ' +
          name +
          ', the new row\n' +
          atCommit(commit, () => vitest(e, [MOTION, '-t', NEW])) +
          '\n',
      );
      say(
        'before.txt',
        '== ' +
          e +
          ', ' +
          name +
          ', the probe\n' +
          atCommit(commit, () => withProbe((p) => vitest(e, [p]))) +
          '\n',
      );
    }
  },
  mutations(e) {
    for (const [name, ...edit] of M)
      say(
        'mutations.txt',
        '== ' +
          e +
          ', ' +
          name +
          '\n' +
          edited(edit, () =>
            vitest(e, [...BEHAVIOR, ...LINKS.slice(0, 2), ...FORWARDED]),
          ) +
          '\n',
      );
  },
  late: (e) =>
    say(
      'late-frames.txt',
      '== ' +
        e +
        ', the motion file, each nextFrame() 500ms late\n' +
        edited(LATE, () => vitest(e, [MOTION])) +
        '\n',
    ),
  // The probe with each of the two mutations that a finding is about.
  survivors(e) {
    for (const [name, ...edit] of M.filter(
      ([n]) => n.startsWith('mine') || n.startsWith('a read keeps a drawn'),
    ))
      say(
        'survivors.txt',
        '== ' +
          e +
          ', the probe, ' +
          name +
          '\n' +
          edited(edit, () => withProbe((p) => vitest(e, [p]))) +
          '\n',
      );
  },
  repeat(e) {
    for (let i = 0; i < 10; i += 1)
      say(
        'repeat.txt',
        e +
          ' | ' +
          vitest(e, [MOTION, '-t', NEW + '|#1218'])
            .split('\n')
            .join(' | '),
      );
  },
};
for (const step of STEP.split(','))
  for (const engine of ENGINES.split(',')) {
    STEPS[step](engine);
    say(
      'progress.txt',
      'DONE ' + step + ' ' + engine + ' ' + new Date().toISOString(),
    );
  }
say('progress.txt', 'ALL DONE ' + STEP);
