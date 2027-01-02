// Runs the tabs' rows, unmutated and with each mutation of #1353's repair. From the repository root:
//   node .plan/tabs-line-zoom-1/probes/run.mjs <output file> <engine> <rows|mutations> [text]
// With a text, only the mutations whose name has it run. Each mutation edits the working tree's
// sheet of the bar, or takes the one of a commit, and is reverted after its run.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out, engine, what, only = ''] = process.argv;
const BASE = 'e464a5256';
const SHEET = 'packages/material-x/src/tabs/styles/bar/main.styles.css';
const SIZE = '  block-size: var(--_divider-thickness);\n  border-block-end';
const REACH = '  border-image-outset: 0 100000px;\n';
const BAR = '.bar {\n  display: flex;\n';
const MUTATIONS = [
  [
    'the sheet of ' + BASE,
    () =>
      execFileSync('git', ['show', `${BASE}:${SHEET}`], { encoding: 'utf8' }),
  ],
  [
    'a divider that is one pixel of the screen thick at every zoom',
    [SIZE, '  border-block-end'],
  ],
  [
    'a divider in a color that the page does not change',
    [
      'linear-gradient(var(--_divider-color) 0 0)',
      'linear-gradient(#cac4d0 0 0)',
    ],
  ],
  ['a divider that ends at the ends of the scrolled box', [REACH, '']],
  [
    "the divider on the bar's ::after",
    [
      '.divider {\n  position: absolute;',
      ".divider {\n  display: none;\n}\n\n.bar::after {\n  content: '';\n  position: absolute;",
    ],
    [
      ":host([layout='scrollable']) .divider {",
      ":host([layout='scrollable']) .bar::after {",
    ],
  ],
  ['contain: layout on the bar', [BAR, BAR + '  contain: layout;\n']],
  [
    'will-change: transform on the bar',
    [BAR, BAR + '  will-change: transform;\n'],
  ],
  ['a divider that takes presses', ['  pointer-events: none;\n', '']],
  [
    "the divider's own color in forced colors",
    ['    --_divider-color: CanvasText;\n\n', ''],
  ],
  [
    'a divider that forced colors force',
    ['\n    forced-color-adjust: none;\n', ''],
  ],
];
const FILES = ['tabs-divider', 'tabs-reduced-motion', 'tabs', 'link-tabs'].map(
  (name) => `tests/tabs/${name}.browser.test.ts`,
);

const run = () => {
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...FILES],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');

  return [
    /^\s*Tests .*/m.exec(text)?.[0].trim() ?? 'NO RESULT ' + text.slice(-2000),
    ...new Set(
      text
        .split('\n')
        .filter((line) => /^\s*FAIL /.test(line))
        .map((line) => line.trim()),
    ),
  ].join('\n');
};

const report = (name, result) => {
  appendFileSync(out, `== ${engine}, ${name}\n${result}\n\n`);
};

if (what === 'rows') {
  report('unmutated', run());
} else {
  const saved = readFileSync(SHEET, 'utf8');

  for (const [name, ...edits] of MUTATIONS.filter(([mutation]) =>
    mutation.includes(only),
  )) {
    let sheet = saved;

    for (const edit of edits) {
      if (typeof edit === 'function') {
        sheet = edit();
      } else if (sheet.split(edit[0]).length === 2) {
        sheet = sheet.replace(edit[0], () => edit[1]);
      } else {
        throw new Error('NOT ONE PLACE: ' + name);
      }
    }

    try {
      writeFileSync(SHEET, sheet);
      report(name, run());
    } finally {
      writeFileSync(SHEET, saved);
    }
  }
}
