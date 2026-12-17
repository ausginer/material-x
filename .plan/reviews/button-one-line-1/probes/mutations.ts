/**
 * Runs the affected files of #294 in one engine, unmutated and against each
 * mutation of the two sheets, and prints the titles of the rows that fail.
 * Run it from `packages/material-x`, with the engine as its argument:
 * `node ../../.plan/reviews/button-one-line-1/probes/mutations.ts firefox`.
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const BUTTON = 'src/button/styles/default/main.styles.css';
const ITEM = 'src/list/styles/item/main.styles.css';

const FILES = [
  'tests/button/button-label-breaks.browser.test.ts',
  'tests/button/icon-button-width.browser.test.ts',
  'tests/list/list-item-overflow.spec.browser.test.ts',
  'tests/list/list-item-actions.browser.test.ts',
];

type Change = readonly [file: string, from: string, to: string];

const NO_NOWRAP: Change = [BUTTON, '  white-space: nowrap;\n', ''];
const NO_BUTTON_MIN: Change = [BUTTON, '  min-inline-size: min-content;\n', ''];
const NO_ACTIONS_MIN: Change = [
  ITEM,
  '  flex: 0 0 auto;\n  min-inline-size: min-content;\n',
  '  flex: 0 0 auto;\n',
];

const MUTATIONS: ReadonlyArray<readonly [string, readonly Change[]]> = [
  ['before the repair', [NO_NOWRAP, NO_BUTTON_MIN, NO_ACTIONS_MIN]],
  ['m1: no nowrap on the button', [NO_NOWRAP]],
  ['m2: no minimum width on the button', [NO_BUTTON_MIN]],
  ['m3: no minimum width on the actions slot', [NO_ACTIONS_MIN]],
  [
    'm4: overflow-wrap inherited by the button',
    [[BUTTON, '  overflow-wrap: normal;\n', '']],
  ],
  [
    "m5: a page can't let the label break",
    [
      [
        BUTTON,
        '  white-space: nowrap;\n',
        '  white-space: nowrap !important;\n',
      ],
    ],
  ],
  [
    'm6: no height cap on the button',
    [[BUTTON, '  max-block-size: var(--_height);\n', '']],
  ],
  [
    'm7: no maximum on the actions slot',
    [
      [
        ITEM,
        '  max-inline-size: 50%;\n  align-content: center;\n  margin-inline: ',
        '  align-content: center;\n  margin-inline: ',
      ],
    ],
  ],
  [
    'm8: the trail slot narrower than its content',
    [
      [
        ITEM,
        '  flex: 0 1000 auto;\n  min-inline-size: min-content;\n',
        '  flex: 0 1000 auto;\n  min-inline-size: 0;\n',
      ],
    ],
  ],
];

const engine = process.argv[2]!;

async function run(files: readonly string[]): Promise<string> {
  return await new Promise((resolve) => {
    execFile(
      'aube',
      ['exec', 'just', 'test', ...files],
      {
        env: { ...process.env, MX_TEST_ENGINES: engine, NO_COLOR: '1' },
        maxBuffer: 2 ** 28,
      },
      (_, stdout) => {
        resolve(stdout);
      },
    );
  });
}

function report(name: string, output: string): void {
  const failed = output
    .split('\n')
    .filter(
      (line) => /^\s+(?:❯ (?!\|)|×)/u.test(line) && !/:\d+:\d+$/u.test(line),
    )
    .map((line) => line.replace(/ \d+ms$/u, '').trimEnd());
  const summary = /^\s+Tests .*$/mu.exec(output)?.[0].trim();
  console.log(
    ['## ' + name, summary ?? output.slice(-2000), ...failed, ''].join('\n'),
  );
}

const originals = new Map<string, string>();

for (const path of [BUTTON, ITEM]) {
  originals.set(path, await readFile(path, 'utf8'));
}

console.log('Engine: ' + engine + '\n');

if (process.argv[3] !== 'mutations') {
  report('unmutated', await run(FILES));
}

try {
  for (const [name, changes] of MUTATIONS) {
    const sheets = new Map(originals);

    for (const [path, from, to] of changes) {
      const sheet = sheets.get(path)!;

      if (sheet.split(from).length !== 2) {
        throw new Error(
          name + ': ' + JSON.stringify(from) + " isn't in " + path + ' once',
        );
      }

      sheets.set(
        path,
        sheet.replace(from, () => to),
      );
    }

    for (const [path, sheet] of sheets) {
      await writeFile(path, sheet);
    }

    report(name, await run(FILES));
  }
} finally {
  for (const [path, sheet] of originals) {
    await writeFile(path, sheet);
  }
}
