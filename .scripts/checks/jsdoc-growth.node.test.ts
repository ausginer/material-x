import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';
import { readJSDocGrowth } from './jsdoc-growth.ts';

Object.assign(process.env, SCRATCH_GIT_ENV, {
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
});

let root: string;

/** The command's output. A code other than 0 rejects. */
const run = async (command: string, args: readonly string[]): Promise<string> =>
  await new Promise((done, reject) => {
    execFile(
      command,
      [...args],
      { cwd: root },
      (error: Error | null, stdout) => {
        if (error) {
          reject(error);
        } else {
          done(stdout);
        }
      },
    );
  });

const PATH = 'packages/a/src/spring.ts';

async function git(...args: readonly string[]): Promise<void> {
  await run('git', args);
}

async function commit(source: string, path = PATH): Promise<void> {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), source);
  await git('add', '.');
  await git('commit', '-q', '-m', 'change');
}

/** Commits each source to `main`, in order, and starts a branch from it. */
async function commitToMain(...sources: readonly string[]): Promise<void> {
  for (const source of sources) {
    // oxlint-disable-next-line no-await-in-loop -- each commit follows the last
    await commit(source);
  }

  await git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  await git('switch', '-q', '-c', 'branch');
}

const words = (count: number): string => 'word '.repeat(count).trim();

/** A class whose JSDoc has `count` words, and then `rest`. */
const spring = (count: number, rest = ''): string =>
  `/** ${words(count)}${rest} */\nexport class Spring {}\n`;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'jsdoc-growth-'));
  await git('init', '-q', '-b', 'main');
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('readJSDocGrowth', () => {
  it('should report how many times in a row a JSDoc grew on main, and from how many words', async () => {
    await commitToMain(spring(10), spring(20), spring(30), spring(40));
    await commit(spring(50));

    expect(await readJSDocGrowth(root)).toEqual([
      {
        path: PATH,
        name: 'Spring',
        before: 40,
        after: 50,
        growths: 3,
        start: 10,
      },
    ]);
  });

  it('should start the row again at a cut', async () => {
    await commitToMain(spring(10), spring(30), spring(20), spring(40));
    await commit(spring(50));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { growths: 1, start: 20 },
    ]);
  });

  it('should neither count nor end the row at a change of 5 words', async () => {
    await commitToMain(
      spring(10),
      spring(20),
      spring(15),
      spring(20),
      spring(30),
    );
    await commit(spring(40));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { growths: 2, start: 10 },
    ]);
  });

  it('should count a change of 6 words', async () => {
    await commitToMain(spring(10), spring(16));
    await commit(spring(30));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { growths: 1, start: 10 },
    ]);
  });

  it('should not count the code of an example', async () => {
    const example = (lines: number): string =>
      `\n * \`\`\`ts\n${' * spring.to(1);\n'.repeat(lines)} * \`\`\`\n`;

    await commitToMain(spring(10, example(1)), spring(10, example(9)));
    await commit(spring(10, example(20)));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { before: 10, after: 10, growths: 0 },
    ]);
  });

  it('should report a JSDoc that the branch adds to a declaration of main', async () => {
    await commitToMain(spring(10), 'export class Spring {}\n');
    await commit(spring(30));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'Spring', before: 0, after: 30, growths: 0, start: 0 },
    ]);
  });

  it('should report a JSDoc that the branch removes from a declaration that stays', async () => {
    await commitToMain(spring(10), spring(30));
    await commit('export class Spring {}\n');

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'Spring', before: 30, after: 0, growths: 1, start: 10 },
    ]);
  });

  it('should start the row at the commit of main that added the JSDoc', async () => {
    await commitToMain('export class Spring {}\n', spring(10), spring(20));
    await commit(spring(30));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { growths: 1, start: 10 },
    ]);
  });

  it.each([
    ['a list', 'export { Spring as Motion };'],
    ['a default export of its name', 'export default Spring;'],
  ])(
    'should report a declaration that %s exports',
    async (_form, exportStatement) => {
      const source = (count: number): string =>
        `/** ${words(count)} */\nclass Spring {}\n${exportStatement}\n`;

      await commitToMain(source(10));
      await commit(source(20));

      expect(await readJSDocGrowth(root)).toMatchObject([
        { name: 'Spring', before: 10, after: 20 },
      ]);
    },
  );

  it('should report a value that a default export declares in place, and its member', async () => {
    const source = (count: number): string =>
      `/** ${words(count)} */\nexport default {\n  /** ${words(count)} */\n  size: 1,\n};\n`;

    await commitToMain(source(10));
    await commit(source(20));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'default', before: 10, after: 20 },
      { name: 'default.size', before: 10, after: 20 },
    ]);
  });

  it('should report a call signature, which has no name', async () => {
    const source = (count: number): string =>
      `export interface Solve {\n  /** ${words(count)} */\n  (value: number): void;\n}\n`;

    await commitToMain(source(10));
    await commit(source(20));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'Solve.CallSignature', before: 10, after: 20 },
    ]);
  });

  it('should not report what a function declares inside its body', async () => {
    const source = (count: number): string =>
      `export function solve(): unknown {\n  return {\n    /** ${words(count)} */\n    size: 1,\n  };\n}\n`;

    await commitToMain(source(10));
    await commit(source(20));

    expect(await readJSDocGrowth(root)).toEqual([]);
  });

  it('should report a member of a class under its own name', async () => {
    const member = (count: number): string =>
      `/** ${words(9)} */\nexport class Spring {\n  /** ${words(count)} */\n  to(): void {}\n}\n`;

    await commitToMain(member(10), member(20));
    await commit(member(30));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'Spring.to', before: 20, after: 30, growths: 1, start: 10 },
    ]);
  });

  it('should report a member of an object type that a utility type wraps', async () => {
    const member = (count: number): string =>
      `export type Options = Readonly<{\n  /** ${words(count)} */\n  size: number;\n}>;\n`;

    await commitToMain(member(10));
    await commit(member(20));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'Options.size', before: 10, after: 20 },
    ]);
  });

  it('should count the words of all the overloads of a function', async () => {
    const overloads = (count: number): string =>
      `/** ${words(10)} */\nexport function solve(a: string): void;\n/** ${words(count)} */\nexport function solve(a: number): void;\nexport function solve(): void {}\n`;

    await commitToMain(overloads(10));
    await commit(overloads(20));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'solve', before: 20, after: 30 },
    ]);
  });

  it('should follow a file that main renamed and a file that the branch renames', async () => {
    const renamed = 'packages/a/src/motion.ts';
    const moved = 'packages/a/src/motion/spring.ts';
    // git takes a file for a renamed one by the lines that stay.
    const body = `export const values = [\n${'  1,\n'.repeat(40)}];\n`;

    await commit(spring(10) + body);
    await commit(spring(20) + body);
    await rename(join(root, PATH), join(root, renamed));
    await commit(spring(30) + body, renamed);
    await git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    await git('switch', '-q', '-c', 'branch');
    await mkdir(dirname(join(root, moved)));
    await rename(join(root, renamed), join(root, moved));
    await commit(spring(40) + body, moved);

    expect(await readJSDocGrowth(root)).toMatchObject([
      { path: moved, before: 30, after: 40, growths: 2, start: 10 },
    ]);
  });

  it('should follow a file that a lower branch renames', async () => {
    const renamed = 'packages/a/src/motion.ts';
    // git takes a file for a renamed one by the lines that stay.
    const body = `export const values = [\n${'  1,\n'.repeat(40)}];\n`;

    await commitToMain(spring(10) + body, spring(20) + body);
    await rename(join(root, PATH), join(root, renamed));
    await commit(spring(20) + body, renamed);
    await git('switch', '-q', '-c', 'upper');
    await commit(spring(30) + body, renamed);

    expect(await readJSDocGrowth(root, 'branch')).toMatchObject([
      { path: renamed, before: 20, after: 30, growths: 1, start: 10 },
    ]);
  });

  it('should count a merge into main as one change, and not the commits that it brings', async () => {
    await commit(spring(10));
    await git('switch', '-q', '-c', 'side');
    await commit(spring(20));
    await commit(spring(30));
    await git('switch', '-q', 'main');
    await git('merge', '-q', '--no-ff', '-m', 'merge', 'side');
    await git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    await git('switch', '-q', '-c', 'branch');
    await commit(spring(40));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { before: 30, after: 40, growths: 1, start: 10 },
    ]);
  });

  it('should start the row again where main deleted the file', async () => {
    await commit(spring(10));
    await commit(spring(20));
    await git('rm', '-q', PATH);
    await git('commit', '-q', '-m', 'delete');
    await commitToMain(spring(30), spring(40));
    await commit(spring(50));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { growths: 1, start: 30 },
    ]);
  });

  it('should not report a JSDoc that the branch leaves as it is', async () => {
    await commitToMain(spring(10), spring(20));
    await commit(`${spring(20)}\nexport const DEFAULT = 1;\n`);

    expect(await readJSDocGrowth(root)).toEqual([]);
  });

  it('should not report a JSDoc that only wraps at another word', async () => {
    await commitToMain(spring(10, ' and more'));
    await commit(spring(10, '\n * and more'));

    expect(await readJSDocGrowth(root)).toEqual([]);
  });

  it('should not report a new declaration', async () => {
    await commitToMain(spring(10));
    await commit(
      `${spring(10)}\n/** ${words(20)} */\nexport const DEFAULT = 1;\n`,
    );

    expect(await readJSDocGrowth(root)).toEqual([]);
  });

  it('should not report a declaration that the source does not export', async () => {
    const internal = (count: number): string =>
      `/** ${words(count)} */\nconst DEFAULT = 1;\n`;

    await commitToMain(internal(10));
    await commit(internal(20));

    expect(await readJSDocGrowth(root)).toEqual([]);
  });

  it('should compare with a lower branch, and count none of its growths in the row', async () => {
    await commitToMain(spring(10), spring(20));
    await commit(spring(30));
    await git('switch', '-q', '-c', 'upper');
    await commit(spring(40));

    expect(await readJSDocGrowth(root, 'branch')).toMatchObject([
      { before: 30, after: 40, growths: 1, start: 10 },
    ]);
  });

  it('should put the JSDoc with the longest row first', async () => {
    const two = (first: number, second: number): string =>
      `/** ${words(first)} */\nexport const FIRST = 1;\n/** ${words(second)} */\nexport const SECOND = 2;\n`;

    await commitToMain(two(10, 10), two(10, 20));
    await commit(two(90, 30));

    expect(await readJSDocGrowth(root)).toMatchObject([
      { name: 'SECOND', growths: 1 },
      { name: 'FIRST', growths: 0 },
    ]);
  });
});

describe('the command', () => {
  it('should print a growth and exit with 0', async () => {
    await commitToMain(spring(10), spring(20));
    await commit(spring(30));

    expect(
      await run(process.execPath, [
        resolve(import.meta.dirname, 'jsdoc-growth.ts'),
      ]),
    ).toBe(
      `${PATH} | Spring | 20 -> 30 words (+10) | growths in a row on main before it: 1, from 10 words\n`,
    );
  });
});
