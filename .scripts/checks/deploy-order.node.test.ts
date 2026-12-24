import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';
import type { Api } from './ci-scope.ts';
import { findNewerServed } from './deploy-order.ts';
import recorded from './fixtures/deploy-order.json' with { type: 'json' };

const REPOSITORY = 'owner/repo';

/** A deployment's states, the newest first, as the API lists its statuses. */
type Deployment = Readonly<{ sha: string; states: readonly string[] }>;

const SERVED = ['success', 'in_progress', 'queued', 'waiting'];
const SERVED_BEFORE = ['inactive', ...SERVED];
const FAILED = ['failure', 'in_progress', 'queued', 'waiting'];
const RUNNING = ['in_progress', 'queued', 'waiting'];

/**
 * An API whose `main` has the commits `main`, the oldest first, and that lists
 * `deployments`, which are in the order of their creation.
 */
function github(
  main: readonly string[],
  deployments: readonly Deployment[],
): Api {
  const newestFirst = deployments
    .map(({ sha }, id) => ({ id, sha }))
    .toReversed();

  const answer = (path: string): unknown => {
    const { pathname, searchParams } = new URL(path, 'https://example.test');
    const size = Number(searchParams.get('per_page'));
    const start = (Number(searchParams.get('page')) - 1) * size;
    const head = /\/compare\/(\w+)\.\.\.main$/u.exec(pathname)?.[1];

    if (head) {
      const newer = main.slice(main.indexOf(head) + 1);
      return {
        commits: newer.slice(start, start + size).map((sha) => ({ sha })),
      };
    }

    if (pathname === `/repos/${REPOSITORY}/deployments`) {
      expect(searchParams.get('environment')).toBe('github-pages');
      return newestFirst.slice(start, start + size);
    }

    const id = Number(/\/deployments\/(\d+)\/statuses$/u.exec(pathname)?.[1]);
    return deployments[id]!.states.map((state) => ({ state }));
  };

  return async (path) => await Promise.resolve(answer(path));
}

const find = async (head: string, api: Api): Promise<string | null> =>
  await findNewerServed({ head, repository: REPOSITORY, api });

/** `api`, which refuses every path that holds `part`. */
function refusing(api: Api, part: string): Api {
  return async (path) =>
    path.includes(part)
      ? await Promise.reject(new Error('HTTP 403'))
      : await api(path);
}

describe('findNewerServed', () => {
  // The fixture is 100 deployments in a row, by the time at which Pages served
  // each, and their commits in the order of `main`.
  it('#1060: should hold back only the five older commits of the recorded deployments', async () => {
    const deployments: Deployment[] = [];
    const heldBack: Array<readonly [string, string]> = [];

    for (const sha of recorded.published) {
      // Each decision reads what the earlier ones published.
      // oxlint-disable-next-line no-await-in-loop
      const newer = await find(sha, github(recorded.main, deployments));

      if (newer) {
        heldBack.push([sha, newer]);
      }

      // A job that holds its commit back succeeds, so its deployment does too.
      const previous = deployments.pop();
      if (previous) {
        deployments.push({ ...previous, states: SERVED_BEFORE });
      }
      deployments.push({ sha, states: SERVED });
    }

    expect(heldBack).toEqual([
      ['55e55d362', '94d4270e2'],
      ['0069e561f', 'a6a375170'],
      ['668916fca', '9f9e94be3'],
      ['46329d5ca', 'a260ad349'],
      ['23c7d4e1b', '2461bf4ea'],
    ]);
  });

  it('should hold back an older commit after another one was held back', async () => {
    const api = github(
      ['oldest', 'older', 'newer'],
      [
        { sha: 'newer', states: SERVED_BEFORE },
        { sha: 'older', states: SERVED },
      ],
    );

    expect(await find('oldest', api)).toBe('newer');
  });

  it('should hold back a commit between the served one and one that was held back', async () => {
    const api = github(
      ['oldest', 'older', 'newer'],
      [
        { sha: 'newer', states: SERVED_BEFORE },
        { sha: 'oldest', states: SERVED },
      ],
    );

    expect(await find('older', api)).toBe('newer');
  });

  it('should hold back a commit whose newer one is past the first page of deployments', async () => {
    const api = github(
      ['older', 'newer'],
      [
        { sha: 'newer', states: SERVED_BEFORE },
        ...Array.from({ length: 100 }, () => ({
          sha: 'older',
          states: FAILED,
        })),
      ],
    );

    expect(await find('older', api)).toBe('newer');
  });

  it('should hold back a commit whose newer one is past the first page of commits', async () => {
    const between = Array.from({ length: 100 }, (_, index) => `c${index}`);
    const api = github(
      ['older', ...between, 'newer'],
      [{ sha: 'newer', states: SERVED }],
    );

    expect(await find('older', api)).toBe('newer');
  });

  it('should publish a newer commit after an older one', async () => {
    const api = github(['older', 'newer'], [{ sha: 'older', states: SERVED }]);

    expect(await find('newer', api)).toBeNull();
  });

  it('should publish the same commit twice', async () => {
    const api = github(
      ['older', 'commit'],
      [{ sha: 'commit', states: SERVED }],
    );

    expect(await find('commit', api)).toBeNull();
  });

  it.each([
    ['failed', FAILED],
    ['is still running', RUNNING],
  ])(
    'should publish an older commit whose newer deployment %s',
    async (_, states) => {
      const api = github(['older', 'newer'], [{ sha: 'newer', states }]);

      expect(await find('older', api)).toBeNull();
    },
  );

  it('should publish an older commit whose newer one has no deployment', async () => {
    expect(await find('older', github(['older', 'newer'], []))).toBeNull();
  });

  it('should publish a commit after a deployment that is not in the history of main', async () => {
    const api = github(['commit'], [{ sha: 'elsewhere', states: SERVED }]);

    expect(await find('commit', api)).toBeNull();
  });

  it.each([
    ['the newer commits of main', '/compare/'],
    ['the deployments', '/deployments?'],
    ['the statuses of a newer deployment', '/statuses'],
  ])('should reject when %s can not be read', async (_, part) => {
    const api = github(['older', 'newer'], [{ sha: 'newer', states: SERVED }]);

    await expect(find('older', refusing(api, part))).rejects.toThrow(
      'HTTP 403',
    );
  });
});

describe('deploy-order.ts', () => {
  const SCRIPT = fileURLToPath(new URL('./deploy-order.ts', import.meta.url));
  let root: string;

  const run = async (
    cwd: string,
    command: string,
    args: readonly string[],
    env: Readonly<Record<string, string>> = {},
  ): Promise<string> =>
    await new Promise((resolve, reject) => {
      execFile(
        command,
        [...args],
        { cwd, env: { ...process.env, ...SCRATCH_GIT_ENV, ...env } },
        (error, stdout) => {
          if (error) {
            reject(new Error(`${command} failed`, { cause: error }));
          } else {
            resolve(stdout.trim());
          }
        },
      );
    });

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'deploy-order-'));
  });

  afterEach(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it('#1060: should hold back a commit in the checkout that actions/checkout leaves once main has moved on', async () => {
    const origin = join(root, 'origin');
    const checkout = join(root, 'checkout');
    const bin = join(root, 'bin');
    const output = join(root, 'output');
    await Promise.all(
      [origin, checkout, bin].map(async (path) => await mkdir(path)),
    );

    await run(origin, 'git', ['init', '-q', '-b', 'main']);
    await run(origin, 'git', ['config', 'user.email', 'test@example.test']);
    await run(origin, 'git', ['config', 'user.name', 'test']);
    await run(origin, 'git', ['commit', '-q', '--allow-empty', '-m', 'older']);
    const older = await run(origin, 'git', ['rev-parse', 'HEAD']);
    await run(origin, 'git', ['commit', '-q', '--allow-empty', '-m', 'newer']);
    const newer = await run(origin, 'git', ['rev-parse', 'HEAD']);

    // The action's two fetches with a depth of 0: every branch, and then
    // `origin/main` again at the run's own commit, because it differs from it.
    await run(checkout, 'git', ['init', '-q']);
    await run(checkout, 'git', ['remote', 'add', 'origin', origin]);
    await run(checkout, 'git', [
      'fetch',
      '-q',
      '--prune',
      'origin',
      '+refs/heads/*:refs/remotes/origin/*',
      '+refs/tags/*:refs/tags/*',
    ]);
    await run(checkout, 'git', [
      'fetch',
      '-q',
      '--no-tags',
      '--prune',
      'origin',
      `+${older}:refs/remotes/origin/main`,
    ]);

    // A `gh` that answers as GitHub does: `main` is at the newer commit, and
    // Pages has served it.
    await writeFile(
      join(bin, 'gh'),
      `#!/usr/bin/env node
const path = process.argv[3];
const answers = [
  ['/compare/${older}...main?', { commits: [{ sha: '${newer}' }] }],
  ['/deployments?', [{ id: 1, sha: '${newer}' }]],
  ['/deployments/1/statuses?', [{ state: 'success' }]],
];
console.log(JSON.stringify(answers.find(([part]) => path.includes(part))[1]));
`,
      { mode: 0o755 },
    );

    await run(checkout, process.execPath, [SCRIPT], {
      PATH: `${bin}${delimiter}${process.env['PATH']}`,
      GITHUB_SHA: older,
      GITHUB_REPOSITORY: REPOSITORY,
      GITHUB_OUTPUT: output,
      GITHUB_STEP_SUMMARY: join(root, 'summary'),
    });

    expect(await readFile(output, 'utf8')).toBe('publish=false\n');
    expect(await readFile(join(root, 'summary'), 'utf8')).toContain(newer);
  });
});
