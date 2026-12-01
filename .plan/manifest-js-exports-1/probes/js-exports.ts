// Lists each export of `kind: "js"` in material-x's built manifest that the
// built JavaScript of its module doesn't export.
//
//     node .plan/manifest-js-exports-1/probes/js-exports.ts
//
// Build first: `just build-prepare`, `build-lib` and `build-cem` in
// `packages/material-x`. A manifest module `src/x/y.ts` is built as `x/y.js` at
// the package root.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseAst } from 'rolldown/parseAst';

const ROOT = new URL('../../../packages/material-x/', import.meta.url).pathname;

type Export = Readonly<{
  kind: string;
  name: string;
  declaration: Readonly<{ name: string; module?: string }>;
}>;
type Manifest = Readonly<{
  modules: ReadonlyArray<Readonly<{ path: string; exports?: Export[] }>>;
}>;

/** The names a built module exports. */
async function exportedNames(file: string): Promise<ReadonlySet<string>> {
  const program = parseAst(
    await readFile(file, 'utf8'),
    { sourceType: 'module' },
    file,
  );
  const names = new Set<string>();

  for (const node of program.body) {
    if (node.type === 'ExportNamedDeclaration') {
      for (const specifier of node.specifiers) {
        const { exported } = specifier;
        names.add(
          exported.type === 'Identifier' ? exported.name : exported.value,
        );
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      names.add('default');
    }
  }

  return names;
}

const manifest = JSON.parse(
  await readFile(resolve(ROOT, 'custom-elements.json'), 'utf8'),
) as Manifest;
let checked = 0;
const failing: string[] = [];

for (const module of manifest.modules) {
  const built = resolve(
    ROOT,
    module.path.replace(/^src\//u, '').replace(/\.ts$/u, '.js'),
  );
  // oxlint-disable-next-line no-await-in-loop -- one module at a time
  const names = await exportedNames(built);

  for (const entry of module.exports ?? []) {
    if (entry.kind !== 'js') {
      continue;
    }

    checked += 1;

    if (!names.has(entry.name)) {
      failing.push(
        `${module.path}\t${entry.name}\t${entry.declaration.module ?? ''}`,
      );
    }
  }
}

console.log(
  `js exports checked: ${checked}; not exported by the built module: ${failing.length}`,
);

for (const line of failing) {
  console.log(line);
}
