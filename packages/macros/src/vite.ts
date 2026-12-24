import { readFile, realpath, stat } from 'node:fs/promises';
import { isBuiltin } from 'node:module';
import { dirname, extname, isAbsolute, join, resolve, sep } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import type { PluginContext, Plugin as RolldownPlugin } from 'rolldown';
import { ResolverFactory } from 'rolldown/experimental';
import { transformSync } from 'rolldown/utils';
import type { Environment, Plugin } from 'vite';
import {
  expandModule,
  exportsOf,
  MacroError,
  mayHaveUse,
  type DecodedSourceMap,
  type MacroLookup,
} from './expand.ts';
import type { Macro, MacroDiagnostic } from './types.ts';

export type { DecodedSourceMap } from './expand.ts';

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

/**
 * What the expansion reads of a plugin's context: its resolver, its list of
 * watched files and its errors, and the host's environment where the context
 * has one. On Vite's dev server the environment's dependency optimizer tells
 * the file that an optimized copy bundles. A hook's `this` in Vite 8 and in
 * tsdown is one.
 */
export type ExpansionContext = Pick<
  PluginContext,
  'resolve' | 'addWatchFile' | 'error'
> &
  Readonly<{ environment?: Environment }>;

/**
 * A module's text with its macros expanded, and its source map, whose
 * mappings are decoded: a plain object, in the shape that
 * `RolldownMagicString`'s `generateDecodedMap` gives.
 */
export type ExpandedModule = Readonly<{
  code: string;
  map: DecodedSourceMap;
}>;

/**
 * The `api` of the expansion plugin, which `macros()` names `ydinjs-macros`.
 * A plugin that reads another module's source, as
 * `@ydinjs/vite-traits-plugin` reads a trait, finds this plugin among its
 * build's plugins by that name, and reads the module through it as this build
 * expands it.
 */
export type MacrosApi = Readonly<{
  /**
   * Expands the macros of module `id`, whose text is `code`, as the module's
   * own transform would, with the same lookup, allow list and diagnostics. It
   * resolves and watches files through `context`, so a macro module that the
   * expansion uses is watched for the module that `context` transforms.
   *
   * Gives `undefined` when the module has no macro. A diagnostic throws
   * through `context.error`, with a message that names `id` and the line and
   * column in `code`, each from 1.
   */
  expand(
    context: ExpansionContext,
    code: string,
    id: string,
  ): Promise<ExpandedModule | undefined>;
}>;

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
 * The dependency optimizer of the environment that transforms the module, on
 * Vite's dev server. It alone knows which files are its own: `cacheDir` moves
 * them.
 */
function optimizerOf({ environment }: ExpansionContext) {
  return environment?.mode === 'dev' ? environment.depsOptimizer : undefined;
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

  const lookupFrom =
    (context: ExpansionContext, file: string): MacroLookup =>
    async (specifier) => {
      const resolved = await context.resolve(specifier, file, {
        skipSelf: true,
      });
      let target: string | undefined;

      if (resolved && !resolved.external) {
        const file = fileOf(resolved.id);

        // A module with no file, as a virtual module, has no macro.
        if (!isAbsolute(file)) {
          return undefined;
        }

        const optimizer = optimizerOf(context);

        if (optimizer?.isOptimizedDepFile(file)) {
          // The dev server gives the optimizer's copy of a dependency, which
          // has no sibling. The import's code is the file that the copy
          // bundles, which the optimizer records as its entry's `src`.
          target = optimizer.metadata.depInfoList.find(
            (info) => info.file === file && info.src,
          )?.src;

          if (!target) {
            throw new MacroError(
              'macro-unresolved',
              `'${specifier}' resolves to an optimized copy whose source the optimizer doesn't name`,
            );
          }
        } else {
          target = file;
        }
      } else if (isBuiltin(specifier)) {
        // A built-in module of the host, as `node:fs`, has no file either.
        return undefined;
      } else {
        target = resolveAsImport(specifier, file);
      }

      if (!target) {
        throw new MacroError(
          'macro-unresolved',
          `'${specifier}' doesn't resolve, so its import can't be told from a macro's`,
        );
      }

      const sibling = siblingOf(target);
      let modified: number;

      try {
        modified = (await stat(sibling)).mtimeMs;
      } catch {
        return undefined;
      }

      // A change of the macro module can change what the importer expands.
      context.addWatchFile(sibling);

      let names: Promise<ReturnType<typeof exportsOf>> | undefined;
      let module: Promise<Record<string, Macro | undefined>> | undefined;

      const run = async () => {
        const real = await realpath(target);

        if (real.split(sep).includes('node_modules')) {
          const name = await packageName(real);

          if (name !== OWN_PACKAGE && (!name || !allow.has(name))) {
            throw new MacroError(
              'macro-not-allowed',
              `macros of '${name ?? real}' aren't allowed: list the package in the plugin's \`allow\``,
            );
          }
        }

        // Node caches a module by URL, so an edited macro module is
        // imported again under a new query.
        return (await import(
          `${pathToFileURL(await realpath(sibling)).href}?t=${modified}`
        )) as Record<string, Macro | undefined>;
      };

      return {
        label: `'${sibling}'`,
        // Read from the text, so a dependency's macro module that the allow
        // list doesn't name never runs for a name that it doesn't export.
        exports: async (name) => {
          names ??= readFile(sibling, 'utf8').then((code) =>
            exportsOf(sibling, code),
          );
          const { names: exported, star } = await names;

          return star || exported.has(name);
        },
        macro: async (name) => {
          module ??= run();

          return (await module)[name];
        },
      };
    };

  /**
   * Expands module `id` through `context`. `undefined` when it has no macro,
   * and a diagnostic goes to `report`.
   */
  const expandWith = async (
    context: ExpansionContext,
    code: string,
    id: string,
    report: (diagnostic: MacroDiagnostic, file: string) => never,
  ) => {
    const file = fileOf(id);

    if (
      !CANDIDATE.test(file) ||
      DECLARATION.test(file) ||
      !mayHaveUse(code) ||
      // The optimizer's own modules, wherever `cacheDir` puts them, bundle
      // dependencies' built code, which holds no macro use. Expanding one
      // would look up a chunk that copies share, which names no source.
      optimizerOf(context)?.isOptimizedDepFile(file)
    ) {
      return undefined;
    }

    const result = await expandModule(code, file, lookupFrom(context, file));
    const [diagnostic] = result.diagnostics;

    if (diagnostic) {
      return report(diagnostic, file);
    }

    return result.code === undefined
      ? undefined
      : { code: result.code, map: result.map!, decodedMap: result.decodedMap! };
  };

  const api: MacrosApi = {
    async expand(context, code, id) {
      const result = await expandWith(context, code, id, (diagnostic, file) => {
        const lines = code.slice(0, diagnostic.pos).split('\n');

        return context.error(
          `[${diagnostic.code}] ${diagnostic.message}, at ${file}:${lines.length}:${lines.at(-1)!.length + 1}`,
        );
      });

      return (
        result && {
          code: result.code,
          map: result.decodedMap(),
        }
      );
    },
  };

  const expansion = {
    name: 'ydinjs-macros',
    enforce: 'pre',
    api,
    transform: {
      order: 'pre',
      async handler(code, id) {
        expanded.delete(id);

        const result = await expandWith(this, code, id, (diagnostic, file) =>
          this.error({
            message: `[${diagnostic.code}] ${diagnostic.message}`,
            id: file,
            pos: diagnostic.pos,
          }),
        );

        if (!result) {
          return null;
        }

        expanded.add(id);

        return { code: result.code, map: result.map.toString() };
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
