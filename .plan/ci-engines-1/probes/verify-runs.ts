/**
 * What `verify`'s runs cost by event and by job, and which failed only in
 * Firefox or WebKit. It reads the last attempt of each run that GitHub's API
 * lists for the period, through `gh`.
 *
 * `node .plan/ci-engines-1/probes/verify-runs.ts <since> <until>`, in ISO 8601.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

type Run = Readonly<{
  id: number;
  event: string;
  head_sha: string;
  head_branch: string;
  conclusion: string | null;
  created_at: string;
  updated_at: string;
}>;

type Job = Readonly<{
  name: string;
  conclusion: string | null;
  started_at: string;
  completed_at: string | null;
}>;

const ENGINES: ReadonlySet<string> = new Set(['firefox', 'webkit']);
const EVENTS = ['pull_request', 'merge_group', 'push', 'workflow_dispatch'];
const ACTIONS = 'repos/ausginer/material-x/actions';
const PARALLEL = 12;

const exec = promisify(execFile);

async function api<T>(path: string): Promise<T> {
  const { stdout } = await exec('gh', ['api', path], {
    maxBuffer: 64 * 1024 * 1024,
  });
  return JSON.parse(stdout) as T;
}

const [since, until] = process.argv.slice(2);

if (!since || !until) {
  throw new Error('usage: verify-runs.ts <since> <until>');
}

const runs: Run[] = [];

for (const event of EVENTS) {
  for (let page = 1; ; page += 1) {
    const { workflow_runs: listed } = await api<{ workflow_runs: Run[] }>(
      `${ACTIONS}/workflows/verify.yml/runs?event=${event}&created=${since}..${until}&per_page=100&page=${page}`,
    );
    runs.push(...listed);

    if (listed.length < 100) {
      break;
    }
  }
}

const jobs = new Map<number, readonly Job[]>();
const queue = [...runs];

await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let run = queue.pop(); run; run = queue.pop()) {
      jobs.set(
        run.id,
        (
          await api<{ jobs: Job[] }>(
            `${ACTIONS}/runs/${run.id}/jobs?per_page=100`,
          )
        ).jobs,
      );
    }
  }),
);

const minutes = ({ conclusion, started_at: from, completed_at: to }: Job) =>
  to && conclusion !== 'skipped'
    ? Math.max(0, Date.parse(to) - Date.parse(from)) / 60_000
    : 0;
const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);

console.log(`${since} to ${until}: ${runs.length} runs of verify`);

let whole = 0;
const cost = new Map<string, number>();

for (const event of EVENTS) {
  const own = runs.filter((run) => run.event === event);
  const conclusions = Map.groupBy(own, (run) => run.conclusion ?? 'running');
  const all = own.flatMap((run) => jobs.get(run.id)!);
  const total = sum(all.map(minutes));
  const engines = sum(all.filter(({ name }) => ENGINES.has(name)).map(minutes));

  whole += total;
  cost.set(event, engines);
  console.log(
    `${event}: ${own.length} runs (${[...conclusions].map(([name, list]) => `${list.length} ${name}`).join(', ')}), ${total.toFixed(0)} minutes of jobs, ${engines.toFixed(0)} of them in firefox and webkit`,
  );
}

console.log(`all events: ${whole.toFixed(0)} minutes`);

for (const [event, engines] of cost) {
  console.log(
    `firefox and webkit on ${event}: ${((engines / whole) * 100).toFixed(1)} % of all`,
  );
}

console.log('\nfailed runs whose failed test jobs are only firefox or webkit:');

for (const run of runs) {
  if (run.conclusion !== 'failure') {
    continue;
  }

  const failed = jobs
    .get(run.id)!
    .filter(
      ({ name, conclusion }) =>
        name !== 'verify' &&
        conclusion !== 'success' &&
        conclusion !== 'skipped',
    )
    .map(({ name, conclusion }) => ({ name, conclusion }));

  if (failed.length > 0 && failed.every(({ name }) => ENGINES.has(name))) {
    console.log(
      `${run.created_at} ${run.event} ${run.id} ${run.head_branch}: ${failed.map(({ name, conclusion }) => `${name} ${conclusion}`).join(', ')}`,
    );
  }
}

const full = new Map(
  runs
    .filter(
      (run) => run.event === 'merge_group' && run.conclusion === 'success',
    )
    .map((run) => [run.head_sha, run] as const),
);
const pushes = runs.filter(
  (run) => run.event === 'push' && run.head_branch === 'main',
);
const gaps = pushes
  .flatMap((run) => {
    const pair = full.get(run.head_sha);
    return pair
      ? [(Date.parse(run.created_at) - Date.parse(pair.updated_at)) / 1000]
      : [];
  })
  .sort((a, b) => a - b);

console.log(
  `\npush runs on main: ${pushes.length}, of which ${gaps.length} have a successful merge_group run in the period on the same commit. That run's last change came ${gaps[0]} s before the push run at the least, and ${gaps[Math.floor(gaps.length / 2)]} s in the median`,
);
