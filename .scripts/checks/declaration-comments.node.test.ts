import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkDeclarationComments } from './declaration-comments.ts';

const PATH = 'packages/a/spring.d.ts';

let root: string;

async function writeDeclaration(source: string, path = PATH): Promise<void> {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), source);
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'declaration-comments-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('checkDeclarationComments', () => {
  it.each([
    ['an address', 'drag:DRD-13'],
    [
      "an address of a retired scope, whose families aren't listed",
      'drag2:D-171',
    ],
    ['a decision', 'RD-94'],
    ['a frozen finding', 'DRF-13'],
    ['an issue', '#1298'],
  ])('should report %s in a JSDoc', async (_, name) => {
    await writeDeclaration(
      `export declare class Spring {
  /**
   * Moves the value (${name}).
   */
  to(): void;
}
`,
    );

    expect(await checkDeclarationComments(root)).toEqual([
      { path: PATH, line: 3, name },
    ]);
  });

  it('should report a line comment', async () => {
    await writeDeclaration('export declare const a = 1; // RD-94\n');

    expect(await checkDeclarationComments(root)).toMatchObject([
      { name: 'RD-94' },
    ]);
  });

  it('should report a comment after a string that looks like the start of one', async () => {
    await writeDeclaration(
      "export declare const glob = './src/**';\n/** RD-94 */\nexport declare const a = 1;\n",
    );

    expect(await checkDeclarationComments(root)).toMatchObject([
      { line: 2, name: 'RD-94' },
    ]);
  });

  it.each(['"#111111"', "'#111111'", '`#111111`', "'/* RD-94 */'"])(
    'should accept %s in the code',
    async (text) => {
      await writeDeclaration(`export type Color = ${text};\n`);

      expect(await checkDeclarationComments(root)).toEqual([]);
    },
  );

  it.each([
    'UTF-8',
    '#000000',
    '#4C662B',
    'whatwg/html#1234',
    '&#39;',
    'https://example.com/#1',
  ])('should accept %s in a comment', async (text) => {
    await writeDeclaration(`/** As ${text}. */\nexport declare const a = 1;\n`);

    expect(await checkDeclarationComments(root)).toEqual([]);
  });

  it('should not read a source, a test or a dependency', async () => {
    await Promise.all(
      ['src', 'tests', 'node_modules/b'].map(async (directory) => {
        await writeDeclaration(
          '/** RD-94 */\nexport declare const a = 1;\n',
          `packages/a/${directory}/spring.d.ts`,
        );
      }),
    );

    expect(await checkDeclarationComments(root)).toEqual([]);
  });
});

describe('the command', () => {
  it('should print an error with its place and exit with 1', async () => {
    await writeDeclaration('/** RD-94 */\nexport declare const a = 1;\n');

    expect(
      await new Promise((done) => {
        execFile(
          process.execPath,
          [resolve(import.meta.dirname, 'declaration-comments.ts'), root],
          (error, _, stderr) => {
            done({ code: error?.code, stderr });
          },
        );
      }),
    ).toEqual({
      code: 1,
      stderr: expect.stringContaining(`${PATH}:1: a comment names RD-94`),
    });
  });
});
