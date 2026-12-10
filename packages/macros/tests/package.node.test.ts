import { readFile } from 'node:fs/promises';
import { builtinModules } from 'node:module';
import { join } from 'node:path';
import { parseSync } from 'oxc-parser';
import { describe, expect, it } from 'vitest';
import { PACKAGE } from './fixtures.ts';

type Manifest = Readonly<{
  files: readonly string[];
  exports: Readonly<
    Record<string, Readonly<{ types: string; default: string }>>
  >;
  dependencies: Readonly<Record<string, string>>;
  peerDependencies: Readonly<Record<string, string>>;
}>;

const manifest = JSON.parse(
  await readFile(join(PACKAGE, 'package.json'), 'utf8'),
) as Manifest;
const { runtime } = JSON.parse(
  await readFile(join(PACKAGE, 'files.json'), 'utf8'),
) as { runtime: readonly string[] };

/**
 * The published files that the runtime entry points and their declarations
 * reach, through relative imports.
 */
async function published(
  files: readonly string[] = runtime.flatMap((file) => [
    file,
    file.replace(/\.js$/u, '.d.ts'),
  ]),
  seen: ReadonlySet<string> = new Set(files),
): Promise<ReadonlySet<string>> {
  const reached = (
    await Promise.all(
      files.map(async (file) =>
        (await imports(file))
          .filter((specifier) => specifier.startsWith('./'))
          .map((specifier) =>
            // A declaration's import of `./chunk.js` reads `./chunk.d.ts`.
            file.endsWith('.d.ts')
              ? specifier.slice(2).replace(/\.js$/u, '.d.ts')
              : specifier.slice(2),
          ),
      ),
    )
  )
    .flat()
    .filter((file) => !seen.has(file));

  return reached.length === 0
    ? seen
    : await published(reached, new Set([...seen, ...reached]));
}

/** The specifiers that a built file imports and re-exports. */
async function imports(file: string): Promise<string[]> {
  const source = await readFile(join(PACKAGE, file), 'utf8');
  const { module } = parseSync(file, source);

  return [
    ...module.staticImports.map(({ moduleRequest }) => moduleRequest.value),
    ...module.staticExports.flatMap(({ entries }) =>
      entries.flatMap(({ moduleRequest }) =>
        moduleRequest ? [moduleRequest.value] : [],
      ),
    ),
    // A dynamic import of a literal; the plugin's import of a macro module
    // takes a computed URL.
    ...module.dynamicImports.flatMap(({ moduleRequest }) => {
      const request = source.slice(moduleRequest.start, moduleRequest.end);

      return /^(['"]).*\1$/u.test(request) ? [request.slice(1, -1)] : [];
    }),
  ];
}

/** The package that a bare specifier names. */
function packageOf(specifier: string): string {
  const parts = specifier.split('/');

  return parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/');
}

describe('the package', () => {
  it("should give @bind's declaration with no import", async () => {
    await expect(imports('bind.js')).resolves.toEqual([]);
  });

  it('should publish bind.macro.js beside bind.js', () => {
    expect([
      runtime.includes('bind.macro.js'),
      manifest.files.some((pattern) =>
        new RegExp(
          `^${pattern.replaceAll('.', '\\.').replaceAll('*', '[^/]*')}$`,
          'u',
        ).test('bind.macro.js'),
      ),
      manifest.exports['./bind.js']?.default,
    ]).toEqual([true, true, './bind.js']);
  });

  it('should name every package that a published file imports in its dependencies or peers', async () => {
    const files = await published();
    const specifiers = (await Promise.all([...files].map(imports))).flat();
    const named = new Set([
      ...Object.keys(manifest.dependencies),
      ...Object.keys(manifest.peerDependencies),
    ]);
    const unnamed = specifiers
      .filter((specifier) => !specifier.startsWith('.'))
      .filter(
        (specifier) =>
          !specifier.startsWith('node:') && !builtinModules.includes(specifier),
      )
      .map(packageOf)
      .filter((name) => !named.has(name));

    expect(unnamed).toEqual([]);
  });

  it("should export CallContext and the expansion's api types from the published declarations", async () => {
    /** The names that a published declaration file exports. */
    const exported = async (file: string) => {
      const { module } = parseSync(
        file,
        await readFile(join(PACKAGE, file), 'utf8'),
      );

      return module.staticExports.flatMap(({ entries }) =>
        entries.flatMap(({ exportName }) =>
          exportName.name ? [exportName.name] : [],
        ),
      );
    };

    const index = await exported('index.d.ts');
    const vite = await exported('vite.d.ts');

    expect([
      ['CallContext', 'CallExpression', 'Expression', 'Macro'].filter(
        (name) => !index.includes(name),
      ),
      [
        'MacrosApi',
        'ExpansionContext',
        'ExpandedModule',
        'DecodedSourceMap',
      ].filter((name) => !vite.includes(name)),
    ]).toEqual([[], []]);
  });
});
