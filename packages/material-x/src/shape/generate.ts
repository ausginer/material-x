/*
 * Writes the shape library's files: `shape/<name>.css` at the package's root,
 * one per shape. `just build` runs it.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { SHAPE_NAMES } from './definitions.ts';
import { shapeFile } from './polygon.ts';

/** The directory of the built files. */
export const SHAPE_DIR: string = resolve(import.meta.dirname, '../../shape');

if (import.meta.main) {
  await mkdir(SHAPE_DIR, { recursive: true });
  await Promise.all(
    SHAPE_NAMES.map(
      async (name) =>
        await writeFile(resolve(SHAPE_DIR, `${name}.css`), shapeFile(name)),
    ),
  );
}
