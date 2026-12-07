import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import type { Plugin as RolldownPlugin } from 'rolldown';
import { ResolverFactory } from 'rolldown/experimental';
import { transformSync } from 'rolldown/utils';
import type { Plugin } from 'vite';
import { expandModule, MacroError, mayHaveDecorator } from './expand.ts';
import type { Macro, MacroImport } from './types.ts';

/** Only JavaScript and TypeScript modules are candidates. */
const CANDIDATE = /\.[cm]?[jt]sx?$/u;

/** A declaration file holds no macro. */
const DECLARATION = /\.d\.[cm]?tsx?$/u;

/** This package's name, whose macros need no listing. */
const OWN_PACKAGE = '@ydinjs/macros';

/** The options of {@link macros}. */
export type MacrosOptions = Readonly<{
  /**
   * The packages whose macros a module may use, by name. A module of the own
   * project, whose real path has no `node_modules` segment, needs no listing,
   * and neither does `@ydinjs/macros`.
   */
  allow?: readonly string[];
}>;

/** A plugin that both Vite 8 and tsdown take. */
export type MacrosPlugin = Plugin & RolldownPlugin;

/** The name of the package that holds `file`: its nearest `package.json`. */
async function packageName(file: string): Promise<string | undefined> {
  const dir = dirname(file);

  try {
    const manifest = JSON.parse(
      await readFile(join(dir, 'package.json'), 'utf8'),
    ) as { name?: string };

    return manifest.name;
  } catch {
    return dirname(dir) === dir ? undefined : await packageName(dir);
  }
}

/** The `.macro` sibling of a resolved file: `bind.ts` and `bind.macro.ts`. */
function siblingOf(file: string): string {
  const extension = extname(file);

  return `${file.slice(0, -extension.length)}.macro${extension}`;
}

/** The module id without its query. */
function fileOf(id: string): string {
  return id.split('?', 1)[0]!;
}

/**
 * The plugins that expand macros and strip the expanded modules' types where
 * the host would parse them as TypeScript, for Vite 8's and tsdown's plugin
 * lists, each of which takes the array as one entry.
 *
 * The expansion is a transform of order `pre`, so it runs before every other
 * transform of the default order, the trait flattener's included, whatever its
 * place in the plugin list. The strip is a transform of order `post`. It
 * strips a module that the expansion changed and that is still TypeScript, with
 * the host's rolldown and tsconfig, so that rolldown doesn't refuse a field
 * beside its method of one name. Vite strips the types itself, so in Vite the
 * strip never runs.
 */
export function macros(options: MacrosOptions = {}): MacrosPlugin[] {
  const allow = new Set(options.allow);
  const expanded = new Set<string>();
  let tsconfig: boolean | string = true;
  let resolver: ResolverFactory | undefined;

  /**
   * An import's file as Node's resolution of an `import` gives it, for an
   * import that the bundler leaves external.
   */
  const resolveAsImport = (specifier: string, importer: string) => {
    resolver ??= new ResolverFactory({
      conditionNames: ['node', 'import'],
      extensions: ['.js', '.mjs', '.cjs', '.json', '.node'],
    });

    return resolver.sync(dirname(importer), specifier).path;
  };

  const expansion = {
    name: 'ydinjs-macros',
    enforce: 'pre',
    transform: {
      order: 'pre',
      async handler(code, id) {
        const file = fileOf(id);

        expanded.delete(id);

        if (
          !CANDIDATE.test(file) ||
          DECLARATION.test(file) ||
          file.includes('/node_modules/.vite/') ||
          !mayHaveDecorator(code)
        ) {
          return null;
        }

        const lookup = async ({
          specifier,
          imported,
        }: MacroImport): Promise<Macro | undefined> => {
          const resolved = await this.resolve(specifier, file, {
            skipSelf: true,
          });
          let target: string | undefined;

          if (resolved && !resolved.external) {
            target = fileOf(resolved.id);

            // A module with no file, as a virtual module, has no macro.
            if (!isAbsolute(target)) {
              return undefined;
            }
          } else {
            target = resolveAsImport(specifier, file);
          }

          if (!target) {
            throw new MacroError(
              'macro-unresolved',
              `'${specifier}' doesn't resolve, so its decorator can't be told from a macro`,
            );
          }

          const sibling = siblingOf(target);
          let modified: number;

          try {
            modified = (await stat(sibling)).mtimeMs;
          } catch {
            return undefined;
          }

          const real = await realpath(target);

          if (real.split('/').includes('node_modules')) {
            const name = await packageName(real);

            if (name !== OWN_PACKAGE && (!name || !allow.has(name))) {
              throw new MacroError(
                'macro-not-allowed',
                `macros of '${name ?? real}' aren't allowed: list the package in the plugin's \`allow\``,
              );
            }
          }

          this.addWatchFile(sibling);
          // Node caches a module by URL, so an edited macro module is
          // imported again under a new query.
          const module = (await import(
            `${pathToFileURL(await realpath(sibling)).href}?t=${modified}`
          )) as Record<string, Macro | undefined>;
          const macro = module[imported];

          if (!macro) {
            throw new MacroError(
              'macro-missing',
              `'${sibling}' has no export '${imported}'`,
            );
          }

          return macro;
        };

        const result = await expandModule(code, file, lookup);
        const [diagnostic] = result.diagnostics;

        if (diagnostic) {
          return this.error({
            message: `[${diagnostic.code}] ${diagnostic.message}`,
            id: file,
            pos: diagnostic.pos,
          });
        }

        if (result.code === undefined) {
          return null;
        }

        expanded.add(id);

        return { code: result.code, map: result.map!.toString() };
      },
    },
  } satisfies Plugin;

  const strip = {
    name: 'ydinjs-macros:strip',
    options(input) {
      // rolldown's transform ignores a relative path, which the build reads
      // from its `cwd`.
      tsconfig =
        typeof input.tsconfig === 'string'
          ? resolve(input.cwd ?? process.cwd(), input.tsconfig)
          : (input.tsconfig ?? true);

      return null;
    },
    transform: {
      order: 'post',
      handler(code, id, meta) {
        const moduleType = meta?.moduleType;

        if (
          !expanded.has(id) ||
          (moduleType !== 'ts' && moduleType !== 'tsx')
        ) {
          return null;
        }

        const result = transformSync(fileOf(id), code, {
          sourcemap: true,
          tsconfig,
          ...(moduleType === 'tsx' ? { jsx: 'preserve' as const } : {}),
        });
        const [error] = result.errors;

        if (error) {
          return this.error(error.message);
        }

        return {
          code: result.code,
          map: result.map,
          moduleType: moduleType === 'tsx' ? 'jsx' : 'js',
        };
      },
    },
  } satisfies Plugin;

  return [expansion, strip];
}
