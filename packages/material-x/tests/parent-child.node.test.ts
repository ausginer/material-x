import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '..');

/** The files under `directory` whose names end with `suffix`. */
async function listFiles(
  directory: string,
  suffix: string,
): Promise<readonly string[]> {
  const entries = await readdir(resolve(ROOT, directory), {
    recursive: true,
  });

  return entries
    .filter((entry) => entry.endsWith(suffix))
    .map((entry) => join(directory, entry));
}

describe('no context links a parent and its children', () => {
  it('should import neither useContext nor the emitter in any source module', async () => {
    const files = await listFiles('src', '.ts');
    const importers: string[] = [];

    for (const file of files) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const text = await readFile(resolve(ROOT, file), 'utf8');

      if (
        /@ydinjs\/core\/(?:controllers\/useContext|emitter)\.js/u.test(text)
      ) {
        importers.push(file);
      }
    }

    expect(importers).toEqual([]);
  });
});

/**
 * The package-internal accessors of `repo:RD-126` property 5, and the menu's
 * accessor to its items' labels (#573).
 */
const ACCESSORS = [
  'groupMembers',
  'menuItemLabels',
  'optionReceivers',
  'listItems',
  'navigationItems',
  'useChildren',
];

describe('the published declarations', () => {
  it('should name no accessor of a parent to its children', async () => {
    const declarations = (await listFiles('.', '.d.ts')).filter(
      (file) =>
        !file.startsWith('node_modules') &&
        !file.startsWith('src') &&
        !file.startsWith('tests'),
    );
    const named: string[] = [];

    for (const file of declarations) {
      // oxlint-disable-next-line no-await-in-loop -- one file at a time
      const text = await readFile(resolve(ROOT, file), 'utf8');

      for (const accessor of ACCESSORS) {
        if (new RegExp(`\\b${accessor}\\b`, 'u').test(text)) {
          named.push(`${file}: ${accessor}`);
        }
      }
    }

    expect([declarations.length > 0, named]).toEqual([true, []]);
  });
});
