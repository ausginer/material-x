/**
 * The witnesses of #831. Run it from packages/site:
 *
 *   node ../../.plan/picker-waits-1/probes/witnesses.ts
 *
 * It runs the six rows in Chromium, Firefox and WebKit:
 *
 * - as they are, and in two copies in which each page sends one request at
 *   its DOMContentLoaded that never gets an answer: one copy with the rows'
 *   wait, and one with the wait for networkidle that they had before;
 * - against each mutation of the site's source.
 *
 * Each run builds the site. The script restores the source and removes the
 * copies at its end.
 */
import { execFile } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROWS = 'tests/rows/picker.node.test.ts';
const HELD = 'tests/rows/witness-held.node.test.ts';
const HELD_BEFORE = 'tests/rows/witness-held-before.node.test.ts';
const TITLES =
  'PK2: nothing before use.*should (request neither|leave the picker)|HM9: ';
const WAIT = 'await waitForEarlyLoads(page);';
const GOTO = '  await page.goto(`${server.url}${path}`);\n';
const HOLD = `  await page.route('**/held', () => {});
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      void fetch('held').catch(() => {});
    });
  });
`;

type Mutation = Readonly<{ name: string; file: string; code: string }>;

const CHROME = 'src/chrome/chrome.ts';
const HOME = 'src/home/home-entry.ts';
const MUTATIONS: readonly Mutation[] = [
  {
    name: "the picker's module imported at the top of chrome.ts",
    file: CHROME,
    code: "import '../picker/picker.ts';\n",
  },
  {
    name: "the picker's module imported at the top of Home's entry",
    file: HOME,
    code: "import '../picker/picker.ts';\n",
  },
  {
    name: "Home's entry imports the picker's module 200 ms after the page's elements are defined",
    file: HOME,
    // The build's snapshot runs the page too, and refuses the import's links.
    code: `const importLate = () => {
  if (document.querySelector(':not(:defined)')) {
    requestAnimationFrame(importLate);
  } else {
    setTimeout(() => {
      void import('../picker/picker.ts');
    }, 200);
  }
};
if (!('__mxSnapshot' in window)) {
  importLate();
}
`,
  },
];

type Report = Readonly<{
  testResults: ReadonlyArray<
    Readonly<{
      name: string;
      message: string;
      assertionResults: ReadonlyArray<
        Readonly<{
          title: string;
          status: string;
          duration?: number;
          failureMessages: readonly string[];
        }>
      >;
    }>
  >;
}>;

/** Replaces the one match of `from`. */
function replaceOne(text: string, from: string, to: string): string {
  if (text.split(from).length !== 2) {
    throw new Error('not one match: ' + from);
  }

  return text.replace(from, () => to);
}

async function run(engine: string, files: readonly string[]): Promise<void> {
  const output = join(tmpdir(), 'picker-waits-' + process.pid + '.json');
  const log = await new Promise<string>((resolve) => {
    execFile(
      'aube',
      [
        'exec',
        'vitest',
        'run',
        '-c',
        'vitest.config.ts',
        '--reporter=default',
        '--reporter=json',
        '--outputFile=' + output,
        '-t',
        TITLES,
        ...files,
      ],
      {
        env: { ...process.env, MX_TEST_ENGINES: engine, NO_COLOR: '1' },
        maxBuffer: 2 ** 28,
      },
      (_, stdout, stderr) => resolve(stdout + stderr),
    );
  });
  const text = await readFile(output, 'utf8').catch(() => {
    throw new Error(log);
  });
  await rm(output);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const { testResults } = JSON.parse(text) as Report;

  for (const file of files) {
    const result = testResults.find(({ name }) => name.endsWith(file))!;
    const rows = result.assertionResults.filter(
      ({ status }) => status === 'passed' || status === 'failed',
    );
    console.log(engine + ', ' + file + ': ' + rows.length + ' rows ran');

    if (rows.length !== 6) {
      throw new Error(log);
    }

    for (const { title, status, duration, failureMessages } of rows) {
      console.log(
        '  ' + status + ' ' + Math.round(duration ?? 0) + ' ms  ' + title,
      );

      for (const message of failureMessages) {
        const lines = message.split('\n');
        const at = lines.find((line) => line.includes('/tests/rows/'));
        console.log(
          '    ' +
            lines[0]! +
            (at ? ' |' + at.replace(/^.*\/tests\/rows\//u, ' ') : ''),
        );
      }
    }
  }
}

const ENGINES = ['chromium', 'firefox', 'webkit'];
const rows = await readFile(ROWS, 'utf8');
const held = replaceOne(rows, GOTO, HOLD + GOTO);

try {
  await writeFile(HELD, held);
  await writeFile(
    HELD_BEFORE,
    held.replaceAll(WAIT, "await page.waitForLoadState('networkidle');"),
  );
  console.log('== no mutation');

  for (const engine of ENGINES) {
    // oxlint-disable-next-line no-await-in-loop -- one engine at a time
    await run(engine, [ROWS, HELD, HELD_BEFORE]);
  }
} finally {
  await rm(HELD, { force: true });
  await rm(HELD_BEFORE, { force: true });
}

for (const { name, file, code } of MUTATIONS) {
  // oxlint-disable-next-line no-await-in-loop -- one mutation at a time
  const source = await readFile(file, 'utf8');

  try {
    console.log('== mutation: ' + name);
    // An import goes before the first one, and other code at the end.
    const first = code.startsWith('import ') ? source.search(/^import /mu) : -1;
    const at = first === -1 ? source.length : first;
    // oxlint-disable-next-line no-await-in-loop -- one mutation at a time
    await writeFile(file, source.slice(0, at) + code + source.slice(at));

    for (const engine of ENGINES) {
      // oxlint-disable-next-line no-await-in-loop -- one engine at a time
      await run(engine, [ROWS]);
    }
  } finally {
    // oxlint-disable-next-line no-await-in-loop -- one mutation at a time
    await writeFile(file, source);
  }
}
