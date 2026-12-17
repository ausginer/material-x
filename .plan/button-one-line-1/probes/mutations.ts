/**
 * Runs the rows of #294 in Chromium against each mutation of the two sheets,
 * and prints the titles of the rows that fail. Run it from
 * `packages/material-x`: `node ../../.plan/button-one-line-1/probes/mutations.ts`.
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const BUTTON = 'src/button/styles/default/main.styles.css';
const ITEM = 'src/list/styles/item/main.styles.css';

const NOWRAP = '  white-space: nowrap;\n';
const BUTTON_MIN = '  min-inline-size: min-content;\n';
const ACTIONS_MIN = '  flex: 0 0 auto;\n  min-inline-size: min-content;\n';
const ACTIONS = '  flex: 0 0 auto;\n';

type Mutation = Readonly<{
  name: string;
  changes: ReadonlyArray<readonly [file: string, from: string, to: string]>;
}>;

const MUTATIONS: readonly Mutation[] = [
  { name: 'none', changes: [] },
  {
    name: 'before the repair',
    changes: [
      [BUTTON, NOWRAP, ''],
      [BUTTON, BUTTON_MIN, ''],
      [ITEM, ACTIONS_MIN, ACTIONS],
    ],
  },
  {
    name: "a label on one line, without the button's minimum width",
    changes: [[BUTTON, BUTTON_MIN, '']],
  },
  {
    name: 'the buttons alone, without the actions slot',
    changes: [[ITEM, ACTIONS_MIN, ACTIONS]],
  },
  {
    name: 'overflow-wrap inherited from the container',
    changes: [[BUTTON, '  overflow-wrap: normal;\n', '']],
  },
  {
    name: 'trail takes no more of the shrinking than the label',
    changes: [[ITEM, '  flex: 0 1000 auto;\n', '  flex: 0 0 auto;\n']],
  },
  {
    name: 'trail without its maximum of half of the item',
    changes: [
      [
        ITEM,
        '  min-inline-size: min-content;\n  max-inline-size: 50%;\n  align-content: center;\n  margin-inline-start',
        '  min-inline-size: min-content;\n  align-content: center;\n  margin-inline-start',
      ],
    ],
  },
];

function run(): Promise<string> {
  return new Promise((resolve) => {
    execFile(
      'aube',
      [
        'exec',
        'just',
        'test',
        '--project',
        'browser',
        '--project',
        'spec',
        'tests/button/button-label-breaks.browser.test.ts',
        'tests/button/icon-button-width.browser.test.ts',
        'tests/list/list-item-overflow.spec.browser.test.ts',
      ],
      {
        env: { ...process.env, MX_TEST_ENGINES: 'chromium', NO_COLOR: '1' },
        maxBuffer: 2 ** 28,
      },
      (_, stdout) => {
        resolve(stdout);
      },
    );
  });
}

const originals = new Map<string, string>();

for (const file of [BUTTON, ITEM]) {
  originals.set(file, await readFile(file, 'utf8'));
}

try {
  for (const { name, changes } of MUTATIONS) {
    const sheets = new Map(originals);

    for (const [file, from, to] of changes) {
      const sheet = sheets.get(file)!;

      if (sheet.split(from).length !== 2) {
        throw new Error(
          `${name}: ${JSON.stringify(from)} isn't in ${file} once`,
        );
      }

      sheets.set(
        file,
        sheet.replace(from, () => to),
      );
    }

    for (const [file, sheet] of sheets) {
      await writeFile(file, sheet);
    }

    const output = await run();
    const failed = output
      .split('\n')
      .filter(
        (line) => /^\s+(?:❯ (?!\|)|×)/u.test(line) && !/:\d+:\d+$/u.test(line),
      )
      .map((line) => line.replace(/ \d+ms$/u, '').trimEnd());
    const summary = /^\s+Tests .*$/mu.exec(output)?.[0].trim();
    console.log([`## ${name}`, summary, ...failed, ''].join('\n'));
  }
} finally {
  for (const [file, sheet] of originals) {
    await writeFile(file, sheet);
  }
}
