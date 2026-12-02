// #406 recheck: changes one value of the select's packages at a time in the
// working tree, runs the select's non-visual test files in one engine, and
// restores the file. With no mutation name, runs them unmutated.
//
//     MX_TEST_ENGINES=<engine> node select-recheck.ts [<name>…]
//
// Run from the repository root of slot h.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const UTILS = 'packages/material-x/src/select/styles/utils.ts';
const DEFAULT = 'packages/material-x/src/select/styles/default/tokens.ts';

const MUTATIONS: Record<
  string,
  readonly [file: string, from: string, to: string]
> = {
  'menu block padding': [
    UTILS,
    "'menu.container.padding.block': '8px'",
    "'menu.container.padding.block': '4px'",
  ],
  'menu item inline padding': [
    UTILS,
    "'menu.list-item.padding.inline': '12px'",
    "'menu.list-item.padding.inline': '16px'",
  ],
  'menu item gap': [
    UTILS,
    "'menu.list-item.gap': '12px'",
    "'menu.list-item.gap': '16px'",
  ],
  'menu item disabled opacity': [
    UTILS,
    "'menu.list-item.disabled.opacity': '0.38'",
    "'menu.list-item.disabled.opacity': '0.5'",
  ],
  'container height': [
    DEFAULT,
    "'container.height': '56px'",
    "'container.height': '48px'",
  ],
};

const FILES = [
  'tests/select/select.spec.browser.test.ts',
  'tests/select/select.browser.test.ts',
  'tests/select/select-a11y.browser.test.ts',
  'tests/select/option.browser.test.ts',
  'tests/select/select-motion.browser.test.ts',
];

const ANSI = /\x1b\[[0-9;]*m/gu;
const engine = process.env.MX_TEST_ENGINES ?? 'chromium';

function run(label: string): void {
  const r = spawnSync(
    'aube',
    ['exec', '--', 'just', 'test', '--reporter=verbose', ...FILES],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      env: { ...process.env, MX_TEST_ENGINES: engine },
      maxBuffer: 1 << 28,
    },
  );
  const lines = `${r.stdout}${r.stderr}`.replace(ANSI, '').split('\n');
  console.log(`\n== ${engine}: ${label}`);
  console.log(
    `exit ${r.status}; bridge throw: ${lines.some((l) => /Cannot resolve|bridge|resolveTokenContract.*(throw|Error)/iu.test(l) && /Error/u.test(l)) ? 'yes' : 'no'}`,
  );
  for (const line of lines) {
    if (/^ FAIL |^AssertionError|^ +Tests {2}|^ +Test Files {2}/u.test(line)) {
      console.log(line.replace(/ \d+ms$/u, ''));
    }
  }
}

const names = process.argv.slice(2);
if (names.length === 0) run('unmutated');

for (const name of names) {
  const m = MUTATIONS[name];
  if (!m) throw new Error(`unknown mutation ${name}`);
  const [file, from, to] = m;
  const original = readFileSync(file, 'utf8');
  if (original.split(from).length !== 2)
    throw new Error(`${name}: anchor not found once`);
  try {
    writeFileSync(file, original.replace(from, to));
    console.log(`\n${file}: ${from} -> ${to}`);
    run(name);
  } finally {
    writeFileSync(file, original);
  }
}
