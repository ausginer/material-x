import { spawnSync, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
const [, , out, engines, only] = process.argv;
// The number of mutations that the first engine skips, to resume a stopped run.
let skip = Number(process.env.SKIP ?? 0);
const T = 'packages/material-x/src/tabs/',
  C = T + 'TabsCore.ts',
  H = T + 'hooks/useBarScroll.ts',
  K = T + 'TabCore.ts';
const M = [
  ['base: the source of f22b69630'],
  [
    "the markup's item isn't counted",
    C,
    'let marked = selectedInMarkup;',
    'let marked = (selectedInMarkup, undefined as Element | undefined);',
  ],
  [
    'an item that joins at the end is only looked at',
    C,
    'append: join,',
    'append: look,',
  ],
  [
    "the markup's item counts also when it isn't selected any more",
    C,
    '      if (item.selected) {\n        drawn = item;\n      }',
    '      drawn = item;',
  ],
  [
    "the observer isn't disconnected before it observes",
    C,
    "isn't reported again.\n    observer.disconnect();",
    "isn't reported again.",
  ],
  [
    'no call without a drawn item',
    C,
    'if (item !== drawn) {',
    'if (drawn && item !== drawn) {',
  ],
  [
    'a selection counts as drawn when one was drawn',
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
    'the drawn item moves from itself',
    C,
    'if (item !== drawn) {',
    'if (item.selected) {',
  ],
  [
    'a read keeps a drawn item that left',
    C,
    'drawn && !current.includes(drawn)',
    'false',
  ],
  [
    'a read keeps a latest item that left',
    C,
    'latest && !current.includes(latest)',
    'false',
  ],
  [
    'an item without its sheet has a box for the bar',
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
    'the selected item is the first one, without latest',
    C,
    'latest?.selected ? latest : items',
    'items',
  ],
  [
    'no search for the selected item',
    C,
    ': items.get().find((item) => item.selected);',
    ': undefined;',
  ],
  [
    "the bar doesn't keep where it went itself",
    H,
    '        own = bar.scrollLeft;\n',
    '',
  ],
  [
    "every place is the bar's own",
    H,
    'if (bar.scrollLeft === own)',
    'if (own >= -1e9)',
  ],
  [
    'the first position is animated',
    H,
    "isStarted ? undefined : 'instant'",
    'undefined',
  ],
  [
    'every selection scrolls at once',
    H,
    "isStarted ? undefined : 'instant'",
    "'instant'",
  ],
  [
    'TabCore: its own motion counts in its place',
    K,
    "        indicator.style.transition = 'none';\n        const to",
    '        const to',
  ],
  [
    'TabCore: without a place to start from, its own motion goes on',
    K,
    '      moveIndicatorFrom(from) {\n',
    '      moveIndicatorFrom(from) {\n        if (!from?.width) return;\n',
  ],
];
const FILES = [
  'tests/tabs/tabs.browser.test.ts',
  'tests/tabs/link-tabs.browser.test.ts',
  'tests/tabs/tabs-reduced-motion.browser.test.ts',
];
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const run = (engine, files = FILES) => {
  const r = spawnSync(
    'aube',
    ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...files],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );
  const s = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
  return {
    tests: /^\s*Tests .*/m.exec(s)?.[0].trim() ?? 'NO RESULT ' + s.slice(-600),
    rows: [
      ...new Set(
        s
          .split('\n')
          .filter((l) => /^\s*FAIL /.test(l))
          .map((l) =>
            l
              .replace(/^\s*FAIL\s+(\|[^|]*\|)?\s*/, '')
              .replace(
                /^tests\/tabs\/([\w.-]+?)\.browser\.test\.ts(:\d+)*(:\d+)? > /,
                '',
              ),
          ),
      ),
    ].sort(),
  };
};
for (const engine of engines.split(',')) {
  appendFileSync(out, '# ' + engine + '\n\n');
  const b = run(engine);
  appendFileSync(
    out,
    '== unmutated\n' +
      b.tests +
      '\n' +
      b.rows.map((r) => '- ' + r + '\n').join('') +
      '\n',
  );
  for (const [name, path, from, to] of M) {
    if (skip-- > 0) continue;
    if (only && !name.includes(only)) continue;
    try {
      if (!path) git('checkout', 'f22b69630', '--', T);
      else {
        const s = readFileSync(path, 'utf8');
        if (s.split(from).length !== 2) {
          appendFileSync(out, '== ' + name + '\nNOT ONE PLACE\n\n');
          continue;
        }
        writeFileSync(
          path,
          s.replace(from, () => to),
        );
      }
      const r = run(engine);
      appendFileSync(
        out,
        '== ' +
          name +
          '\n' +
          r.tests +
          '\n' +
          r.rows.map((x) => '- ' + x + '\n').join('') +
          '\n',
      );
    } finally {
      git('checkout', 'HEAD', '--', T);
    }
  }
}
appendFileSync(out, 'DONE\n');
