import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { JOBS, type Mode } from './ci-scope.ts';

const MODES = Object.keys(JOBS) as Mode[];
/** The gate's jobs beside `scope` and `verify`. */
const GATE = [...new Set(Object.values(JOBS).flat())].sort();
/** The jobs that `verify` doesn't read. */
const OUTSIDE = ['deploy', 'measurements'];

const workflow = await readFile(
  join(import.meta.dirname, '../../.github/workflows/verify.yml'),
  'utf8',
);

/** Each job's text, by its name. */
const jobs = new Map(
  workflow
    .slice(workflow.indexOf('\njobs:\n'))
    .split(/^(?= {2}[\w-]+:$)/mu)
    .slice(1)
    .map((text) => [/^ {2}([\w-]+):/u.exec(text)![1]!, text]),
);

/** Whether the job's condition lets it run in the mode. */
function runsIn(job: string, mode: Mode): boolean {
  const [, operator, named] =
    /^ {4}if: .*needs\.scope\.outputs\.mode (==|!=) '(\w+)'$/mu.exec(
      jobs.get(job)!,
    )!;

  return (operator === '==') === (named === mode);
}

/** The `verify` job's script, as the runner gets it. */
const [, script] = /^ {8}run: \|\n((?: {10}.*\n|\n)+)/mu.exec(
  jobs.get('verify')!,
)!;
const verdict = script!.replaceAll(/^ {10}/gmu, '');

/** Runs the script on the jobs' results, and resolves with its exit status. */
async function verify(
  mode: string,
  results: Readonly<Record<string, string>>,
): Promise<number> {
  const needs = Object.fromEntries(
    Object.entries(results).map(([job, result]) => [job, { result }]),
  );

  return await new Promise((resolve) => {
    execFile(
      'bash',
      ['-e', '-c', verdict],
      {
        env: {
          PATH: process.env['PATH'],
          MODE: mode,
          NEEDS: JSON.stringify(needs, null, 2),
        },
      },
      (error) => {
        resolve(error ? Number(error.code) : 0);
      },
    );
  });
}

/** The results of a run in which every job is as the mode says. */
function resultsOf(mode: Mode): Readonly<Record<string, string>> {
  return Object.fromEntries([
    ['scope', 'success'],
    ...GATE.map((job) => [
      job,
      JOBS[mode].includes(job) ? 'success' : 'skipped',
    ]),
  ]) as Readonly<Record<string, string>>;
}

describe('verify.yml', () => {
  it('should have every job of the gate, and no other job but the ones outside it', () => {
    expect([...jobs.keys()].sort()).toEqual(
      ['scope', 'verify', ...GATE, ...OUTSIDE].sort(),
    );
  });

  it.each(MODES)('should run the jobs of the %s mode alone', (mode) => {
    expect(GATE.filter((job) => runsIn(job, mode))).toEqual(
      [...JOBS[mode]].sort(),
    );
  });

  it('should run the measurements in every mode but the reduced one', () => {
    expect(MODES.filter((mode) => runsIn('measurements', mode))).toEqual([
      'chromium',
      'full',
    ]);
  });

  it('should have the verify job need every other job of the gate', () => {
    const [, needs] = /^ {4}needs:\s*\[([^\]]*)\]/mu.exec(jobs.get('verify')!)!;

    expect(needs!.match(/[\w-]+/gu)!.sort()).toEqual(['scope', ...GATE].sort());
  });
});

describe('the verify job', () => {
  describe.each(MODES)('in the %s mode', (mode) => {
    it('should pass when every job is as the mode says', async () => {
      expect(await verify(mode, resultsOf(mode))).toBe(0);
    });

    it.each(
      ['scope', ...JOBS[mode]].flatMap((job) =>
        ['failure', 'cancelled', 'skipped'].map((result) => ({ job, result })),
      ),
    )('should fail when $job is $result', async ({ job, result }) => {
      expect(await verify(mode, { ...resultsOf(mode), [job]: result })).toBe(1);
    });

    it.each(GATE.filter((job) => !JOBS[mode].includes(job)))(
      'should fail when %s ran',
      async (job) => {
        expect(
          await verify(mode, { ...resultsOf(mode), [job]: 'success' }),
        ).toBe(1);
      },
    );
  });

  it.each(['', 'other'])(
    'should fail when scope names the mode "%s"',
    async (mode) => {
      const skipped = Object.fromEntries(GATE.map((job) => [job, 'skipped']));

      expect(await verify(mode, { ...skipped, scope: 'success' })).toBe(1);
      expect(await verify(mode, resultsOf('full'))).toBe(1);
    },
  );
});
