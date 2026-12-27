/**
 * What a full run of `verify` tested, and how long its test jobs took. For each
 * run, it prints each test job's duration, its processor when the log has it,
 * and, for each Vitest project, the job, the test files, the tests, the skipped
 * tests, the sum of the files' times and the time on the clock between the
 * project's first and last results.
 *
 * Property 1 of #1124 compares the projects and their tests of a run with the
 * change and one without it, and property 2 reads the jobs' durations.
 *
 *     node .plan/site-jobs-1/probes/run-projects.ts <run> [<run> ...]
 */
import { execFileSync } from 'node:child_process';

const REPOSITORY = 'ausginer/material-x';
const TEST_JOB = /^(?:site-)?(?:chromium|firefox|webkit)$/u;
/** A style, with the escape character as `gh` writes it. */
const STYLE = /\^\[\[[\d;]*m/gu;
/** A file's line: the time, its mark, project, engine, path, counts and time. */
const FILE =
  /([\d:.TZ-]+Z)\s+[✓❯×↓]\s+(\S+)(?: \(\w+\))?\s+(?:TS\s+)?(\S+\.test\.tsx?)\s+\((\d+) tests?([^)]*)\)(?:\s+(\d+)\s*ms)?/u;

type Job = Readonly<{
  id: number;
  name: string;
  conclusion: string | null;
  started_at: string;
  completed_at: string;
}>;

type Project = {
  job: string;
  files: number;
  tests: number;
  skipped: number;
  ms: number;
  first: number;
  last: number;
};

function gh(...args: readonly string[]): string {
  return execFileSync('gh', args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
}

for (const run of process.argv.slice(2)) {
  const { head_sha: sha, event } = JSON.parse(
    gh('api', `repos/${REPOSITORY}/actions/runs/${run}`),
  ) as Readonly<{ head_sha: string; event: string }>;
  const { jobs } = JSON.parse(
    gh('api', `repos/${REPOSITORY}/actions/runs/${run}/jobs?per_page=100`),
  ) as Readonly<{ jobs: readonly Job[] }>;
  const projects = new Map<string, Project>();

  console.log(`run ${run}, ${event}, ${sha}`);

  for (const { id, name, conclusion, started_at, completed_at } of jobs) {
    if (!TEST_JOB.test(name) || conclusion === 'skipped') {
      continue;
    }

    const seconds = (Date.parse(completed_at) - Date.parse(started_at)) / 1000;
    const log = gh('run', 'view', '--job', String(id), '--log').replaceAll(
      STYLE,
      '',
    );
    const processor = /Model name:\s+(.+)/u.exec(log)?.[1]?.trim() ?? '-';

    console.log(`  job ${name}: ${conclusion}, ${seconds} s, ${processor}`);

    for (const line of log.split('\n')) {
      const match = FILE.exec(line);

      if (!match) {
        continue;
      }

      const [, time, project, , tests, rest, ms] = match;
      const at = Date.parse(time!);
      const entry = projects.get(project!) ?? {
        job: name,
        files: 0,
        tests: 0,
        skipped: 0,
        ms: 0,
        first: at,
        last: at,
      };

      entry.files += 1;
      entry.tests += Number(tests);
      entry.skipped += Number(/(\d+) skipped/u.exec(rest!)?.[1] ?? 0);
      entry.ms += Number(ms ?? 0);
      entry.last = at;
      projects.set(project!, entry);
    }
  }

  const row = (cells: ReadonlyArray<string | number>): string =>
    [
      String(cells[0]).padEnd(32),
      String(cells[1]).padEnd(14),
      ...cells.slice(2).map((cell) => String(cell).padStart(8)),
    ].join(' ');

  console.log(
    `  ${row(['project', 'job', 'files', 'tests', 'skipped', 'files s', 'clock s'])}`,
  );

  for (const [project, entry] of [...projects].sort(([a], [b]) =>
    a < b ? -1 : 1,
  )) {
    console.log(
      `  ${row([
        project,
        entry.job,
        entry.files,
        entry.tests,
        entry.skipped,
        Math.round(entry.ms / 1000),
        Math.round((entry.last - entry.first) / 1000),
      ])}`,
    );
  }
}
