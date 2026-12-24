import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';
import type { Api } from './ci-scope.ts';
import { findNewerServed } from './deploy-order.ts';
import recorded from './fixtures/deploy-order.json' with { type: 'json' };

Object.assign(process.env, SCRATCH_GIT_ENV);

const REPOSITORY = 'owner/repo';

/** A deployment's states, the newest first, as the API lists its statuses. */
type Deployment = Readonly<{ sha: string; states: readonly string[] }>;

const SERVED = ['success', 'in_progress', 'queued', 'waiting'];
const SERVED_BEFORE = ['inactive', ...SERVED];
const FAILED = ['failure', 'in_progress', 'queued', 'waiting'];
const RUNNING = ['in_progress', 'queued', 'waiting'];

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

/** Adds `count` commits to `origin/main`, and returns them, the oldest first. */
async function extendMain(count: number): Promise<readonly string[]> {
  const tree = await git('write-tree');
  const commits: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const parent = commits.at(-1);
    commits.push(
      // Each commit is the next one's parent.
      // oxlint-disable-next-line no-await-in-loop
      await git(
        'commit-tree',
        tree,
        '-m',
        `commit ${index}`,
        ...(parent ? ['-p', parent] : []),
      ),
    );
  }

  await git('update-ref', 'refs/remotes/origin/main', commits.at(-1)!);
  return commits;
}

/** An API that lists `deployments`, which are in the order of their creation. */
function pages(deployments: readonly Deployment[]): Api {
  const newestFirst = deployments
    .map(({ sha }, id) => ({ id, sha }))
    .toReversed();

  const answer = (path: string): unknown => {
    const { pathname, searchParams } = new URL(path, 'https://example.test');
    const size = Number(searchParams.get('per_page'));

    if (pathname === `/repos/${REPOSITORY}/deployments`) {
      expect(searchParams.get('environment')).toBe('github-pages');
      const start = (Number(searchParams.get('page')) - 1) * size;
      return newestFirst.slice(start, start + size);
    }

    const id = Number(/\/deployments\/(\d+)\/statuses$/u.exec(pathname)?.[1]);
    return deployments[id]!.states.map((state) => ({ state }));
  };

  return async (path) => await Promise.resolve(answer(path));
}

const find = async (head: string, api: Api): Promise<string | null> =>
  await findNewerServed({ head, repository: REPOSITORY, cwd: root, api });

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'deploy-order-'));
  await git('init', '-q', '-b', 'main');
  await git('config', 'user.email', 'test@example.test');
  await git('config', 'user.name', 'test');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('findNewerServed', () => {
  // The fixture is 100 deployments in a row, by the time at which Pages served
  // each, and their commits in the order of `main`.
  it('#1060: should hold back only the five older commits of the recorded deployments', async () => {
    const commits = await extendMain(recorded.main.length);
    const deployments: Deployment[] = [];
    const heldBack: Array<readonly [string, string]> = [];

    for (const name of recorded.published) {
      const sha = commits[recorded.main.indexOf(name)]!;
      // Each decision reads what the earlier ones published.
      // oxlint-disable-next-line no-await-in-loop
      const newer = await find(sha, pages(deployments));

      if (newer) {
        heldBack.push([name, recorded.main[commits.indexOf(newer)]!]);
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
    const [oldest, older, newer] = await extendMain(3);

    const result = await find(
      oldest!,
      pages([
        { sha: newer!, states: SERVED_BEFORE },
        { sha: older!, states: SERVED },
      ]),
    );

    expect(result).toBe(newer);
  });

  it('should hold back a commit between the served one and one that was held back', async () => {
    const [oldest, older, newer] = await extendMain(3);

    const result = await find(
      older!,
      pages([
        { sha: newer!, states: SERVED_BEFORE },
        { sha: oldest!, states: SERVED },
      ]),
    );

    expect(result).toBe(newer);
  });

  it('should hold back a commit whose newer one is past the first page of deployments', async () => {
    const [older, newer] = await extendMain(2);

    const result = await find(
      older!,
      pages([
        { sha: newer!, states: SERVED_BEFORE },
        ...Array.from({ length: 100 }, () => ({
          sha: older!,
          states: FAILED,
        })),
      ]),
    );

    expect(result).toBe(newer);
  });

  it('should publish a newer commit after an older one', async () => {
    const [older, newer] = await extendMain(2);

    const result = await find(newer!, pages([{ sha: older!, states: SERVED }]));

    expect(result).toBeNull();
  });

  it('should publish the same commit twice', async () => {
    const [, commit] = await extendMain(2);

    const result = await find(
      commit!,
      pages([{ sha: commit!, states: SERVED }]),
    );

    expect(result).toBeNull();
  });

  it.each([
    ['failed', FAILED],
    ['is still running', RUNNING],
  ])(
    'should publish an older commit whose newer deployment %s',
    async (_, states) => {
      const [older, newer] = await extendMain(2);

      const result = await find(older!, pages([{ sha: newer!, states }]));

      expect(result).toBeNull();
    },
  );

  it('should publish an older commit whose newer one has no deployment', async () => {
    const [older] = await extendMain(2);

    expect(await find(older!, pages([]))).toBeNull();
  });

  it('should publish a commit after a deployment that is not in the history of main', async () => {
    const [commit] = await extendMain(1);

    const result = await find(
      commit!,
      pages([{ sha: 'f'.repeat(40), states: SERVED }]),
    );

    expect(result).toBeNull();
  });

  it('should reject when the deployments can not be read', async () => {
    const [commit] = await extendMain(1);
    const refusing: Api = async () =>
      await Promise.reject(new Error('HTTP 403'));

    await expect(find(commit!, refusing)).rejects.toThrow('HTTP 403');
  });

  it('should reject when the statuses of a newer deployment can not be read', async () => {
    const [older, newer] = await extendMain(2);
    const api = pages([{ sha: newer!, states: SERVED }]);
    const refusing: Api = async (path) =>
      path.includes('/statuses')
        ? await Promise.reject(new Error('HTTP 403'))
        : await api(path);

    await expect(find(older!, refusing)).rejects.toThrow('HTTP 403');
  });

  it('should reject when the checkout does not hold main', async () => {
    const [commit] = await extendMain(1);
    await git('update-ref', '-d', 'refs/remotes/origin/main');

    await expect(find(commit!, pages([]))).rejects.toThrow('git rev-list');
  });
});
