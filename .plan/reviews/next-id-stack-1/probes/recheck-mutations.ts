/**
 * Takes the parts of #1282's repair back at e6f7bf6a5, one at a time, in a
 * scratch clone, and prints the rows of `next-id.node.test.ts` that fail. It is
 * `mutations.ts` with the check as the fourth change left it.
 *
 *     node recheck-mutations.ts <scratch clone with node_modules> <vitest config>
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [clone, config] = process.argv.slice(2);
const path = join(clone!, '.scripts/records/next-id.ts');
const original = readFileSync(path, 'utf8');

type Edit = readonly [string, string];
const ARGUMENTS: readonly Edit[] = [
  ['const highest = [\n', 'const highest = Math.max(0,\n'],
  ['].reduce((left, right) => Math.max(left, right), 0);', ');'],
];
const LIMIT: Edit = ['maxBuffer: Infinity', 'maxBuffer: 64 * 1024 * 1024'];
const STATUS: Edit = [': -1,', ': 1,'];
const guard = (to: string): Edit => [
  "if ((code !== 0 && code !== 1) || stderr !== '') {",
  `if (${to}) {`,
];

const mutations: ReadonlyArray<readonly [string, readonly Edit[]]> = [
  ['none', []],
  ['m1 the maximum is computed from arguments', ARGUMENTS],
  ['m2 the output is limited to 64 MiB', [LIMIT]],
  ['m3 a stopped git has the status 1', [STATUS]],
  [
    'm4 standard error is ignored when git grep exits 0 or 1',
    [guard('code !== 0 && code !== 1')],
  ],
  [
    'm5 only standard error is checked, not the status',
    [guard("stderr !== ''")],
  ],
  [
    "m6 git's text is left out of the message",
    [
      [
        'nothing is reserved\\n${stderr}`);\n  }\n\n  return numbers',
        'nothing is reserved`);\n  }\n\n  return numbers',
      ],
    ],
  ],
  [
    'm7 standard error counts only when git grep exits 0',
    [guard("(code !== 0 && code !== 1) || (code === 0 && stderr !== '')")],
  ],
];

try {
  for (const [name, edits] of mutations) {
    const source = edits.reduce((text, [from, to]) => {
      if (text.split(from).length !== 2) {
        throw new Error(`not found exactly once: ${from}`);
      }
      return text.replace(from, () => to);
    }, original);
    writeFileSync(path, source);
    const output = join(clone!, 'mutation-report.json');
    spawnSync(
      join(clone!, 'node_modules/.bin/vitest'),
      ['run', '--config', config!, '--reporter=json', `--outputFile=${output}`],
      { cwd: clone!, stdio: 'ignore' },
    );
    const report = JSON.parse(readFileSync(output, 'utf8')) as {
      numPassedTests: number;
      numTotalTests: number;
      testResults: Array<{
        assertionResults: Array<{
          status: string;
          title: string;
          failureMessages: string[];
        }>;
      }>;
    };
    console.log(
      `${name}: ${report.numPassedTests} of ${report.numTotalTests} pass`,
    );
    for (const row of report.testResults.flatMap(
      (file) => file.assertionResults,
    )) {
      if (row.status !== 'passed') {
        console.log(
          `  fails: ${row.title}\n    ${row.failureMessages[0]!.split('\n')[0]!.slice(0, 200)}`,
        );
      }
    }
  }
} finally {
  writeFileSync(path, original);
}
