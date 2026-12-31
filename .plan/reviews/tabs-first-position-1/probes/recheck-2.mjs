// The runs of the short recheck of #1241, from the repository's root: node recheck-2.mjs <output directory> <step> [engines, comma-separated].
// Each step runs one engine at a time and reverts its edit after each run.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , OUT, STEP, ENGINES = 'chromium,firefox,webkit'] = process.argv;
const T = 'packages/material-x/src/tabs/';
const C = T + 'TabsCore.ts';
const H = T + 'hooks/useBarScroll.ts';
const TESTS = 'packages/material-x/tests/';
const MOTION = 'tests/tabs/tabs-reduced-motion.browser.test.ts';
const FILES = [
  'tests/tabs/tabs.browser.test.ts',
  'tests/tabs/link-tabs.browser.test.ts',
  MOTION,
];
const NEW =
  'then appends a selected tab|selects a hidden tab and shows|appends a hidden, selected tab and shows';
const TWO = "former tab's place and width in|should move it again when";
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
  const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
  const totals = text
    .split('\n')
    .filter((l) => /^\s*(Tests|Errors) /.test(l))
    .map((l) => l.trim());
  const rows = text
    .split('\n')
    .filter((l) => /^\s*FAIL |^\w*Error: /.test(l))
    .map((l) =>
      l
        .trim()
        .replace(
          /^FAIL\s+(\|[^|]*\|)?\s*tests\/tabs\/[\w.-]+(:\d+)* > /,
          'FAIL ',
        ),
    );
  return [
    ...(totals.length ? totals : ['NO RESULT ' + text.slice(-1500)]),
    ...rows,
  ].join('\n');
};
const edited = (edits, run) => {
  const before = edits.map(([path]) => [path, readFileSync(path, 'utf8')]);
  try {
    for (const [path, from, to] of edits) {
      const source = readFileSync(path, 'utf8');
      if (source.split(from).length !== 2) return 'NOT ONE PLACE';
      writeFileSync(
        path,
        source.replace(from, () => to),
      );
    }
    return run();
  } finally {
    for (const [path, text] of before) writeFileSync(path, text);
  }
};
const atCommit = (commit, path, run) => {
  try {
    execFileSync('git', ['checkout', '-q', commit, '--', path]);
    return run();
  } finally {
    execFileSync('git', ['checkout', '-q', 'HEAD', '--', path]);
  }
};
const LATE = [
  TESTS + 'browser.ts',
  'export async function nextFrame(): Promise<void> {\n',
  'export async function nextFrame(): Promise<void> {\n  const busy = performance.now();\n  while (performance.now() - busy < 500);\n',
];
const M = [
  [
    "the bar takes over the declarative root's position in each frame",
    H,
    '      kept = 0;\n',
    '',
  ],
  [
    "a selection doesn't ask the bar for its first position",
    C,
    'revealSelected();\n      start();',
    'revealSelected();',
  ],
  [
    "a read of the items doesn't ask the bar for its first position",
    C,
    'observeSelected();\n        start();',
    'observeSelected();',
  ],
  [
    'a selection starts no motion',
    C,
    'if (item !== drawn) {',
    'if (item === host) {',
  ],
  [
    "the bar doesn't take over the declarative root's position",
    H,
    'let kept = scrolled;',
    'let kept = scrolled * 0;',
  ],
  [
    'mine: a hidden item postpones the first frame',
    C,
    'return box.width > 0 && getIndicatorBox().width === 0 ? undefined : box;',
    'return getIndicatorBox().width === 0 ? undefined : box;',
  ],
  [
    "mine: only the page's first selection starts a motion",
    C,
    'if (item !== drawn) {',
    'if (item !== drawn && !latest) {',
  ],
];
const STEPS = {
  suites: (e) =>
    say('suites.txt', '== ' + e + ', unmutated\n' + vitest(e, FILES) + '\n'),
  mutations(e) {
    for (const [name, ...edit] of M)
      say(
        'mutations.txt',
        '== ' +
          e +
          ', ' +
          name +
          '\n' +
          edited([edit], () => vitest(e, FILES)) +
          '\n',
      );
    say(
      'mutations.txt',
      '== ' +
        e +
        ', the source of 6262be76c\n' +
        atCommit('6262be76c', T, () => vitest(e, FILES)) +
        '\n',
    );
  },
  late(e) {
    say(
      'late-frames.txt',
      '== ' +
        e +
        ', the motion file, each nextFrame() 500ms late\n' +
        edited([LATE], () => vitest(e, [MOTION])) +
        '\n',
    );
    say(
      'late-frames.txt',
      '== ' +
        e +
        ', the new rows of the first frame, each nextFrame() 500ms late\n' +
        edited([LATE], () => vitest(e, [FILES[0], '-t', NEW])) +
        '\n',
    );
    say(
      'late-frames.txt',
      '== ' +
        e +
        ", #1274's two rows as at 22d49fb15, each nextFrame() 500ms late\n" +
        atCommit(
          '22d49fb15',
          TESTS + 'tabs/tabs-reduced-motion.browser.test.ts',
          () => edited([LATE], () => vitest(e, [MOTION, '-t', TWO])),
        ) +
        '\n',
    );
  },
  // The new rows alone, in ten runs.
  repeat(e) {
    for (let i = 0; i < 10; i += 1)
      say(
        'repeat.txt',
        e + ' | ' + vitest(e, [FILES[0], '-t', NEW]).split('\n').join(' | '),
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
say('progress.txt', 'ALL DONE');
