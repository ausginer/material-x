/**
 * The repository's configurations, run by the installed oxlint: which files
 * each rule that is on reads.
 */
import { describe, expect, it } from 'vitest';
import { configurationOf, lint } from './support/lint.ts';

const OVERLOAD = `export class A {
  read(this: void): number;
  read(): number { return 0; }
}
`;
const AMBIENT = `export declare class A {
  read(this: void): number;
  write(): void;
}
`;
const ADDING = `export const div = document.createElement('div');
`;

describe('bind-overload', () => {
  it.each(['.', 'packages/core', 'packages/drag', 'packages/material-x'])(
    'should be on in %s',
    async (directory) => {
      await expect(lint(configurationOf(directory), OVERLOAD)).resolves.toEqual(
        ['bind-overload@3'],
      );
    },
  );

  it('should be on in a story and a test', async () => {
    const configuration = configurationOf('packages/material-x');

    await expect(
      Promise.all([
        lint(configuration, OVERLOAD, 'src/button/button.stories.tsx'),
        lint(configuration, OVERLOAD, 'tests/button/button.browser.test.ts'),
      ]),
    ).resolves.toEqual([['bind-overload@3'], ['bind-overload@3']]);
  });

  it.each(['src/fixture.mts', 'src/fixture.cts'])(
    'should be on in %s',
    async (path) => {
      await expect(
        lint(configurationOf('packages/drag'), OVERLOAD, path),
      ).resolves.toEqual(['bind-overload@3']);
    },
  );

  it('should be off in a declaration file', async () => {
    const configuration = configurationOf('packages/drag');

    await expect(
      Promise.all([
        lint(configuration, AMBIENT, 'src/fixture.d.ts'),
        lint(configuration, AMBIENT, 'src/fixture.ts'),
      ]),
    ).resolves.toEqual([[], ['bind-overload@3']]);
  });
});

describe('jsdoc-form', () => {
  const TAG = `/** @example a */
export declare const a: number;
`;

  it.each(['.', 'packages/core', 'packages/material-x', 'packages/tproc'])(
    'should be on in %s, and off in a declaration file',
    async (directory) => {
      const configuration = configurationOf(directory);

      await expect(
        Promise.all([
          lint(configuration, TAG, 'src/fixture.ts'),
          lint(configuration, TAG, 'src/fixture.stories.tsx'),
          lint(configuration, TAG, 'src/fixture.d.ts'),
        ]),
      ).resolves.toEqual([['jsdoc-form@1'], ['jsdoc-form@1'], []]);
    },
  );
});

describe('host-first', () => {
  const OTHER = `internals(option).states.add('active');
`;

  it.each(['packages/core', 'packages/material-x'])(
    "should be on in %s's source, and off in its stories and tests",
    async (directory) => {
      const configuration = configurationOf(directory);

      await expect(
        Promise.all([
          lint(configuration, OTHER, 'src/button/fixture.ts'),
          lint(configuration, OTHER, 'src/button/button.stories.tsx'),
          lint(configuration, OTHER, 'tests/button/button.browser.test.ts'),
        ]),
      ).resolves.toEqual([['host-first@1'], [], []]);
    },
  );
});

describe('no-added-nodes', () => {
  it("should be on in material-x's source", async () => {
    await expect(
      lint(
        configurationOf('packages/material-x'),
        ADDING,
        'src/button/fixture.ts',
      ),
    ).resolves.toEqual(['no-added-nodes@1']);
  });

  it.each([
    'src/button/button.stories.tsx',
    'src/button/styles/default/tokens.ts',
    'tests/button/button.browser.test.ts',
  ])("should be off in material-x's %s", async (path) => {
    await expect(
      lint(configurationOf('packages/material-x'), ADDING, path),
    ).resolves.toEqual([]);
  });

  it("should be off in core's source", async () => {
    await expect(
      lint(configurationOf('packages/core'), ADDING),
    ).resolves.toEqual([]);
  });
});
