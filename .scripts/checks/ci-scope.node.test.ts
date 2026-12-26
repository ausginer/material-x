import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';
import {
  type Api,
  decide,
  isEnginePath,
  isRecordPath,
  JOBS,
  type Mode,
} from './ci-scope.ts';

Object.assign(process.env, SCRATCH_GIT_ENV);

const REPOSITORY = 'owner/repo';

let root: string;

const git = async (...args: string[]): Promise<string> =>
  await new Promise((resolve, reject) => {
    execFile('git', args, { cwd: root }, (error, stdout) => {
      if (error) {
        reject(new Error(`git ${args.join(' ')} failed`, { cause: error }));
      } else {
        resolve(stdout.trim());
      }
    });
  });

/** Writes the files, commits them with the message, and returns the commit. */
async function commit(
  message: string,
  files: Readonly<Record<string, string>>,
): Promise<string> {
  await Promise.all(
    Object.entries(files).map(async ([path, text]) => {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), text);
    }),
  );
  await git('add', '-A');
  await git('commit', '-q', '--allow-empty', '-m', message);
  return await git('rev-parse', 'HEAD');
}

type Run = Readonly<{
  sha: string;
  /** The jobs' conclusions. */
  jobs?: Readonly<Record<string, string | null>>;
}>;

/**
 * What GitHub gives for a run of the mode: its jobs' conclusions, with one leg
 * of `system-deps` for each engine, and one check for a job that was skipped.
 */
function jobsOf(mode: Mode): Readonly<Record<string, string | null>> {
  return Object.fromEntries([
    ['scope', 'success'],
    ...[...JOBS.reduced, ...JOBS.full].flatMap((job) =>
      !JOBS[mode].includes(job)
        ? [[job, 'skipped']]
        : job === 'system-deps'
          ? ['chromium', 'firefox', 'webkit'].map((engine) => [
              `${job} (${engine})`,
              'success',
            ])
          : [[job, 'success']],
    ),
  ]) as Readonly<Record<string, string | null>>;
}

/** An API that has these runs. A run without jobs is a successful full one. */
function api(runs: readonly Run[]): Api {
  const answer = (path: string): unknown => {
    const query =
      /\/actions\/workflows\/verify\.yml\/runs\?(?:status=success|head_sha=(?<sha>\w+))&per_page=100$/u.exec(
        path,
      );

    if (query) {
      const sha = query.groups?.['sha'];

      return {
        workflow_runs: runs.flatMap((run, id) =>
          sha === undefined || run.sha === sha
            ? [
                {
                  id,
                  head_sha: run.sha,
                  html_url: `https://example.test/runs/${id}`,
                },
              ]
            : [],
        ),
      };
    }

    const id = Number(/\/actions\/runs\/(\d+)\/jobs/u.exec(path)?.[1]);

    return {
      jobs: Object.entries(runs[id]?.jobs ?? jobsOf('full')).map(
        ([name, conclusion]) => ({ name, conclusion }),
      ),
    };
  };

  return async (path) => await Promise.resolve(answer(path));
}

/** Decides the mode. A pull request's base branch is `target`. */
const run = async (head: string, runApi: Api, event = 'pull_request') =>
  await decide({
    event,
    head,
    target: 'target',
    repository: REPOSITORY,
    cwd: root,
    api: runApi,
  });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'ci-scope-'));
  await git('init', '-q', '-b', 'main');
  await git('config', 'user.email', 'test@example.test');
  await git('config', 'user.name', 'test');
  await git('commit', '-q', '--allow-empty', '-m', 'start');
  await git('branch', 'target');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('isRecordPath', () => {
  it('should accept a path under a root .plan directory', () => {
    expect(isRecordPath('.plan/ci-speed-1/report.json')).toBe(true);
  });

  it('should accept a path under a package .plan directory', () => {
    expect(isRecordPath('packages/drag/.plan/00-index.md')).toBe(true);
    expect(isRecordPath('packages/drag/.plan/measurements/run.ts')).toBe(true);
  });

  it('should accept a .md file anywhere', () => {
    expect(isRecordPath('packages/core/README.md')).toBe(true);
  });

  it('should refuse a .mdx file', () => {
    expect(isRecordPath('.storybook/docs/Intro.mdx')).toBe(false);
  });

  it('should refuse a source file', () => {
    expect(isRecordPath('packages/drag/src/plan.ts')).toBe(false);
  });

  it('should refuse a file named .plan', () => {
    expect(isRecordPath('packages/drag/.plan')).toBe(false);
  });
});

describe('isEnginePath', () => {
  it.each([
    '.github/workflows/verify.yml',
    '.github/actions/browser/key.sh',
    'vitest.config.ts',
    'packages/material-x/vitest.config.ts',
    '.scripts/vitest/vitest-config.ts',
    'package-lock.json',
    '.scripts/checks/ci-scope.ts',
  ])('should accept %s', (path) => {
    expect(isEnginePath(path)).toBe(true);
  });

  it.each([
    'packages/material-x/src/button/button.ts',
    'packages/material-x/.github/a.yml',
    'packages/material-x/package-lock.json',
    'packages/material-x/tests/vitest.config.ts',
    'package.json',
    '.scripts/checks/ci-scope.node.test.ts',
  ])('should refuse %s', (path) => {
    expect(isEnginePath(path)).toBe(false);
  });
});

describe('decide', () => {
  it('should reduce a marked commit that changes only records since the verified one', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] drag: changed plan', {
      'packages/drag/.plan/00-index.md': 'x',
      '.plan/checks/reading.txt': 'y',
      'README.md': 'z',
    });

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('reduced');
    expect(decision.base?.sha).toBe(base);
  });

  it('should not reduce a marked commit when the range changes a .mdx file', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] docs', { '.storybook/Intro.mdx': 'x' });

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
    expect(decision.paths).toEqual(['.storybook/Intro.mdx']);
  });

  it('should count both paths of a rename out of .plan', async () => {
    await commit('plan', { '.plan/probe.ts': 'export {};\n' });
    const base = await git('rev-parse', 'HEAD');
    await git('mv', '.plan/probe.ts', 'probe.ts');
    const head = await commit('[noci] move', {});

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
    expect(decision.paths).toEqual(['probe.ts']);
  });

  it('should count the source path of a rename into .plan', async () => {
    await commit('src', { 'src/probe.ts': 'export {};\n' });
    const base = await git('rev-parse', 'HEAD');
    await mkdir(join(root, '.plan'));
    await git('mv', 'src/probe.ts', '.plan/probe.ts');
    const head = await commit('[noci] move', {});

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
    expect(decision.paths).toEqual(['src/probe.ts']);
  });

  it('should count every path a merge commit brings', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    await git('checkout', '-q', '-b', 'side');
    await commit('side', { 'src/b.ts': '2' });
    await git('checkout', '-q', 'main');
    await commit('plan', { '.plan/a.md': 'x' });
    await git('merge', '-q', '--no-ff', '-m', '[noci] merge side', 'side');
    const head = await git('rev-parse', 'HEAD');

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
    expect(decision.paths).toEqual(['src/b.ts']);
  });

  it('should reduce an empty range', async () => {
    const head = await commit('[noci] verified already', { 'src/a.ts': '1' });

    const decision = await run(head, api([{ sha: head }]));

    expect(decision.mode).toBe('reduced');
    expect(decision.base?.sha).toBe(head);
  });

  it('should not reduce a commit without the marker', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('drag: changed plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
    expect(decision.base).toBeNull();
  });

  it('should not read [no ci] with a space as the marker', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[no ci] drag: changed plan', {
      '.plan/a.md': 'x',
    });

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('chromium');
  });

  it('should not reduce a run when no verified commit exists', async () => {
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('chromium');
    expect(decision.reason).toContain('no verified ancestor');
  });

  it.each(JOBS.chromium)(
    'should not count a run without a success of the job %s for a pull request',
    async (job) => {
      const base = await commit('src', { 'src/a.ts': '1' });
      const head = await commit('[noci] plan', { '.plan/a.md': 'x' });
      const jobs = Object.fromEntries(
        Object.entries(jobsOf('full')).filter(
          ([name]) => !name.startsWith(job),
        ),
      );

      const decision = await run(head, api([{ sha: base, jobs }]));

      expect(decision.mode).toBe('chromium');
      expect(decision.base).toBeNull();
    },
  );

  it('should not count a run in which one leg of a matrix job failed', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });
    const jobs = { ...jobsOf('full'), 'system-deps (webkit)': 'failure' };

    const decision = await run(head, api([{ sha: base, jobs }]));

    expect(decision.mode).toBe('chromium');
  });

  it('should not count a reduced run', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(
      head,
      api([{ sha: base, jobs: jobsOf('reduced') }]),
    );

    expect(decision.mode).toBe('chromium');
    expect(decision.base).toBeNull();
  });

  it('should reduce a marked pull request after a run in chromium mode', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(
      head,
      api([{ sha: base, jobs: jobsOf('chromium') }]),
    );

    expect(decision.mode).toBe('reduced');
    expect(decision.base?.sha).toBe(base);
  });

  it.each(['merge_group', 'push'])(
    'should keep a marked %s run full after a run in chromium mode',
    async (event) => {
      const base = await commit('src', { 'src/a.ts': '1' });
      const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

      const decision = await run(
        head,
        api([{ sha: base, jobs: jobsOf('chromium') }]),
        event,
      );

      expect(decision.mode).toBe('full');
      expect(decision.base).toBeNull();
    },
  );

  it('should keep a run full when the API fails', async () => {
    await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });
    const failing: Api = async () =>
      await Promise.reject(new Error('HTTP 502'));

    const decision = await run(head, failing);

    expect(decision.mode).toBe('full');
    expect(decision.reason).toContain('HTTP 502');
  });

  it('should not take a verified commit that is not an ancestor as B', async () => {
    await commit('src', { 'src/a.ts': '1' });
    await git('checkout', '-q', '-b', 'side');
    const side = await commit('side', { 'src/b.ts': '2' });
    await git('checkout', '-q', 'main');
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(
      head,
      api([{ sha: side }, { sha: 'f'.repeat(40) }]),
    );

    expect(decision.mode).toBe('chromium');
    expect(decision.base).toBeNull();
  });

  it('should take the verified ancestor nearest the head as B', async () => {
    const older = await commit('src', { 'src/a.ts': '1' });
    const newer = await commit('src again', { 'src/a.ts': '2' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: older }, { sha: newer }]));

    expect(decision.mode).toBe('reduced');
    expect(decision.base?.sha).toBe(newer);
  });

  it('should keep a workflow_dispatch run full', async () => {
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: head }]), 'workflow_dispatch');

    expect(decision.mode).toBe('full');
  });

  it('should reduce a merge_group run whose commit is marked and changes only records', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: base }]), 'merge_group');

    expect(decision.mode).toBe('reduced');
  });

  it('should keep a merge_group run full when its commit carries no marker', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('Merge pull request', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: base }]), 'merge_group');

    expect(decision.mode).toBe('full');
  });

  it('should reduce a marked push run after a full run', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: base }]), 'push');

    expect(decision.mode).toBe('reduced');
  });

  it.each([
    '.github/actions/browser/action.yml',
    'vitest.config.ts',
    'packages/core/vitest.config.ts',
    '.scripts/vitest/vitest-config.ts',
    'package-lock.json',
    '.scripts/checks/ci-scope.ts',
  ])('should keep a pull request that changes %s full', async (path) => {
    await commit('engines', { [path]: '1' });
    const head = await commit('src', { 'src/a.ts': '1' });

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('full');
    expect(decision.paths).toEqual([path]);
  });

  it('should keep a pull request full that moves a file out of .github', async () => {
    await commit('ci', { '.github/probe.ts': 'export {};\n' });
    await git('branch', '-f', 'target');
    await git('mv', '.github/probe.ts', 'probe.ts');
    const head = await commit('move', {});

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('full');
    expect(decision.paths).toEqual(['.github/probe.ts']);
  });

  it('should reduce a marked pull request that also changes an engine path', async () => {
    const base = await commit('ci', { '.github/a.yml': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(head, api([{ sha: base }]));

    expect(decision.mode).toBe('reduced');
  });

  it('should give a pull request that changes other source the chromium mode', async () => {
    const head = await commit('src', { 'src/a.ts': '1' });

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('chromium');
  });

  it('should not count what the base branch changed since the pull request left it', async () => {
    const head = await commit('src', { 'src/a.ts': '1' });
    await git('checkout', '-q', 'target');
    await commit('ci', { '.github/a.yml': '1' });

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('chromium');
  });

  it("should not count the base branch's changes that the pull request merged", async () => {
    await commit('src', { 'src/a.ts': '1' });
    await git('checkout', '-q', 'target');
    await commit('ci', { '.github/a.yml': '1' });
    await git('checkout', '-q', 'main');
    await git('merge', '-q', '--no-ff', '-m', 'merge target', 'target');
    const head = await git('rev-parse', 'HEAD');

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('chromium');
  });

  it("should keep a pull request full when its base branch can't be read", async () => {
    const head = await commit('src', { 'src/a.ts': '1' });
    await git('branch', '-D', 'target');

    const decision = await run(head, api([]));

    expect(decision.mode).toBe('full');
    expect(decision.reason).toContain("can't be read");
  });

  it('should give a push run the chromium mode when its commit has a full run', async () => {
    const head = await commit('src', { 'src/a.ts': '1' });

    const decision = await run(
      head,
      api([
        // The push run itself.
        { sha: head, jobs: { scope: null } },
        { sha: head },
      ]),
      'push',
    );

    expect(decision.mode).toBe('chromium');
    expect(decision.base?.url).toBe('https://example.test/runs/1');
  });

  it('should reduce a marked push run when its commit has a full run', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('[noci] plan', { '.plan/a.md': 'x' });

    const decision = await run(
      head,
      api([{ sha: head }, { sha: base }]),
      'push',
    );

    expect(decision.mode).toBe('reduced');
  });

  it('should keep a push run full when only another commit has a full run', async () => {
    const base = await commit('src', { 'src/a.ts': '1' });
    const head = await commit('src again', { 'src/a.ts': '2' });

    const decision = await run(head, api([{ sha: base }]), 'push');

    expect(decision.mode).toBe('full');
  });

  it.each(JOBS.full)(
    "should keep a push run full when the job %s of its commit's run didn't succeed",
    async (job) => {
      const head = await commit('src', { 'src/a.ts': '1' });
      const jobs = Object.fromEntries(
        Object.entries(jobsOf('full')).map(([name, conclusion]) => [
          name,
          name.startsWith(job) ? 'failure' : conclusion,
        ]),
      );

      const decision = await run(head, api([{ sha: head, jobs }]), 'push');

      expect(decision.mode).toBe('full');
    },
  );

  it('should keep a push run full when the API fails', async () => {
    const head = await commit('src', { 'src/a.ts': '1' });

    const decision = await run(
      head,
      async () => await Promise.reject(new Error('HTTP 502')),
      'push',
    );

    expect(decision.mode).toBe('full');
    expect(decision.reason).toContain('HTTP 502');
  });

  it("should keep a run full when the head's message can't be read", async () => {
    const decision = await run('f'.repeat(40), api([]));

    expect(decision.mode).toBe('full');
  });
});
