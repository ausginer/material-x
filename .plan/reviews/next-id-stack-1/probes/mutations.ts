/**
 * Takes the mechanisms of #1282's repair back, one at a time and together, in a
 * scratch clone, and prints the rows of `next-id.node.test.ts` that fail.
 *
 *     node mutations.ts <scratch clone with node_modules> <vitest config>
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
const GUARD: Edit = ['if (code !== 0 && code !== 1) {', 'if (code > 1) {'];

const mutations: ReadonlyArray<readonly [string, readonly Edit[]]> = [
  ['none', []],
  ['m1 the maximum is computed from arguments', ARGUMENTS],
  ['m2 the output is limited to 64 MiB', [LIMIT]],
  ['m3 a stopped git has the status 1', [STATUS]],
  ['m4 the reading of the branches accepts a negative status', [GUARD]],
  ['m5 m2 and m3 together', [LIMIT, STATUS]],
  [
    'm6 the script as it was before the unit',
    [...ARGUMENTS, LIMIT, STATUS, GUARD],
  ],
  [
    'm7 the highest number of the branches is left out',
    [['  ...refs,\n  ...worktrees', '  ...worktrees']],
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
