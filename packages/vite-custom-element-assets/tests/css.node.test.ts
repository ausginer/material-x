/**
 * `repo:RD-148` property 4, as #658 states it: the build's error names a path
 * that leads to the failing module alone, and each private custom property of
 * the declaration by its source name, in a development and a production build.
 */
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { compileCSS } from '../src/css/css.ts';

vi.mock(import('../src/utils.ts'), async (importOriginal) => ({
  ...(await importOriginal()),
  loadPropList: () =>
    Promise.resolve({ '--_level': '--mx-a', '--_motion': '--mx-b' }),
}));

const PASSING = pathToFileURL(resolve('/package/src/a/main.css.ts'));
const FAILING = pathToFileURL(resolve('/package/src/b/main.css.ts'));
const CSS = ':host { transition-property: --_level; }';

describe('compileCSS', () => {
  describe.each([
    ['a development build', false],
    ['a production build', true],
  ])('in %s', (_, isProd) => {
    it('should compile the module whose sheet the visitor classifies', async () => {
      await expect(
        compileCSS(PASSING, ':host { transition: --_level 1s; }', { isProd }),
      ).resolves.toHaveProperty('code');
    });

    it('should name the failing module by a path that leads to it alone', async () => {
      await expect(compileCSS(FAILING, CSS, { isProd })).rejects.toThrow(
        new RegExp(
          `^${RegExp.escape(fileURLToPath(FAILING).replace(/\.ts$/u, ''))}: `,
          'u',
        ),
      );
    });

    it('should name the private property by its source name', async () => {
      await expect(compileCSS(FAILING, CSS, { isProd })).rejects.toThrow(
        'in "transition-property: --_level"',
      );
    });
  });
});
