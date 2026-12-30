// The recheck's runs, from the repository's root: node recheck.mjs <output directory> <step> [engines, comma-separated].
// Each step runs one engine at a time. The probes are files of packages/material-x/tests/tabs/ while they run, one page
// for each, and Vitest's JSON has their readings.
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';

const [, , OUT, STEP, ENGINES = 'chromium,firefox,webkit'] = process.argv;
const T = 'packages/material-x/src/tabs/';
const C = T + 'TabsCore.ts';
const H = T + 'hooks/useBarScroll.ts';
const Z = 'packages/material-x/tests/tabs/zz-recheck/';
const REVIEW = '.plan/reviews/tabs-first-position-1/probes/';
const say = (file, text) => appendFileSync(OUT + '/' + file, text + '\n');

// Another session's run can need the memory, so a run starts below 11 GB.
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
const vitest = (engine, args, cwd = 'packages/material-x') => {
  waitForMemory();
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...args],
    {
      cwd,
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  return (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
};
const summary = (text) => {
  const totals = text
    .split('\n')
    .filter((line) => /^\s*(Test Files|Tests|Errors) /.test(line))
    .map((line) => line.trim());
  const rows = text
    .split('\n')
    .filter((line) => /^\s*FAIL |^\w*Error: /.test(line))
    .map((line) => line.trim());
  return [
    ...(totals.length ? totals : ['NO RESULT ' + text.slice(-1500)]),
    ...rows,
  ].join('\n');
};
const source = (path) => readFileSync(path, 'utf8');
const fill = (text, values) =>
  Object.entries(values).reduce(
    (all, [key, value]) => all.replaceAll('%' + key + '%', value),
    text,
  );
const KINDS = ['tabs', 'link-tabs'];

const SUITE = [
  'tests/tabs',
  'tests/parent-child.browser.test.ts',
  'tests/parent-child-sequences.browser.test.ts',
  'tests/roving-children.browser.test.ts',
  'tests/forwarded-slots.browser.test.ts',
  'tests/axe.browser.test.ts',
  'tests/forwarded-children.browser.test.ts',
  'tests/default-keywords.browser.test.ts',
  'tests/reduced-motion.browser.test.ts',
  'tests/core/hidden',
  'tests/first-paint.browser.test.ts',
];
const ROWS = ['tabs', 'link-tabs', 'tabs-reduced-motion'].map(
  (name) => 'tests/tabs/' + name + '.browser.test.ts',
);

// Runs each text as a file of its own, and counts equal readings. Firefox's stack has no message, so the reading is the
// error's stack too.
const probe = (engine, texts, file, title) => {
  mkdirSync(Z, { recursive: true });
  try {
    texts.forEach((text, i) => {
      writeFileSync(
        Z + 'p' + i + '.browser.test.ts',
        text
          .replace(/expect\.fail\(/, 'giveReading(')
          .replaceAll("'../browser.ts'", "'../../browser.ts'")
          .replaceAll("'../support/", "'../../support/")
          .replaceAll("'./tabs.fixtures.ts'", "'../tabs.fixtures.ts'")
          .replaceAll("'../../src/", "'../../../src/") +
          '\nfunction giveReading(text: string): never { const error = new Error(text); error.stack = text; throw error; }\n',
      );
    });
    const json = OUT + '/probe.json';
    rmSync(json, { force: true });
    const text = vitest(engine, [
      'tests/tabs/zz-recheck',
      '--reporter=json',
      '--outputFile=' + json,
    ]);
    const readings = {};
    let count = 0;
    let results = [];
    try {
      results = JSON.parse(source(json)).testResults;
    } catch {
      say(file, 'NO JSON ' + text.slice(-1500));
    }
    for (const { assertionResults, message } of results) {
      if (!assertionResults.length) say(file, 'NO TEST ' + message);
      for (const { title: name, meta, failureMessages } of assertionResults) {
        const said = meta?.reading
          ? typeof meta.reading === 'string'
            ? meta.reading
            : name + ' ' + JSON.stringify(meta.reading)
          : failureMessages.join(' ');
        const reading = (
          /READING (?:#\S* )?([^]*?) ENDR( [\w-]+ $)?/
            .exec(said)
            ?.slice(1)
            .filter(Boolean)
            .join(' |') ?? said
        ).trim();
        readings[reading] = (readings[reading] ?? 0) + 1;
        count += 1;
      }
    }
    say(
      file,
      '== ' +
        engine +
        ', ' +
        title +
        ', ' +
        texts.length +
        ' pages, ' +
        count +
        ' readings\n' +
        Object.entries(readings)
          .sort()
          .map(([reading, n]) => n + ' x ' + reading)
          .join('\n') +
        '\n',
    );
  } finally {
    rmSync(Z, { recursive: true, force: true });
  }
};
const times = (n, list) => Array.from({ length: n }, () => list).flat();

const FIRST = [
  'shorter: no selection before, new tabs',
  'shorter: selects the last, then new tabs in one task',
  'shorter: selects the last, then new tabs, in a microtask each',
  'visitor: appends a selected tab',
  'visitor: selects a tab in view and replaces it with a selected one',
  'visitor: selects and leaves a tab in view, appends a selected one',
  'new bar: in a frame callback',
  'new bar: in a task',
  'observer: the page selects the third in its own resize observer',
];
const UPGRADE = [
  'upgrade alone',
  'the page selects a tab in view',
  'the page selects a tab in view and replaces the tabs, the last selected',
  'the page selects a tab out of view',
].map((name) => 'scrolled by the visitor: ' + name);
const R3 = [
  'container without display, then shown and drawn',
  'drawn, then deselected for two frames',
  'hidden, then shown and drawn',
  'hidden: deselect, append hidden',
  'late: deselect, two frames, append, drawn',
  'new container, undrawn: microtask',
  'new container, undrawn: next frame callback',
  'new container: drawn',
  'r3 drawn: append, deselect a frame later',
  'r3 drawn: deselect, append',
  'r3 drawn: deselect, append, back to the first',
  'r3 undrawn: append, deselect, one task',
  'r3 undrawn: deselect, append, next frame callback',
  'r3 undrawn: deselect, append, one task',
  'r3 undrawn: deselect, prepend, one task',
  'removed first, undrawn: microtask',
  'removed first, undrawn: next frame callback',
  'removed first, undrawn: one task',
];

const MUTATIONS = [
  ['the source of f22b69630', 'f22b69630'],
  ['the source of 6262be76c', '6262be76c'],
  [
    'a read keeps a latest that has left the bar',
    C,
    'latest && !current.includes(latest)',
    'false',
  ],
  [
    'a tab without its sheet has a box for the bar',
    C,
    'return box.width > 0 && getIndicatorBox().width === 0 ? undefined : box;',
    'return getIndicatorBox().width < 0 ? undefined : box;',
  ],
  [
    "the indicator's frame gives the bar no position",
    C,
    '      takePosition();\n',
    '',
  ],
  [
    'an indicator without a box counts',
    C,
    'entry!.contentRect.width > 0',
    'entry',
  ],
  [
    'the bar also moves before its first frame',
    H,
    'if (isStarted && isScrollable()) {\n        reveal();',
    "if (isScrollable()) {\n        reveal(isStarted ? undefined : 'instant');",
  ],
  [
    "the page's selection doesn't come before the visitor's place",
    H,
    'isSelectedByPage() || bar.scrollLeft === 0',
    '(isSelectedByPage, bar.scrollLeft === 0)',
  ],
  [
    "no place is the visitor's",
    H,
    'isSelectedByPage() || bar.scrollLeft === 0',
    '(isSelectedByPage, true)',
  ],
  [
    "the bar doesn't take over the declarative root's position",
    H,
    'if (kept !== 0) {',
    'if (kept < -1e9) {',
  ],
  ['the first position is animated', H, "reveal('instant');", 'reveal();'],
  [
    'every later selection scrolls at once',
    H,
    '        reveal();',
    "        reveal('instant');",
  ],
  [
    'mine: only a tab that the page selected is shown in the first frame',
    H,
    'isSelectedByPage() || bar.scrollLeft === 0',
    'isSelectedByPage()',
  ],
  [
    'mine: a tab that the page selected and left counts as its selection',
    C,
    '() => latest?.selected ?? false,',
    '() => latest !== undefined,',
  ],
  [
    'mine: the kept position is given again in each frame until the first',
    H,
    '      kept = 0;\n',
    '',
  ],
  [
    'mine: a selection of the page asks for no first position',
    C,
    '      revealSelected();\n      start();\n',
    '      revealSelected();\n',
  ],
  [
    'mine: a read of the items asks for no first position',
    C,
    '        observeSelected();\n        start();\n',
    '        observeSelected();\n',
  ],
];

const STEPS = {
  suite: (engine) =>
    say(
      'suites.txt',
      '== material-x, the 15 files: ' +
        engine +
        '\n' +
        summary(vitest(engine, SUITE)) +
        '\n',
    ),
  site: (engine) =>
    say(
      'suites.txt',
      '== site, -t "#1173|#1174": ' +
        engine +
        '\n' +
        summary(
          vitest(
            engine,
            [
              'tests/rows/snapshot-fixture.node.test.ts',
              'tests/rows/components.node.test.ts',
              '-t',
              '#1173|#1174',
            ],
            'packages/site',
          ),
        ) +
        '\n',
    ),
  mutations(engine) {
    say('mutations.txt', '# ' + engine + '\n');
    for (const [name, path, from, to] of [['unmutated'], ...MUTATIONS]) {
      let result;
      try {
        if (path && from === undefined)
          execFileSync('git', ['checkout', path, '--', T]);
        else if (path) {
          const text = source(path);
          if (text.split(from).length !== 2) {
            say('mutations.txt', '== ' + name + '\nNOT ONE PLACE\n');
            continue;
          }
          writeFileSync(
            path,
            text.replace(from, () => to),
          );
        }
        result = summary(vitest(engine, ROWS))
          .split('\n')
          .filter((line) => !line.startsWith('Test Files'))
          .map((line) =>
            line.replace(
              /^FAIL\s+(\|[^|]*\|)?\s*tests\/tabs\/[\w.-]+(:\d+)* > /,
              'FAIL ',
            ),
          )
          .join('\n');
      } finally {
        execFileSync('git', ['checkout', 'HEAD', '--', T]);
      }
      say('mutations.txt', '== ' + name + '\n' + result + '\n');
    }
  },
  mine(engine) {
    const n = engine === 'webkit' ? 6 : 2;
    probe(
      engine,
      times(
        n,
        KINDS.flatMap((KIND) =>
          FIRST.map((CASE) =>
            fill(source(REVIEW + 'first-position.browser.test.ts.txt'), {
              KIND,
              CASE,
            }),
          ),
        ),
      ),
      'readings.txt',
      'first-position',
    );
    const upgrade = source(REVIEW + 'upgrade.browser.test.ts.txt').replace(
      'old.scrollLeft = 300;',
      "old.scrollLeft = CASE.includes('to its end') ? 9999 : 300;",
    );
    probe(
      engine,
      times(
        n,
        KINDS.flatMap((KIND) =>
          [...UPGRADE, 'scrolled by the visitor to its end: upgrade alone'].map(
            (CASE) => fill(upgrade, { KIND, CASE }),
          ),
        ),
      ),
      'readings.txt',
      'upgrade',
    );
    probe(
      engine,
      KINDS.flatMap((KIND) =>
        [
          'motion: selects, removes and appends',
          'first position: selects, removes and appends in one task',
        ].map((CASE) =>
          fill(source(REVIEW + 'latest-left.browser.test.ts.txt'), {
            KIND,
            CASE,
          }),
        ),
      ),
      'readings.txt',
      'latest-left',
    );
    probe(
      engine,
      [
        source(
          '.plan/tabs-first-position-1/probes/feature-proof-ruling.browser.test.ts.txt',
        ),
      ],
      'readings.txt',
      "the ruling's probe, one page",
    );
  },
  pages(engine) {
    const n = engine === 'webkit' ? 6 : 1;
    const A = '.plan/tabs-indicator-1/probes/recheck-ruling-';
    const all = KINDS.flatMap((KIND) => [
      ...R3.map((CASE) =>
        fill(
          source(
            '.plan/reviews/tabs-indicator-1/probes/recheck-first-in-page.browser.test.ts.txt',
          ),
          { KIND, CASE },
        ),
      ),
      fill(source(A + 'first-selection.browser.test.ts.txt'), { KIND, N: '1' }),
      ...[
        'in the same task',
        'in a microtask',
        'in the next frame callback',
        'after two frames',
      ].map((WHEN) =>
        fill(source(A + 'prerendered.browser.test.ts.txt'), {
          KIND,
          WHEN,
          N: '1',
        }),
      ),
      ...['before', 'after'].flatMap((CREATED) =>
        ['from the start', 'with the append'].flatMap((LAYOUT) =>
          ['a former tab', 'no former tab'].map((FORMER) =>
            fill(source(A + 'first-position.browser.test.ts.txt'), {
              KIND,
              CREATED,
              LAYOUT,
              FORMER,
              N: '1',
            }),
          ),
        ),
      ),
    ]);
    probe(engine, times(n, all), 'pages.txt', "the probes of #1228's reviews");
  },
  proof3: (engine) =>
    probe(
      engine,
      [
        source(
          '.plan/tabs-first-position-1/probes/row-first-sheet.browser.test.ts.txt',
        ),
      ],
      'proof-3.txt',
      'the row of proof-3, 160 times for each element',
    ),
  // The older row that failed once in WebKit.
  motion: (engine) =>
    probe(
      engine,
      times(3, [source(REVIEW + 'recheck-motion.browser.test.ts.txt')]),
      'motion.txt',
      "the former tab's motion",
    ),
  // The mutations that fail no row, with a probe of what each line does.
  survivors(engine) {
    const texts = KINDS.map((KIND) =>
      fill(source(REVIEW + 'recheck-survivors.browser.test.ts.txt'), { KIND }),
    );
    const SELECTION = MUTATIONS.at(-2);
    const READ = MUTATIONS.at(-1);
    for (const [name, edits] of [
      ['the head', []],
      ['f22b69630', 'f22b69630'],
      [MUTATIONS.at(-3)[0], [MUTATIONS.at(-3)]],
      [SELECTION[0], [SELECTION]],
      [READ[0], [READ]],
      ['both of these two', [SELECTION, READ]],
    ]) {
      try {
        if (typeof edits === 'string')
          execFileSync('git', ['checkout', edits, '--', T]);
        else
          for (const [, path, from, to] of edits)
            writeFileSync(
              path,
              source(path).replace(from, () => to),
            );
        probe(engine, texts, 'survivors.txt', name);
      } finally {
        execFileSync('git', ['checkout', 'HEAD', '--', T]);
      }
    }
  },
  // Each row that the remediation adds or repairs, alone in its page, three times.
  alone(engine) {
    for (const kind of KINDS) {
      for (const part of [
        'in which it selected another and left it',
        'in which it selected another and removed it',
        'fewer tabs that replace all others',
        'a tab that is in view, leaves it',
        'a tab that is out of view, leaves it',
        'selects without its sheets after the user scrolled',
        'of a declarative root when the page selects',
      ]) {
        for (let i = 0; i < 3; i += 1)
          say(
            'alone.txt',
            engine +
              ' | mx-' +
              kind +
              ' | ' +
              part +
              ' | ' +
              summary(
                vitest(engine, [
                  ROWS[0],
                  '-t',
                  'scrollable mx-' + kind + ' .*' + part,
                ]),
              )
                .split('\n')
                .slice(1)
                .join(' '),
          );
      }
    }
  },
  idle: (engine) =>
    probe(
      engine,
      times(
        4,
        KINDS.map((KIND) =>
          fill(source(REVIEW + 'recheck-idle.browser.test.ts.txt'), { KIND }),
        ),
      ),
      'idle.txt',
      'a page that asks for no frame',
    ),
};

for (const engine of ENGINES.split(',')) STEPS[STEP](engine);
say(
  'progress.txt',
  'DONE ' + STEP + ' ' + ENGINES + ' ' + new Date().toISOString(),
);
