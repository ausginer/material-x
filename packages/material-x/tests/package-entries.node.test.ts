import { execFile } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAst } from 'rolldown/parseAst';
import { describe, expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };

const ROOT = resolve(import.meta.dirname, '..');
const DRAG = '@ydinjs/drag';
/** The entries that import it. */
const DRAGGING: readonly string[] = [
  'bottom-sheet/bottom-sheet',
  'list/sortable-list',
  'time-picker/modal-time-picker',
];

/** The specifiers of a module's static imports and re-exports. */
async function staticImports(file: string): Promise<readonly string[]> {
  const program = parseAst(
    await readFile(file, 'utf8'),
    { sourceType: 'module' },
    file,
  );
  const specifiers: string[] = [];

  for (const node of program.body) {
    if (
      (node.type === 'ImportDeclaration' ||
        node.type === 'ExportAllDeclaration' ||
        node.type === 'ExportNamedDeclaration') &&
      node.source
    ) {
      specifiers.push(node.source.value);
    }
  }

  return specifiers;
}

/**
 * The names that a built module exports at runtime, read from its export
 * declarations, since the module defines a custom element and Node can't
 * evaluate it. An export of another form than `export default` or a list of
 * names, which the build doesn't write, is listed by its node type.
 */
async function runtimeExports(file: string): Promise<readonly string[]> {
  const program = parseAst(
    await readFile(file, 'utf8'),
    { sourceType: 'module' },
    file,
  );
  const names: string[] = [];

  for (const node of program.body) {
    if (node.type === 'ExportDefaultDeclaration') {
      names.push('default');
    } else if (
      node.type === 'ExportNamedDeclaration' &&
      !node.declaration &&
      !node.source
    ) {
      for (const { exported } of node.specifiers) {
        names.push('name' in exported ? exported.name : exported.value);
      }
    } else if (node.type.startsWith('Export')) {
      names.push(node.type);
    }
  }

  return names;
}

/**
 * Whether the built entry reaches, through its static imports, a module whose
 * specifier `matches`. It follows relative imports and the `@ydinjs` packages'
 * published files, and no other package.
 */
async function reaches(
  entry: string,
  matches: (specifier: string) => boolean,
): Promise<boolean> {
  const seen = new Set<string>();
  const pending = [resolve(ROOT, `${entry}.js`)];

  for (let file = pending.pop(); file; file = pending.pop()) {
    if (seen.has(file)) {
      continue;
    }

    seen.add(file);

    // oxlint-disable-next-line no-await-in-loop -- one module at a time
    for (const specifier of await staticImports(file)) {
      if (matches(specifier)) {
        return true;
      }

      if (specifier.startsWith('.')) {
        pending.push(resolve(dirname(file), specifier));
      } else if (specifier.startsWith('@ydinjs/')) {
        pending.push(fileURLToPath(import.meta.resolve(specifier)));
      }
    }
  }

  return false;
}

const reachesDrag = (entry: string) =>
  reaches(
    entry,
    (specifier) => specifier === DRAG || specifier.startsWith(`${DRAG}/`),
  );

describe('runtime entries', () => {
  it.each(files.runtime.filter((entry) => !DRAGGING.includes(entry)))(
    'should not reach @ydinjs/drag from %s',
    async (entry) => {
      expect(await reachesDrag(entry)).toBe(false);
    },
  );

  it.each(DRAGGING)('should reach @ydinjs/drag from %s', async (entry) => {
    expect(await reachesDrag(entry)).toBe(true);
  });

  // A plain list's items carry no sortable code (`repo:RD-126` property 8).
  it.each([
    'list/list',
    'list/list-item',
    'list/list-button-item',
    'list/list-link-item',
  ])('should reach no sortable module from %s', async (entry) => {
    expect(
      await reaches(entry, (specifier) => /sortable/iu.test(specifier)),
    ).toBe(false);
  });
});

describe('menu/menu-item', () => {
  // The menu reads an item's label through an accessor that no entry exports
  // (#573).
  it('should export the element alone at runtime', async () => {
    expect(await runtimeExports(resolve(ROOT, 'menu/menu-item.js'))).toEqual([
      'default',
    ]);
  });
});

const shapeNames = (await readdir(resolve(ROOT, 'shape'))).toSorted();

describe('shape files', () => {
  const names = shapeNames;

  it.each(names)(
    'should resolve @ydinjs/material-x/shape/%s to the built file',
    (name) => {
      expect(
        fileURLToPath(import.meta.resolve(`@ydinjs/material-x/shape/${name}`)),
      ).toBe(resolve(ROOT, 'shape', name));
    },
  );

  // npm alone can take over 10 s on a busy machine.
  it('should pack every shape file', async () => {
    const stdout = await new Promise<string>((resolvePack, reject) => {
      execFile(
        'npm',
        ['pack', '--dry-run', '--json', '--ignore-scripts'],
        { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 },
        (error, out, err) => {
          if (error) {
            reject(new Error(`npm pack failed:\n${err}`));
          } else {
            resolvePack(out);
          }
        },
      );
    });
    const [pack] = JSON.parse(stdout) as ReadonlyArray<
      Readonly<{ files: ReadonlyArray<Readonly<{ path: string }>> }>
    >;

    expect(
      pack!.files
        .map(({ path }) => path)
        .filter((path) => path.startsWith('shape/'))
        .toSorted(),
    ).toEqual(names.map((name) => `shape/${name}`));
  }, 30_000);
});
