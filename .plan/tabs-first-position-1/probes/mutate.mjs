// The mutations of the tabs' container and of the bar's scroll. From the repository root:
//   node .plan/tabs-first-position-1/probes/mutate.mjs <output file> <engines, comma-separated> [part of a mutation's name]
// Each mutation is one edit of the working tree's source, or the source of a commit, and is reverted after its run.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out, engines, only] = process.argv;
const T = 'packages/material-x/src/tabs/';
const C = T + 'TabsCore.ts';
const H = T + 'hooks/useBarScroll.ts';
const M = [
  ['the source of f22b69630', 'f22b69630'],
  ['the source of 6262be76c', '6262be76c'],
  [
    "the markup's item doesn't count as drawn",
    C,
    'let marked = selectedInMarkup;',
    'let marked = (selectedInMarkup, undefined as Element | undefined);',
  ],
  [
    "an item that joins at the end isn't compared with the markup's",
    C,
    'append: join,',
    'append: look,',
  ],
  [
    "the observer isn't disconnected before it observes again",
    C,
    "isn't reported again.\n    observer.disconnect();",
    "isn't reported again.",
  ],
  [
    'no drawn item: the indicator is left as it is',
    C,
    'if (item !== drawn) {',
    'if (drawn && item !== drawn) {',
  ],
  [
    'a selection counts as drawn when the bar has a drawn item',
    C,
    'latest = item;',
    'latest = item; drawn &&= item;',
  ],
  [
    'a selection always counts as drawn',
    C,
    'latest = item;',
    'latest = item; drawn = item;',
  ],
  [
    'the drawn item moves from itself when it is selected again',
    C,
    'if (item !== drawn) {',
    'if (item.selected) {',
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
    'every selection scrolls at once',
    H,
    '        reveal();',
    "        reveal('instant');",
  ],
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
];
const FILES = ['tabs', 'link-tabs', 'tabs-reduced-motion'].map(
  (name) => `tests/tabs/${name}.browser.test.ts`,
);

const run = (engine) => {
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
  // Rows that fail alike are listed together, with their error after them.
  const rows = text
    .split('\n')
    .filter((line) => /^\s*FAIL |^\w*Error: /.test(line))
    .map((line) =>
      line
        .replace(/^\s*FAIL\s+(\|[^|]*\|)?\s*/, 'FAIL ')
        .replace(/^FAIL tests\/tabs\/[\w.-]+(:\d+)* > /, 'FAIL '),
    );

  return [
    /^\s*Tests .*/m.exec(text)?.[0].trim() ?? 'NO RESULT ' + text.slice(-600),
    ...rows,
  ].join('\n');
};

for (const engine of engines.split(',')) {
  appendFileSync(out, `# ${engine}\n\n`);

  for (const [name, path, from, to] of [['unmutated'], ...M]) {
    if (only && !name.includes(only)) {
      continue;
    }

    let result;

    if (!path) {
      result = run(engine);
    } else if (from === undefined) {
      try {
        execFileSync('git', ['checkout', path, '--', T]);
        result = run(engine);
      } finally {
        execFileSync('git', ['checkout', 'HEAD', '--', T]);
      }
    } else {
      const source = readFileSync(path, 'utf8');

      if (source.split(from).length !== 2) {
        result = 'NOT ONE PLACE';
      } else {
        try {
          writeFileSync(
            path,
            source.replace(from, () => to),
          );
          result = run(engine);
        } finally {
          writeFileSync(path, source);
        }
      }
    }

    appendFileSync(out, `== ${name}\n${result}\n\n`);
  }
}
