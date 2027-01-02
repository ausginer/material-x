/**
 * The third-party packages that material-x's built JavaScript imports
 * (`repo:RD-173` property 2), directly or through the built JavaScript of the
 * `@ydinjs` packages that it imports.
 */
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { PACKAGES_DIR } from '../packages/packages.ts';

type Exports = Readonly<
  Record<string, string | Readonly<{ types?: string; default?: string }>>
>;

const SCOPE = '@ydinjs/';

/**
 * The specifier of each import of a built file. The build starts each
 * statement at the start of a line, which no line of a comment matches. An
 * `import()` can be anywhere in a line, so a comment's line is left out: a
 * JSDoc's example can name a type with `import('…')`.
 */
const IMPORTS =
  /^(?:import|export)\b[^'"`;]*?\bfrom\s*["'](?<from>[^"']+)["']|^import\s*["'](?<bare>[^"']+)["']|(?<!^[ \t]*(?:\/?\*|\/\/).*)\bimport\(\s*["'](?<dynamic>[^"']+)["']/gmu;

async function readExports(directory: string): Promise<Exports> {
  const text = await readFile(
    resolve(PACKAGES_DIR, directory, 'package.json'),
    'utf8',
  );

  return (JSON.parse(text) as Readonly<{ exports: Exports }>).exports;
}

/** The file of `specifier`, which names a module of an `@ydinjs` package. */
async function resolveModule(specifier: string): Promise<string> {
  const [directory, ...path] = specifier.slice(SCOPE.length).split('/');
  const entry = (await readExports(directory!))[['.', ...path].join('/')];
  const file = typeof entry === 'string' ? entry : entry?.default;

  if (!file) {
    throw new Error(`No package exports ${specifier}`);
  }

  return resolve(PACKAGES_DIR, directory!, file);
}

/** The package of a bare specifier, such as `@scope/name` or `name`. */
function packageOf(specifier: string): string {
  return specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');
}

/** The packages outside `@ydinjs` that material-x's built files import. */
export async function readThirdPartyImports(): Promise<ReadonlySet<string>> {
  const files = new Set(
    Object.values(await readExports('material-x')).flatMap((entry) => {
      const file = typeof entry === 'string' ? entry : entry.default;

      return file && /\.m?js$/u.test(file)
        ? [resolve(PACKAGES_DIR, 'material-x', file)]
        : [];
    }),
  );
  const packages = new Set<string>();

  /* oxlint-disable no-await-in-loop -- a file names the next ones, which the
   * set's iteration reaches */
  for (const file of files) {
    const text = await readFile(file, 'utf8');

    for (const { groups } of text.matchAll(IMPORTS)) {
      const specifier = (groups!['from'] ??
        groups!['bare'] ??
        groups!['dynamic'])!;

      if (specifier.startsWith('.')) {
        files.add(resolve(dirname(file), specifier));
      } else if (specifier.startsWith(SCOPE)) {
        files.add(await resolveModule(specifier));
      } else {
        packages.add(packageOf(specifier));
      }
    }
  }
  /* oxlint-enable no-await-in-loop */

  return packages;
}
