/**
 * `.scripts/next-id.sh`, driven through the shell wrapper in fixture
 * repositories, each with a bare `origin`. A fixture holds copies of the scripts,
 * so its runs read and write its own ledger and never this repository's.
 */
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';

Object.assign(process.env, SCRATCH_GIT_ENV);

type Result = Readonly<{ code: number; out: string; err: string }>;

const REPOSITORY = resolve(import.meta.dirname, '../..');

const IDENTITY = {
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};

const git = async (cwd: string, args: readonly string[]): Promise<string> =>
  await new Promise((done, reject) => {
    execFile(
      'git',
      ['-c', 'commit.gpgsign=false', ...args],
      { cwd, env: { ...process.env, ...IDENTITY } },
      (error: Error | null, stdout: string) => {
        if (error) {
          reject(error);
        } else {
          done(stdout);
        }
      },
    );
  });

const run = async (
  cwd: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
  timeout = 0,
): Promise<Result> =>
  await new Promise<Result>((done) => {
    execFile(
      join(cwd, '.scripts/next-id.sh'),
      [...args],
      { cwd, env: { ...process.env, ...env }, timeout },
      (error, stdout, stderr) => {
        done({
          code: (error as Readonly<{ code?: number }> | null)?.code ?? 0,
          out: stdout,
          err: stderr,
        });
      },
    );
  });

const write = async (
  root: string,
  files: Readonly<Record<string, string>>,
): Promise<void> => {
  await Promise.all(
    Object.entries(files).map(async ([path, source]) => {
      await mkdir(join(root, path, '..'), { recursive: true });
      await writeFile(join(root, path), source);
    }),
  );
};

const commit = async (
  root: string,
  files: Readonly<Record<string, string>>,
  message: string,
): Promise<void> => {
  await write(root, files);
  await git(root, ['add', '.']);
  await git(root, ['commit', '-q', '-m', message]);
};

const commonDir = async (main: string): Promise<string> =>
  (
    await git(main, ['rev-parse', '--path-format=absolute', '--git-common-dir'])
  ).trim();

const ledger = async (main: string): Promise<string> => {
  const common = await commonDir(main);

  try {
    return await readFile(join(common, 'record-ids'), 'utf8');
  } catch {
    return '';
  }
};

type Fixture = Readonly<{ base: string; main: string; origin: string }>;

const fixtures: string[] = [];

afterAll(async () => {
  await Promise.all(
    fixtures.map(
      async (base) => await rm(base, { recursive: true, force: true }),
    ),
  );
});

/** Whether another process holds `path`'s `flock(1)` lock. */
const locked = async (path: string): Promise<boolean> =>
  await new Promise((done) => {
    execFile('flock', ['--nonblock', path, 'true'], (error) => {
      done(error !== null);
    });
  });

/**
 * A directory holding a bare `origin` and its clone `main`, on `main`, with the
 * scripts and one entry of each family handed out, pushed.
 */
async function createFixture(): Promise<Fixture> {
  const base = await mkdtemp(join(tmpdir(), 'next-id-'));
  fixtures.push(base);
  const origin = join(base, 'origin.git');
  const main = join(base, 'main');

  await git(base, ['init', '-q', '--bare', '-b', 'main', origin]);
  await git(base, ['init', '-q', '-b', 'main', main]);
  await mkdir(join(main, '.scripts'));
  await Promise.all(
    ['next-id.sh', 'records', 'shared'].map(
      async (name) =>
        await cp(
          join(REPOSITORY, '.scripts', name),
          join(main, '.scripts', name),
          { recursive: true },
        ),
    ),
  );
  await commit(
    main,
    {
      '.plan/decisions/RD-1.md': '#### RD-1 — Repository\n',
      'packages/drag/.plan/decisions/DRD-1.md': '#### DRD-1 — Drag\n',
      'packages/drag/.plan/decisions/DRO-1.md': '#### DRO-1 — Observation\n',
      'packages/drag/.plan/contract.md': '#### DRI-1 — Contract\n',
    },
    'fixture',
  );
  await git(main, ['remote', 'add', 'origin', origin]);
  await git(main, ['push', '-q', 'origin', 'main']);

  return { base, main, origin };
}

describe('next-id.sh', () => {
  it('should hand out one more than the highest number in the worktree', async () => {
    const { main } = await createFixture();

    const { code, out } = await run(main, ['repo:RD']);

    expect(code).toBe(0);
    expect(out).toBe('repo:RD-2\n');
  });

  it('should read each family on its own', async () => {
    const { main } = await createFixture();
    await commit(
      main,
      { 'packages/drag/.plan/decisions/DRD-40.md': '#### DRD-40 — Drag\n' },
      'DRD-40',
    );

    const results = await Promise.all(
      ['repo:RD', 'drag:DRD', 'drag:DRO', 'drag:DRI'].map(
        async (family) => (await run(main, [family])).out,
      ),
    );

    expect(results).toEqual([
      'repo:RD-2\n',
      'drag:DRD-41\n',
      'drag:DRO-2\n',
      'drag:DRI-2\n',
    ]);
  });

  it('should read a number that is only on origin', async () => {
    const { base, main, origin } = await createFixture();
    const other = join(base, 'other');
    await git(base, ['clone', '-q', origin, other]);
    await git(other, ['switch', '-q', '-c', 'elsewhere']);
    await commit(
      other,
      { '.plan/decisions/RD-5.md': '#### RD-5 — Pushed\n' },
      'RD-5',
    );
    await git(other, ['push', '-q', 'origin', 'elsewhere']);

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-6\n');
  });

  it('should read a number that is only on a local branch that is not pushed', async () => {
    const { main } = await createFixture();
    await git(main, ['switch', '-q', '-c', 'unpushed']);
    await commit(
      main,
      { '.plan/decisions/RD-7.md': '#### RD-7 — Local\n' },
      'RD-7',
    );
    await git(main, ['switch', '-q', 'main']);

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-8\n');
  });

  it("should read a number that is only in another worktree's untracked file", async () => {
    const { base, main } = await createFixture();
    const slot = join(base, 'slot');
    await git(main, ['worktree', 'add', '-q', '-b', 'slot', slot]);
    await write(slot, { '.plan/decisions/RD-9.md': '#### RD-9 — Untracked\n' });

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-10\n');
  });

  it('should read a number in an index on a branch from before the move', async () => {
    const { main } = await createFixture();
    await git(main, ['switch', '-q', '-c', 'before-the-move']);
    await commit(
      main,
      {
        '.plan/00-index.md': '# Index\n\n#### RD-11 — In the index\n\nText.\n',
      },
      'RD-11',
    );
    await git(main, ['switch', '-q', 'main']);

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-12\n');
  });

  it('should hand out the next number of a family with 200,000 numbers (#1282)', async () => {
    const { main } = await createFixture();
    await git(main, ['switch', '-q', '-c', 'many']);
    await commit(
      main,
      {
        '.plan/00-index.md': Array.from(
          { length: 200_000 },
          (_, index) => `#### RD-${index + 1}\n`,
        ).join(''),
      },
      'many',
    );
    await git(main, ['switch', '-q', 'main']);

    const { out, err } = await run(main, ['repo:RD']);

    expect({ out, err }).toEqual({ out: 'repo:RD-200001\n', err: '' });
  }, 20_000);

  it('should read the last branch when the headings of all branches exceed 64 MiB (#1282)', async () => {
    const { main } = await createFixture();
    await git(main, ['switch', '-q', '-c', 'long']);
    await commit(
      main,
      { '.plan/decisions/RD-1.md': `#### RD-1 — ${'x'.repeat(2 ** 20)}\n` },
      'long',
    );
    await git(main, [
      'push',
      '-q',
      '.',
      ...Array.from(
        { length: 70 },
        (_, index) => `HEAD:refs/heads/long-${index}`,
      ),
    ]);
    await git(main, ['switch', '-q', '-c', 'z-last', 'main']);
    await commit(
      main,
      { '.plan/decisions/RD-15.md': '#### RD-15 — Last\n' },
      'RD-15',
    );
    await git(main, ['switch', '-q', 'main']);

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-16\n');
  }, 20_000);

  it('should read a number that is only in the ledger', async () => {
    const { main } = await createFixture();
    const common = (
      await git(main, [
        'rev-parse',
        '--path-format=absolute',
        '--git-common-dir',
      ])
    ).trim();
    await writeFile(
      join(common, 'record-ids'),
      'repo:RD-13\t2026-11-29T00:00:00.000Z\t/elsewhere\tsomewhere\n',
    );

    const { out } = await run(main, ['repo:RD']);

    expect(out).toBe('repo:RD-14\n');
  });

  it('should not hand out a reserved number again when it is never written', async () => {
    const { main } = await createFixture();

    const first = await run(main, ['repo:RD']);
    const second = await run(main, ['repo:RD']);

    expect([first.out, second.out]).toEqual(['repo:RD-2\n', 'repo:RD-3\n']);
  });

  it('should record the address, the time, the worktree and the branch in the ledger', async () => {
    const { main } = await createFixture();

    await run(main, ['repo:RD']);
    const [address, time, worktree, branch] = (await ledger(main))
      .trimEnd()
      .split('\t');

    expect({ address, worktree, branch }).toEqual({
      address: 'repo:RD-2',
      worktree: main,
      branch: 'main',
    });
    expect(Number.isNaN(Date.parse(time!))).toBe(false);
  });

  it('should give ten runs started at once ten consecutive numbers', async () => {
    const { main } = await createFixture();

    const results = await Promise.all(
      Array.from(
        { length: 10 },
        async () =>
          await run(main, ['repo:RD'], { NEXT_ID_TEST_HOLD_MS: '100' }),
      ),
    );

    expect(results.map(({ code }) => code)).toEqual(Array(10).fill(0));
    expect(
      results
        .map(({ out }) => Number(out.trim().split('-')[1]))
        .sort((a, b) => a - b),
    ).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('should give a run in another worktree the number after one that a run in the main worktree reserved', async () => {
    const { base, main } = await createFixture();
    const slot = join(base, 'slot');
    await git(main, ['worktree', 'add', '-q', '-b', 'slot', slot]);

    const first = await run(main, ['repo:RD']);
    const second = await run(slot, ['repo:RD']);

    expect([first.out, second.out]).toEqual(['repo:RD-2\n', 'repo:RD-3\n']);
  });

  it('should not keep the next run waiting after a run dies while it holds the lock', async () => {
    const { main } = await createFixture();
    const lockPath = join(await commonDir(main), 'record-ids.lock');
    const held = execFile(join(main, '.scripts/next-id.sh'), ['repo:RD'], {
      cwd: main,
      env: { ...process.env, NEXT_ID_TEST_HOLD_MS: '60000' },
    });
    const exited = once(held, 'exit');

    await vi.waitFor(
      async () => {
        expect(await locked(lockPath)).toBe(true);
      },
      { timeout: 10_000, interval: 20 },
    );

    held.kill('SIGKILL');
    await exited;

    const { out } = await run(main, ['repo:RD'], {}, 3000);

    expect(out).toBe('repo:RD-2\n');
  }, 20_000);

  it('should skip and name a worktree whose path is missing', async () => {
    const { base, main } = await createFixture();
    const gone = join(base, 'gone');
    await git(main, ['worktree', 'add', '-q', '-b', 'gone', gone]);
    await rm(gone, { recursive: true, force: true });

    const { code, out, err } = await run(main, ['repo:RD']);

    expect(code).toBe(0);
    expect(out).toBe('repo:RD-2\n');
    expect(err).toContain(`skipped the worktree ${gone}`);
  });

  it('should reserve nothing when the fetch fails twice', async () => {
    const { base, main } = await createFixture();
    await git(main, ['remote', 'set-url', 'origin', join(base, 'missing.git')]);

    const { code, out, err } = await run(main, ['repo:RD']);

    expect(code).toBe(1);
    expect(out).toBe('');
    expect(err).toContain(
      'git fetch origin failed twice, so nothing is reserved',
    );
    expect(await ledger(main)).toBe('');
  });

  it('should reserve a number when the fetch fails once and then succeeds', async () => {
    const { base, main } = await createFixture();
    const uploadPack = join(base, 'upload-pack');
    const failed = join(base, 'failed-once');
    await writeFile(
      uploadPack,
      `#!/bin/sh\nif [ ! -e '${failed}' ]; then touch '${failed}'; exit 1; fi\nexec git-upload-pack "$@"\n`,
      { mode: 0o755 },
    );
    await git(main, ['config', 'remote.origin.uploadpack', uploadPack]);

    const { code, out } = await run(main, ['repo:RD']);

    expect({ code, out }).toEqual({ code: 0, out: 'repo:RD-2\n' });
  });

  it('should reserve nothing when git is stopped while it reads the branches (#1282)', async () => {
    const { base, main } = await createFixture();
    const bin = join(base, 'bin');
    await mkdir(bin);
    await writeFile(
      join(bin, 'git'),
      `#!/bin/sh\nif [ "$1" = grep ]; then kill -KILL $$; fi\nPATH='${process.env['PATH']!}' exec git "$@"\n`,
      { mode: 0o755 },
    );

    const { code, out, err } = await run(main, ['repo:RD'], {
      PATH: `${bin}:${process.env['PATH']!}`,
    });

    expect(code).toBe(1);
    expect(out).toBe('');
    expect(err).toContain('git grep failed, so nothing is reserved');
    expect(await ledger(main)).toBe('');
  });

  it("should reserve nothing when git can't read a file on a branch (#1282)", async () => {
    const { main } = await createFixture();
    await git(main, ['switch', '-q', '-c', 'broken']);
    await commit(
      main,
      { '.plan/decisions/RD-15.md': '#### RD-15 — Unreadable\n' },
      'RD-15',
    );
    const blob = (
      await git(main, ['rev-parse', 'HEAD:.plan/decisions/RD-15.md'])
    ).trim();
    await git(main, ['switch', '-q', 'main']);
    await rm(join(main, '.git/objects', blob.slice(0, 2), blob.slice(2)));

    const { code, out, err } = await run(main, ['repo:RD']);

    expect(code).toBe(1);
    expect(out).toBe('');
    expect(err).toContain('git grep failed, so nothing is reserved');
    expect(err).toContain(blob);
    expect(await ledger(main)).toBe('');
  });

  describe('refusals', () => {
    const refusals: ReadonlyArray<readonly [string, string]> = [
      ['a frozen family of the repository', 'repo:RF'],
      ['a frozen question family', 'repo:RQ'],
      ["a frozen family of drag's", 'drag:DRF'],
      ['a family of a retired scope', 'drag2:D'],
      ['a family of an unknown scope', 'boxquad:BQ'],
      ['an unknown family', 'repo:XD'],
    ];

    for (const [what, argument] of refusals) {
      it(`should refuse ${what} with exit 64 and say where a finding goes`, async () => {
        const { main } = await createFixture();

        const { code, out, err } = await run(main, [argument]);

        expect(code).toBe(64);
        expect(out).toBe('');
        expect(err).toContain(`${argument} isn't handed out`);
        expect(err).toContain('a finding is an issue with a `tier:` label');
        expect(await ledger(main)).toBe('');
      });
    }

    it('should refuse a bare family with exit 64', async () => {
      const { main } = await createFixture();

      const { code, err } = await run(main, ['RD']);

      expect(code).toBe(64);
      expect(err).toContain('not a qualified family: RD');
      expect(await ledger(main)).toBe('');
    });
  });
});
