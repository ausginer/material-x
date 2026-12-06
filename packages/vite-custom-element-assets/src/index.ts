import { fileURLToPath, pathToFileURL } from 'node:url';
import { parsePartsParameter } from '@ydinjs/vite-traits-plugin/parts.js';
import {
  RolldownMagicString,
  VERSION,
  type Plugin as RolldownPlugin,
} from 'rolldown';
import type { Plugin } from 'vite';
import { compileCSS } from './css/css.ts';
import {
  acquireGeneration,
  discardGeneration,
  evaluate,
  releaseGeneration,
} from './css/generation.ts';
import { compileHTML, composeParts } from './html.ts';
import { loadPropList } from './utils.ts';

export type ConstructCSSTokensOptions = Readonly<{
  isProd?: boolean;
}>;

export type ConstructCSSStylesOptions = Readonly<{
  isProd?: boolean;
}>;

function normalizePath(target: string, base?: string): string {
  if (!base && !target.includes('?') && !target.includes('#')) {
    return target;
  }

  const url = new URL(
    target,
    base ? pathToFileURL(base) : pathToFileURL(process.cwd()),
  );

  url.search = '';
  url.hash = '';

  return fileURLToPath(url);
}

export function constructCSSStyles(
  options?: ConstructCSSStylesOptions,
): Plugin & RolldownPlugin {
  return {
    name: 'vite-construct-css-styles',
    enforce: 'pre',
    resolveId: {
      filter: {
        id: {
          include: /\.ctr\.css/u,
        },
      },
      order: 'pre',
      async handler(source, importer) {
        return await this.resolve(`${source}?raw`, importer, {
          skipSelf: true,
        });
      },
    },
    load: {
      filter: {
        id: {
          include: /\.ctr\.css/u,
        },
      },
      async handler(id) {
        const cleanId = normalizePath(id);
        const source = await this.fs.readFile(cleanId, { encoding: 'utf8' });
        const { code, map } = await compileCSS(
          pathToFileURL(cleanId),
          source,
          options,
        );

        this.addWatchFile(cleanId);

        return {
          code,
          map,
        };
      },
    },
  } satisfies Plugin;
}

/**
 * Compiles each `.tpl.html` import to a module whose default export is an
 * `HTMLTemplateElement`. An import whose specifier has a `parts` parameter,
 * which `@ydinjs/vite-traits-plugin` writes, gets the template composed with
 * the parts that the parameter states, and the host watches every file read.
 */
export function constructHTMLTemplate(): Plugin & RolldownPlugin {
  return {
    name: 'vite-construct-html-template',
    enforce: 'pre',
    resolveId: {
      filter: {
        id: {
          include: /\.tpl\.html/u,
        },
      },
      order: 'pre',
      async handler(source, importer, options) {
        if ('scan' in options && options.scan === true) {
          return source;
        }

        const query = source.indexOf('?');
        const resolved = await this.resolve(
          `${query < 0 ? source : source.slice(0, query)}?raw`,
          importer,
          {
            skipSelf: true,
          },
        );

        // A variant's query goes before `raw`: an id that ends in `.html`,
        // as a part's path does, is an HTML entry to Vite's build.
        return query < 0 || !resolved
          ? resolved
          : {
              ...resolved,
              id: `${resolved.id.split('?', 1)[0]!}?${source.slice(query + 1)}&raw`,
            };
      },
    },
    load: {
      filter: {
        id: {
          include: /\.tpl\.html/u,
        },
      },
      async handler(id) {
        const cleanId = normalizePath(id);
        const read = async (file: string): Promise<string> => {
          this.addWatchFile(file);

          return await this.fs.readFile(file, { encoding: 'utf8' });
        };
        const source = await read(cleanId);
        const parts = parsePartsParameter(id);
        const { code, map } = await compileHTML(
          parts ? await composeParts(source, cleanId, parts, read) : source,
          cleanId,
        );

        return {
          code,
          map,
        };
      },
    },
  } satisfies Plugin;
}

function normalizeOxcSetting(
  setting: string | RegExp | ReadonlyArray<string | RegExp> | null | undefined,
): ReadonlyArray<string | RegExp> {
  if (setting == null) {
    return [];
  }

  if (typeof setting === 'string' || setting instanceof RegExp) {
    return [setting];
  }

  return setting;
}

export function constructCSSTokens(
  options?: ConstructCSSTokensOptions,
): Plugin & RolldownPlugin {
  // Every entry this instance evaluated, and every file the generation
  // resolved while doing so. The pair is deliberately not a per-entry map: in
  // a shared generation a module already loaded for an earlier entry resolves
  // none of its own imports again, so an entry-scoped set names a median of
  // three files and leaves the rest of the graph unwatched. Every entry
  // depends on the generation's whole set.
  const entries = new Set<string>();
  const tracked = new Set<string>();
  let acquired = false;

  // Built on the first production transform, so that a tree without the
  // private-property list reads it only when it builds.
  let replaceList:
    | Promise<ReadonlyArray<readonly [RegExp, string]>>
    | undefined;

  return {
    name: 'vite-construct-css-tokens',
    enforce: 'pre',
    config(config) {
      if (config.oxc === false) {
        return null;
      }

      return {
        oxc: {
          ...config.oxc,
          exclude: [...normalizeOxcSetting(config.oxc?.exclude), /\.css\.ts/u],
          jsxRefreshExclude: [
            ...normalizeOxcSetting(config.oxc?.jsxRefreshExclude),
            /\.css\.ts/u,
          ],
        },
      };
    },
    resolveId: {
      filter: {
        id: {
          include: /\.css\.ts/u,
        },
      },
      order: 'pre',
      async handler(source, importer) {
        return await this.resolve(source, importer, {
          skipSelf: true,
        });
      },
    },
    load: {
      filter: {
        id: {
          include: /\.css\.ts/u,
        },
      },
      async handler(id) {
        const cleanId = normalizePath(id);

        if (!acquired) {
          acquired = true;
          acquireGeneration();
        }

        const { code: source, deps } = await evaluate(cleanId);

        entries.add(cleanId);

        for (const dep of deps) {
          tracked.add(dep);
          this.addWatchFile(dep);
        }

        const { code, map } = await compileCSS(
          pathToFileURL(cleanId),
          source,
          options,
        );

        this.addWatchFile(cleanId);

        return {
          code,
          map,
          moduleType: 'js',
        };
      },
    },
    ...(options?.isProd
      ? {
          transform: {
            filter: {
              id: {
                include: /\.(?:ts|tsx)/u,
                exclude: /\.css\.ts/u,
              },
            },
            async handler(code, id, meta) {
              replaceList ??= loadPropList().then((list) =>
                Object.entries(list).map(
                  ([name, value]) =>
                    [new RegExp(`['"]${name}['"]`, 'gu'), value] as const,
                ),
              );
              const replacements = await replaceList;

              // A host that offers `meta.magicString` accepts back its own
              // instance, which is edited when it is of this module's class.
              // A host that offers none, as Vite 8.1 to 8.3, is taken to
              // accept this module's class when it runs the same rolldown
              // version.
              const offered = meta != null && 'magicString' in meta;
              const host = offered ? meta.magicString : undefined;
              const native = offered
                ? host instanceof RolldownMagicString
                : this.meta.rolldownVersion === VERSION;
              const s =
                host instanceof RolldownMagicString
                  ? host
                  : new RolldownMagicString(code);

              for (const [pattern, short] of replacements) {
                s.replaceRegex(pattern, `'${short}'`);
              }

              if (!s.hasChanged()) {
                return null;
              }

              // The host derives the source map from a magic string it accepts
              // over its native channel. It doesn't recognize a magic string of
              // another binding's class and would drop the edit, so any other
              // host gets a string and a source map.
              return native
                ? { code: s }
                : {
                    code: s.toString(),
                    map: s
                      .generateMap({
                        source: normalizePath(id),
                        includeContent: true,
                        hires: true,
                      })
                      .toString(),
                  };
            },
          },
        }
      : {}),
    // Discards the generation so the next request evaluates the whole graph
    // against current files. Vite calls this for the client environment on
    // every watched change, and Rolldown calls it on a build rebuild, which is
    // the pair of paths a `.css.ts` graph is generated from.
    watchChange(id) {
      if (tracked.has(id) || id.endsWith('.css.ts')) {
        discardGeneration();
      }
    },
    // The generation belongs to the process, so the last consumer to leave
    // terminates it. Vite's plugin container calls this unconditionally when a
    // dev server closes, and Rolldown calls it from the `finally` that closes
    // a build — including a failing one.
    closeBundle() {
      if (acquired) {
        acquired = false;
        releaseGeneration();
      }
    },
    handleHotUpdate: {
      handler({ file, server, timestamp }) {
        // A shared input rather than an entry: inside one generation every
        // entry reaches the whole dependency set, so a change to any member
        // invalidates all of them and not merely the entry that happened to
        // resolve it first. An entry's own edit is left to Vite, which already
        // holds it in the module graph.
        if (!tracked.has(file) || entries.has(file)) {
          return undefined;
        }

        return entries
          .values()
          .flatMap((entry) => [
            ...(server.moduleGraph.getModulesByFile(entry) ?? []),
          ])
          .map((mod) => {
            server.moduleGraph.invalidateModule(
              mod,
              undefined,
              timestamp,
              true,
            );

            return mod;
          })
          .toArray();
      },
    },
  } satisfies Plugin;
}
