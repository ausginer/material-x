// Writes `repo:RD-89` property 1's reading tables from the scratch workflow's
// artifacts: each job's `environment.txt` and Vitest JSON report, one
// `reading-<job>` directory per job, as `gh run download <run>` saves them.
//
//     node .plan/screenshot-aa-1/probes/tables.ts <artifacts-dir>
//
// Prints Markdown: the runners, then the unmutated jobs' table and the mutated
// jobs' table. Each cell is the row's result, and for a failure, the
// mismatched-pixel count from the comparator's message, or the message's first
// line when it has no count. Then the agreement of the unmutated jobs, as RD-89
// property 2 defines it.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

type Assertion = Readonly<{
  ancestorTitles: readonly string[];
  title: string;
  status: string;
  failureMessages: readonly string[];
}>;

type Report = Readonly<{
  testResults: ReadonlyArray<
    Readonly<{ name: string; assertionResults: readonly Assertion[] }>
  >;
}>;

type Job = Readonly<{
  environment: Readonly<Record<string, string>>;
  cells: ReadonlyMap<string, string>;
}>;

const ANSI = /\x1b\[[0-9;]*m/gu;
const dir = process.argv[2] ?? '';

function cell({ status, failureMessages }: Assertion): string {
  if (status === 'passed') {
    return 'pass';
  }

  if (status !== 'failed') {
    return status;
  }

  const message = failureMessages.join('\n').replace(ANSI, '');
  const count = /(\d+) pixels \(ratio [\d.]+\) differ/u.exec(message);

  if (count) {
    return `FAIL ${count[1]}`;
  }

  const reason = /Caused by: Error: ([^\n]+)/u.exec(message)?.[1];

  return `FAIL (${reason ?? message.split('\n')[0]})`;
}

async function readJob(name: string): Promise<Job> {
  const environment = Object.fromEntries(
    (await readFile(join(dir, name, 'environment.txt'), 'utf8'))
      .trim()
      .split('\n')
      .map((line) => {
        const at = line.indexOf('=');
        return [line.slice(0, at), line.slice(at + 1)];
      }),
  );
  const cells = new Map<string, string>();

  try {
    const report = JSON.parse(
      await readFile(join(dir, name, 'result.json'), 'utf8'),
    ) as Report;

    for (const file of report.testResults) {
      const component = /tests\/([^/]+)\//u.exec(file.name)?.[1] ?? file.name;

      for (const assertion of file.assertionResults) {
        cells.set(`${component}: ${assertion.title}`, cell(assertion));
      }
    }
  } catch {
    // A job without a report shows `no report` in each of its cells.
  }

  return { environment, cells };
}

const names = (await readdir(dir))
  .filter((name) => name.startsWith('reading-'))
  .sort();
const jobs = await Promise.all(names.map(readJob));
const unmutated = jobs.filter(
  ({ environment }) => environment['mutation'] === 'none',
);
const mutated = jobs.filter(
  ({ environment }) => environment['mutation'] !== 'none',
);
const rows = [
  ...new Set(jobs.flatMap(({ cells }) => [...cells.keys()])),
].sort();

function table(group: readonly Job[]): string {
  const header = group.map(({ environment }) => environment['job']);

  return [
    `| Row | ${header.join(' | ')} |`,
    `| --- | ${header.map(() => '---').join(' | ')} |`,
    ...rows.map(
      (row) =>
        `| ${row} | ${group.map(({ cells }) => cells.get(row) ?? 'no report').join(' | ')} |`,
    ),
  ].join('\n');
}

console.log('## Runners\n');
console.log('| Job | Mutation | includeAA | Image | Processor | Commit |');
console.log('| --- | --- | --- | --- | --- | --- |');

for (const { environment: e } of jobs) {
  console.log(
    `| ${e['job']} | ${e['mutation']} | ${e['includeAA']} | ${e['image']} | ${e['processor']} | ${e['commit']?.slice(0, 9)} |`,
  );
}

console.log('\n## Unmutated jobs, antialiased pixels counted\n');
console.log(table(unmutated));
console.log('\n## Mutated jobs\n');
console.log(table(mutated));

const disagreeing = rows.filter(
  (row) => new Set(unmutated.map(({ cells }) => cells.get(row))).size > 1,
);
const stale = rows.filter((row) => {
  const results = new Set(unmutated.map(({ cells }) => cells.get(row)));
  const [only] = results;
  return results.size === 1 && only !== 'pass';
});

console.log('\n## Agreement of the unmutated jobs\n');
console.log(`- Rows: ${rows.length}. Unmutated jobs: ${unmutated.length}.`);
console.log(
  `- Rows with one result and one count in every unmutated job that fail (stale baselines): ${stale.length ? stale.join('; ') : 'none'}.`,
);
console.log(
  `- Rows whose result or count differs between unmutated jobs: ${disagreeing.length ? disagreeing.join('; ') : 'none'}.`,
);
console.log(
  `- The reading ${disagreeing.length === 0 ? 'agrees' : "doesn't agree"}.`,
);
