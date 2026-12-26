import { access, readFile } from 'node:fs/promises';
import {
  SourceMap,
  type SourceMapPayload,
  type SourceMapping,
} from 'node:module';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import {
  RolldownMagicString,
  VERSION,
  type Plugin as RolldownPlugin,
  type PluginContext,
  type TransformPluginContext,
} from 'rolldown';
import { ResolverFactory } from 'rolldown/experimental';
import type {
  createIdResolver,
  DevEnvironment,
  Environment,
  Plugin,
} from 'vite';
import { importsAttribute, lowerAttributes } from './attributes/lower.ts';
import {
  baseStaticKind,
  chainTraits,
  findSites,
  listTraits,
  reachTraits,
  traitIdentities,
  type ListedTrait,
  type Site,
} from './composition/annotation.ts';
import { linkConverters, mayReadConverters } from './composition/converters.ts';
import { packageOf, subpathsTo } from './composition/declarations.ts';
import {
  lowerCompositions,
  type AnalyzedComposition,
} from './composition/lower.ts';
import {
  checkComponentFields,
  checkLanguages,
  checkLayers,
  checkMemberScope,
  checkMergedStatics,
  checkPrivateNames,
  constructorSite,
  copiesInstanceState,
  staticKinds,
} from './composition/rules.ts';
import {
  moduleCtx,
  normalizeTraitClass,
  queryOf,
  reachImports,
  type ModuleCtx,
  type Resolver,
} from './composition/trait-class.ts';
import { transformTraitModule } from './composition/trait-module.ts';
import { moveExportBeforeDecorators } from './declaration-doc.ts';
import {
  CODE,
  diagnosticText,
  fail,
  FlattenerError,
  type FlattenerWarning,
} from './diagnostics.ts';
import type { StaticKind, TraitIR } from './ir.ts';
import {
  invalidateModule,
  parseModule,
  removeImports,
  type ImportRemovals,
  type ModuleLoader,
} from './syntax.ts';
import { typesResolver } from './types-resolver.ts';

/** A module of an installed package. */
const IN_NODE_MODULES = /[\\/]node_modules[\\/]/u;

/** Only JavaScript and TypeScript modules are candidates. */
const CANDIDATE = /\.[cm]?[jt]sx?$/u;

/**
 * A module that names `trait` can hold a trait class or misuse the decorator,
 * which the trait module's transform reports.
 */
const TRAIT_WORD = /\btrait\b/u;

/**
 * How the host builds. Only an application build deletes a trait's instance
 * members, because nothing copies from its output; a library's output is what
 * another package copies from, and the dev server serves source.
 */
export type BuildKind = 'library' | 'application' | 'serve';

type Emitted = Readonly<{ code: RolldownMagicString | string; map?: string }>;

/** What a transform's host passes as the handler's third argument. */
type TransformMeta = Readonly<{ magicString?: RolldownMagicString }>;

/**
 * The magic string that a transform edits. It is the host's own instance when
 * that is of this module's `RolldownMagicString` class, which is the class the
 * host accepts back, and a new one otherwise.
 */
function editable(
  code: string,
  meta: TransformMeta | undefined,
  kind: BuildKind,
): () => RolldownMagicString {
  return () => {
    const host = kind === 'serve' ? undefined : meta?.magicString;

    return host instanceof RolldownMagicString
      ? host
      : new RolldownMagicString(code);
  };
}

/**
 * A transform's result. A magic string goes back as it is when the host
 * accepts it, and the host derives the map from it. Any other magic string
 * becomes a string and a source map: the dev server's plugin container passes
 * `code` on to native transforms that read only a string, and a host doesn't
 * recognize a magic string of another binding's class, so it would drop the
 * edit.
 *
 * A host that offers `meta.magicString` accepts its own instance. A host that
 * offers none, as Vite 8.1 to 8.3, is taken to accept this module's class when
 * it runs the same rolldown version.
 *
 * @param rolldownVersion - The rolldown version that the host runs.
 */
function emit(
  magic: RolldownMagicString,
  id: string,
  meta: TransformMeta | undefined,
  kind: BuildKind,
  rolldownVersion: string,
): Emitted {
  const native =
    kind !== 'serve' &&
    (meta && 'magicString' in meta
      ? magic === meta.magicString
      : rolldownVersion === VERSION);

  return native
    ? { code: magic }
    : {
        code: magic.toString(),
        map: magic
          .generateMap({ source: id, includeContent: true, hires: true })
          .toString(),
      };
}

/**
 * The dependency optimizer of the environment that transforms the module, on
 * Vite's dev server. It alone knows which files are its own: `cacheDir` moves
 * them. A context of another host has no environment.
 */
function optimizerOf({ environment }: Readonly<{ environment?: Environment }>) {
  return environment?.mode === 'dev' ? environment.depsOptimizer : undefined;
}

/** Whether the host is a dev server, which serves the module. */
function isServed<T extends Readonly<{ environment?: Environment }>>(
  context: T,
): context is T & Readonly<{ environment: DevEnvironment }> {
  return context.environment?.mode === 'dev';
}

/** Whether the host is Vite. A context of another host has no environment. */
function isVite({
  environment,
}: Readonly<{ environment?: Environment }>): boolean {
  return environment !== undefined;
}

/**
 * Whether the plugin transforms module `id`. The optimizer's own modules
 * bundle packages' built code, and the dev server serves them as the optimizer
 * wrote them.
 */
function isCandidate(
  context: Readonly<{ environment?: Environment }>,
  id: string,
): boolean {
  return CANDIDATE.test(id) && !optimizerOf(context)?.isOptimizedDepFile(id);
}

/** Vite's own resolver, as {@link createIdResolver} gives it. */
type IdResolver = ReturnType<typeof createIdResolver>;

/**
 * Whether `specifier` names a built-in of the runtime that runs the modules of
 * the environment. Vite states these for an environment that a server runs, and
 * none for a page. A context of another host has no environment.
 */
function isRuntimeBuiltin(
  { environment }: Readonly<{ environment?: Environment }>,
  specifier: string,
): boolean {
  return (
    environment?.config.resolve.builtins.some((builtin) =>
      typeof builtin === 'string'
        ? builtin === specifier
        : builtin.test(specifier),
    ) ?? false
  );
}

/**
 * The id that the dev server's host gives an import, with the project's
 * plugins. With `scan`, which Vite's own scanner sets and its declarations
 * leave out, the host registers nothing with the optimizer.
 */
async function servedId(
  environment: DevEnvironment,
  specifier: string,
  importer: string,
): Promise<string | undefined> {
  const options: Parameters<
    DevEnvironment['pluginContainer']['resolveId']
  >[2] & { scan: boolean } = { scan: true };

  return (
    await environment.pluginContainer.resolveId(specifier, importer, options)
  )?.id;
}

/**
 * Vite's ids of the empty module that a browser gets in place of a built-in, or
 * of a module that a manifest's `browser` field leaves out.
 */
const BROWSER_EXTERNAL = /^__vite-browser-external.*$/u;

/** What an import gives a module. */
type Given = Readonly<{
  /** The module's id as the host has it, with its query. */
  id?: string;
  /** The file, when the module is one as it is on disk. */
  file?: string | null;
  /** Whether the build leaves the module out. */
  isOut?: boolean;
}>;

/**
 * The file of module `id`, which `specifier` gives, and `null` when the id isn't
 * a path or has a query that the specifier doesn't, which a plugin added.
 */
function plainFile(id: string, specifier: string): string | null {
  return isAbsolute(id) && queryOf(id) === queryOf(specifier)
    ? id.split('?', 1)[0]!
    : null;
}

/** The edits that lower a module's layer (b), or `null` when it has none. */
function lowering(id: string, code: string): RolldownMagicString | null {
  if (!code.includes('attribute')) {
    return null;
  }
  const program = parseModule(id, code);

  return importsAttribute(program) ? lowerAttributes(code, program) : null;
}

/** A module's text as the flattener reads it: with layer (b) lowered. */
function lowered(id: string, code: string): string {
  return lowering(id, code)?.toString() ?? code;
}

/**
 * A module's text with its macros expanded, and its source map with its
 * mappings decoded, as the `api` gives them.
 */
type Expansion = Readonly<{
  code: string;
  map: Readonly<{ mappings: DecodedMappings }>;
}>;

/**
 * The `api` of `@ydinjs/macros`'s expansion plugin, which `macros()` names
 * `ydinjs-macros`. The flattener doesn't depend on the package, so it states
 * what it reads of the `api` here.
 */
type MacrosApi = Readonly<{
  expand(
    context: PluginContext,
    code: string,
    id: string,
  ): Promise<Expansion | undefined>;
}>;

/** The expansion plugin among a build's plugins, by its name. */
function macrosApi(plugins: unknown): MacrosApi | undefined {
  const list: unknown[] = Array.isArray(plugins) ? plugins.flat(Infinity) : [];
  const found = list.find(
    (plugin) =>
      typeof plugin === 'object' &&
      plugin !== null &&
      (plugin as { name?: unknown }).name === 'ydinjs-macros',
  ) as { api?: MacrosApi } | undefined;

  return found?.api;
}

/** A decoded source map's mappings: per line, `[column, source, line, column]`. */
type DecodedMappings = ReadonlyArray<ReadonlyArray<readonly number[]>>;

/**
 * The place, `[line, column]` from 0, in the source of decoded `mappings`, of
 * a generated place. The maps are hires, so text outside the edits has a
 * segment per character. Text that an edit wrote has at most one, at its
 * start, so a place in it is where the edit is in the source: the last segment
 * before the place, on its line or an earlier one.
 */
function originalPlace(
  mappings: DecodedMappings,
  line: number,
  column: number,
): [number, number] {
  const segment =
    mappings[line]?.findLast(([start]) => start! <= column) ??
    mappings
      .slice(0, line)
      .findLast(({ length }) => length > 0)!
      .at(-1)!;

  return [segment[2]!, segment[3]!];
}

/** The place, `[line, column]` from 0, of offset `pos` in `text`. */
function placeIn(text: string, pos: number): [number, number] {
  const lines = text.slice(0, pos).split('\n');

  return [lines.length - 1, lines.at(-1)!.length];
}

/** The offset in `text` of a place from 0. */
function offsetOf(text: string, line: number, column: number): number {
  return text
    .split('\n')
    .slice(0, line)
    .reduce((offset, { length }) => offset + length + 1, column);
}

/** The lines of `text` around a place from 0, with a mark under the place. */
function codeFrame(text: string, line: number, column: number): string {
  const all = text.split(/\r?\n/u);
  const first = Math.max(0, line - 2);
  const lines = all.slice(first, line + 3);
  const width = String(first + lines.length).length;
  const rows = lines.map(
    (source, index) =>
      `${String(first + index + 1).padStart(width)} | ${source}`,
  );
  // The spaces keep each tab, so the mark is under the place at any tab width.
  const indent = all[line]!.slice(0, column).replaceAll(/\S/gu, ' ');
  rows.splice(line - first + 1, 0, `${' '.repeat(width)} | ${indent}^`);

  return rows.join('\n');
}

/** What a host is given of a diagnostic in the module that it transforms. */
type HostDiagnostic = Readonly<{
  message: string;
  id: string;
  pos?: number;
  /** The line from 1 and the column from 0, as Rollup counts them. */
  loc?: { file: string; line: number; column: number };
  frame?: string;
}>;

/**
 * The diagnostic at offset `pos` of `code`, the text of module `id` that
 * `context`'s transform got, with its place as written.
 *
 * Vite's dev server maps the place of an offset back itself, and makes the
 * frame from `code`. In a build, the host's source map gives the place. It
 * covers every plugin that changed the text before. The diagnostic has a
 * position only when that map has the module's own text with the place, and
 * always has its message.
 */
function hostDiagnostic(
  context: TransformPluginContext,
  kind: BuildKind,
  id: string,
  code: string,
  { code: name, message, pos }: FlattenerError | FlattenerWarning,
): HostDiagnostic {
  const diagnostic = { message: diagnosticText(name, message), id };
  if (pos === undefined || kind === 'serve') {
    return { ...diagnostic, pos };
  }
  const map = context.getCombinedSourcemap();
  const {
    originalSource = '',
    originalLine = 0,
    originalColumn = 0,
  } = new SourceMap(map as unknown as SourceMapPayload).findEntry(
    ...placeIn(code, pos),
  ) as Partial<SourceMapping>;
  // Rolldown declares a text for each source, but a map from another plugin can
  // lack one or all.
  const texts = map.sourcesContent as ReadonlyArray<string | null> | undefined;
  const text =
    originalSource.split('?', 1)[0] === id
      ? texts?.[map.sources.indexOf(originalSource)]
      : null;
  const line = text?.split(/\r?\n/u)[originalLine];

  return text == null || line === undefined || originalColumn > line.length
    ? diagnostic
    : {
        ...diagnostic,
        pos: offsetOf(text, originalLine, originalColumn),
        loc: { file: id, line: originalLine + 1, column: originalColumn },
        frame: codeFrame(text, originalLine, originalColumn),
      };
}

/**
 * A place, `[line, column]` from 0, of module `file` with its macros expanded
 * by `expansion`, or as written without one, as `file:line:column` of the file
 * as written, each from 1, as an editor opens it.
 */
function writtenPlace(
  file: string,
  place: [number, number],
  expansion: Expansion | undefined,
): string {
  const [line, column] = expansion
    ? originalPlace(expansion.map.mappings, ...place)
    : place;

  return `${file}:${line + 1}:${column + 1}`;
}

/**
 * {@link lowered} for a module that another one reads. Layer (b)'s errors are
 * at offsets of `code`, the text before the lowering, so their message names
 * the place in the module, and they have no position in the module that reads
 * it.
 *
 * @param expansion - The expansion that `code` is of, when it is of one.
 */
function loweredForReader(
  id: string,
  code: string,
  expansion?: Expansion,
): string {
  try {
    return lowered(id, code);
  } catch (error) {
    if (error instanceof FlattenerError) {
      const place = writtenPlace(id, placeIn(code, error.pos!), expansion);
      throw new FlattenerError(error.code, `${error.message}, at ${place}`);
    }

    throw error;
  }
}

/**
 * A loader through the host's resolver, and Node's resolution for a package that
 * the build leaves external. Each path that it gives has the separators of the
 * host's own ids, so one file has one id. On Vite's dev server, an import that
 * resolves to the dependency optimizer's copy of a package gives the package's
 * own file, as in a build. An import in such a file gives the file that the
 * optimizer bundles for it, through `resolveBundled`: the host would answer it
 * from the project's entries, whose package can be of another version, and would
 * register what it doesn't have, which reloads the page.
 *
 * It reads a module for its code with the build's macros expanded, when the
 * build has `@ydinjs/macros`'s expansion, in `context`, so the component that
 * `context` transforms watches the macro modules that the expansion uses. It
 * reads a module for what it declares as written: the expansion resolves a
 * macro's import through the host, and on Vite's dev server a resolution
 * from a module that the host never loads registers a dependency that the
 * optimizer didn't find, which reloads the page.
 */
function hostLoader(
  context: PluginContext,
  macros: MacrosApi | undefined,
  resolveBundled: IdResolver | undefined,
): ModuleLoader &
  Readonly<{ place(file: string, pos: number): Promise<string> }> {
  // The expansions that the loader read, by module.
  const expansions = new Map<string, Expansion>();
  const optimizer = optimizerOf(context);
  // The package files that the dev server serves from the optimizer's copies.
  const bundled = new Set<string>();
  // The modules that the loader read of packages that the build leaves external.
  const external = new Set<string>();
  // Whether only a module outside the build imports each module that the build
  // would bundle.
  const outside = new Map<string, boolean>();
  // The specifiers, other than paths, that the loader resolved to each module
  // outside the build.
  const specifiers = new Map<string, Set<string>>();
  let resolvers: readonly ResolverFactory[] | undefined;
  const isOnServer =
    isServed(context) && context.environment.config.consumer === 'server';
  const resolveTypes = typesResolver();

  // Vite writes its ids with `/` on Windows too, and rolldown writes the
  // system's separator, as Node does.
  const asHost = (path: string): string =>
    isVite(context) ? path.replaceAll(sep, '/') : path;

  // The file that Node gives an import, for a package that the build leaves
  // external, or else the one for a browser, which Node has no condition for. A
  // package with the name of a built-in replaces it only where the host doesn't
  // say that a server runs the output: a browser gets the package.
  const installed = (specifier: string, importer: string): string | null => {
    if (isRuntimeBuiltin(context, specifier)) {
      return null;
    }
    resolvers ??= ['node', 'browser'].map(
      (platform) =>
        new ResolverFactory({ conditionNames: [platform, 'import'] }),
    );
    const dir = resolve(dirname(importer));
    for (const resolver of resolvers) {
      const { path } = resolver.sync(dir, specifier);
      if (path) {
        return asHost(path);
      }
    }

    return null;
  };

  // The file that the optimizer bundles for an import, found without the host.
  const bundledFile = async (
    specifier: string,
    importer: string,
  ): Promise<string | undefined> =>
    (await resolveBundled!(context.environment, specifier, importer))?.split(
      '?',
      1,
    )[0];

  const isExternal = (id: string): boolean =>
    external.has(id) || outside.get(id) === true;

  const addSpecifier = (id: string, specifier: string): void => {
    if (!specifier.startsWith('.')) {
      specifiers.set(id, (specifiers.get(id) ?? new Set()).add(specifier));
    }
  };

  // What an import gives, found without a registration with the optimizer.
  const given = async (specifier: string, importer: string): Promise<Given> => {
    try {
      if (isServed(context)) {
        // The module runner leaves a built-in's name to the server's runtime
        // before it asks a plugin.
        if (isRuntimeBuiltin(context, specifier)) {
          return { id: specifier };
        }
        const id = await servedId(context.environment, specifier, importer);

        return { id, file: id && plainFile(id, specifier) };
      }
      const resolved = await context.resolve(specifier, importer, {
        skipSelf: true,
      });

      return resolved?.external
        ? {
            id: resolved.id,
            file: installed(specifier, importer),
            isOut: true,
          }
        : {
            id: resolved?.id,
            file: resolved && plainFile(resolved.id, specifier),
          };
    } catch {
      // Vite throws for a subpath that `exports` doesn't name.
      return {};
    }
  };

  const isServerLoaded = (id: string): boolean =>
    isOnServer && IN_NODE_MODULES.test(id);

  const gives = async (
    specifier: string,
    id: string,
    importer: string,
  ): Promise<boolean> => {
    // The host of a page serves a module outside `node_modules` that has no copy
    // from its own file by every specifier.
    if (
      isServed(context) &&
      !isServerLoaded(id) &&
      (bundled.has(id) || IN_NODE_MODULES.test(id))
    ) {
      return false;
    }
    const { file, isOut = false } = await given(specifier, importer);

    // The host can bundle a module by one specifier and leave it out by another.
    return file === id && isOut === external.has(id);
  };

  const loadDeclared = async (id: string): Promise<string> =>
    loweredForReader(id, await readFile(id, 'utf8'));

  // The module that an import gives, as a path that the loader reads.
  const locate = async (
    specifier: string,
    importer: string,
  ): Promise<string | null> => {
    // The module runner leaves a package to the server also when the optimizer has
    // a copy of it, and the name is then the built-in, whatever is installed.
    if (isServed(context) && isRuntimeBuiltin(context, specifier)) {
      return null;
    }
    // A copy imports a package that `exclude` names through the host.
    if (
      bundled.has(importer) &&
      !optimizer!.options.exclude?.some(
        (name) => specifier === name || specifier.startsWith(`${name}/`),
      )
    ) {
      const source = await bundledFile(specifier, importer);
      if (!source || !isAbsolute(source)) {
        return null;
      }
      bundled.add(source);

      return source;
    }
    const resolved = await context.resolve(specifier, importer, {
      skipSelf: true,
    });
    if (resolved && !resolved.external) {
      const onDisk = resolved.id.split('?', 1)[0]!;
      if (optimizer?.isOptimizedDepFile(onDisk)) {
        // The copy has no `.d.ts` and may not be written yet. Its code is the
        // file that it bundles, which its entry names.
        const source = optimizer.metadata.depInfoList.find(
          ({ file, src }) => file === onDisk && src,
        )?.src;
        if (!source) {
          return null;
        }
        bundled.add(source);

        return source;
      }
      if (isAbsolute(onDisk)) {
        // The host gives a file for an external module's import of another
        // module of its package.
        if (external.has(importer) && /^[.#]/u.test(specifier)) {
          external.add(onDisk);
        }
        outside.set(
          onDisk,
          isExternal(importer) && outside.get(onDisk) !== false,
        );
        addSpecifier(onDisk, specifier);

        return onDisk;
      }
    }
    // The bundler gives no file to read for a package that it leaves external.
    // The package's built modules are on disk, and Node's resolution of an
    // import in the importer finds them.
    if (
      resolved?.external &&
      (!specifier.startsWith('.') || external.has(importer))
    ) {
      const path = installed(specifier, importer);
      if (path) {
        external.add(path);
        addSpecifier(path, specifier);
      }

      return path;
    }

    return null;
  };

  return {
    resolve: locate,
    load: async (id) => {
      const code = await readFile(id, 'utf8');
      const expansion = await macros?.expand(context, code, id);

      if (expansion) {
        expansions.set(id, expansion);
      }

      return loweredForReader(id, expansion?.code ?? code, expansion);
    },
    loadDeclared,
    resolveTypes: async (specifier, importer, id) => {
      const path = await resolveTypes(specifier, importer, id);

      return path && asHost(path);
    },
    fileOf: async (specifier, importer) => {
      const id = await locate(specifier, importer);
      if (!id || bundled.has(id)) {
        return id;
      }
      const { file } = await given(specifier, importer);
      if (!file) {
        return null;
      }
      try {
        await access(file);

        return id;
      } catch {
        // A plugin's id can be a path where no file is.
        return null;
      }
    },
    givesSame: async (candidate, consumer, specifier, writer) => {
      const [own, other] = await Promise.all([
        given(candidate, consumer),
        given(specifier, writer),
      ]);
      const [ownId, otherId] = [own, other].map(({ id }) =>
        id?.replace(BROWSER_EXTERNAL, ''),
      );

      return (
        // The host reports a name that gives nothing, or leaves it out of the
        // build. It would report a path in the component, which has none.
        (ownId !== undefined || !candidate.startsWith('.')) &&
        ownId === otherId &&
        own.file === other.file &&
        // The module runner can leave a package's name to Node, which loads what
        // is installed and no plugin's module.
        (!isOnServer ||
          installed(candidate, consumer) === installed(specifier, writer))
      );
    },
    gives,
    isExternal,
    isServerLoaded,
    // A specifier that the loader resolved can be one that only the module that
    // has it can use, so each candidate is resolved from the importer.
    packageSpecifier: async (id, importer) => {
      const candidates = [...(specifiers.get(id) ?? [])];
      const found = await packageOf({ loadDeclared }, id);
      if (found) {
        const { dir, name, exports = null } = found;
        const path = relative(dir, id).replaceAll('\\', '/');
        candidates.push(
          `${name}/${path}`,
          name,
          // A subpath that only a pattern gives counts where a server runs the
          // modules: the module's path is a second instance there, and an error
          // in a build that leaves the package external.
          ...subpathsTo(exports, `./${path}`)
            .filter(
              ({ subpath }) =>
                isServerLoaded(id) ||
                Object.keys(exports ?? {}).includes(subpath),
            )
            .map(({ subpath }) => name + subpath.slice(1)),
        );
      }
      for (const specifier of candidates) {
        // oxlint-disable-next-line no-await-in-loop
        if (await gives(specifier, id, importer)) {
          return specifier;
        }
      }

      return null;
    },
    // An entry of the optimizer is a specifier of its copy. A module that has none
    // gets one for its file, whether or not its package exports it, and the
    // optimizer then shares the module between that entry's copy and the others.
    bundledSpecifier: (id) => {
      if (!optimizer || !bundled.has(id)) {
        return null;
      }
      // The first start's scan has added the entries that the project imports:
      // the host waits for it before it gives a copy.
      const known = optimizer.metadata.depInfoList.find(
        ({ src }) => src === id,
      );
      if (known) {
        return known.id;
      }

      // Without discovery the optimizer takes no entry, and the module is served
      // from its own file.
      return optimizer.options.noDiscovery
        ? null
        : optimizer.registerMissingImport(`mxflat${id}`, id).id;
    },
    /**
     * Offset `pos` of the text that the loader read from module `file`, as
     * `file:line:column` of the file as written, each from 1, as an editor
     * opens it. The place is mapped back through the lowering of layer (b),
     * and then through the macros' expansion when the loader read the module
     * for its code. An error with an offset is reported from such a read, or
     * from the `.d.ts` of a module in built JavaScript, read as written.
     */
    place: async (file, pos) => {
      const expansion = expansions.get(file);
      const code = expansion?.code ?? (await readFile(file, 'utf8'));
      const magic = lowering(file, code);
      const place = magic
        ? originalPlace(
            magic.generateDecodedMap({ hires: true }).mappings,
            ...placeIn(magic.toString(), pos),
          )
        : placeIn(code, pos);

      return writtenPlace(asHost(file), place, expansion);
    },
  };
}

/** Analyzes one composition into what lowering reads. */
async function analyzeSite(
  r: Resolver,
  ctx: ModuleCtx,
  site: Site,
  listed: readonly ListedTrait[],
  warnings: FlattenerWarning[],
): Promise<AnalyzedComposition> {
  const pos = site.declarator.start;
  const refs = await reachTraits(r, site, listed);
  const traits: TraitIR[] = [];
  for (const ref of refs) {
    // oxlint-disable-next-line no-await-in-loop
    traits.push(await normalizeTraitClass(r, ref));
  }
  // A second copy of a trait with a constructor or private state would run
  // the constructor twice per instance, or hold a second set of fields.
  const stateful = refs.filter((_, index) =>
    copiesInstanceState(traits[index]!),
  );
  if (stateful.length > 0) {
    const composed = await chainTraits(r, ctx, site);
    const repeated = stateful.find((ref) =>
      traitIdentities(ref).some((identity) => composed.has(identity)),
    );
    if (repeated) {
      fail(
        CODE.TRAIT_LIST,
        `${repeated.name} has a constructor or private members, and the base's chain already composes it`,
        pos,
      );
    }
  }
  checkLanguages(refs, traits, ctx.id, pos);
  // Before the check of `super`, which a getter that extends the merged value
  // reads: only this error says what to write in its place.
  checkMergedStatics(site.consumer, traits, pos);
  const layers = checkLayers(site.consumer, traits, pos);
  warnings.push(...layers.warnings);
  const taken = await Promise.all(
    layers.traits.map((trait) => reachImports(r, trait)),
  );
  checkMemberScope(ctx, site.consumer, traits, pos);
  checkPrivateNames(site.consumer, traits, pos);
  checkComponentFields(site.consumer, traits);
  const base = site.call.arguments[0]!;
  const superClass = site.consumer.superClass!;
  const baseKinds = new Map<string, StaticKind | null>();
  for (const key of new Set(
    traits.flatMap((trait) => trait.statics.map((value) => value.key)),
  )) {
    // oxlint-disable-next-line no-await-in-loop
    baseKinds.set(key, await baseStaticKind(r, ctx, site, key));
  }
  const baseSource = ctx.code.slice(base.start, base.end);

  return {
    traits: taken,
    constructorSite: constructorSite(site.consumer, taken, pos),
    kinds: staticKinds(traits, { name: baseSource, kinds: baseKinds }, pos),
    baseSource,
    declarationSpan: [site.statement.start, site.statement.end],
    superClassSpan: [superClass.start, superClass.end],
    typesOnly: layers.typesOnly,
    consumer: site.consumer,
  };
}

/** What step 2 does to one module. */
export type FlattenResult = Readonly<{
  /** The edited module, or `null` when nothing changed. */
  magic: RolldownMagicString | null;
  warnings: readonly FlattenerWarning[];
  /** Modules the analysis read, for watch tracking. */
  dependencies: readonly string[];
}>;

/**
 * Step 2 for one module, whose layer (b) is already lowered: its trait
 * classes' transform, the links of its `converters(Trait)` calls, then the
 * flattening of its compositions. Throws a {@link FlattenerError} for a build
 * error.
 *
 * @param loader - Reads other modules, with layer (b) lowered.
 * @param createMagic - Gives the magic string of `code` that the edits go to.
 */
export async function flattenModule(
  code: string,
  id: string,
  kind: BuildKind,
  loader: ModuleLoader,
  createMagic: () => RolldownMagicString = () => new RolldownMagicString(code),
): Promise<FlattenResult> {
  const program = parseModule(id, code);
  const ctx = moduleCtx(id, code, program);
  const removals: ImportRemovals = new Map();
  const transformed = transformTraitModule(
    code,
    program,
    kind === 'application',
    removals,
    createMagic,
  );
  let magic = transformed;
  const edit = (): RolldownMagicString => {
    magic ??= createMagic();
    return magic;
  };
  const r: Resolver = {
    consumerId: id,
    loader,
    ctxCache: new Map([[id, ctx]]),
    importCache: new Map(),
    dependencies: new Set(),
  };
  await linkConverters(r, ctx, removals, edit);
  const sites = findSites(ctx);
  if (sites.length === 0) {
    if (magic) {
      removeImports(magic, code, removals);
    }
    return { magic, warnings: [], dependencies: [...r.dependencies] };
  }

  const warnings: FlattenerWarning[] = [];
  const lists: Array<readonly [Site, readonly ListedTrait[]]> = [];
  for (const site of sites) {
    // oxlint-disable-next-line no-await-in-loop
    lists.push([site, await listTraits(r, ctx, site)]);
  }
  const compositions: AnalyzedComposition[] = [];
  for (const [site, listed] of lists) {
    // oxlint-disable-next-line no-await-in-loop
    compositions.push(await analyzeSite(r, ctx, site, listed, warnings));
  }
  const lowering = edit();
  lowerCompositions(lowering, code, program, compositions, removals);
  // After every transform, so that a declaration they empty together goes
  // whole.
  removeImports(lowering, code, removals);

  return { magic: lowering, warnings, dependencies: [...r.dependencies] };
}

/** A module's text as the flattener reads it: with layer (b) lowered. */
export function lowerForAnalysis(id: string, code: string): string {
  return lowered(id, code);
}

/**
 * Builds the trait flattener: two `enforce: 'pre'` plugins, in this order.
 *
 * 1. `trait-attributes` lowers layer (b) in a trait's own module.
 * 2. `trait-flattener` transforms each trait module, so that a component can
 *    link its brand and statics, and then flattens each composition.
 *
 * The flattener reads every other module through a loader that applies step
 * 1, so a trait from the same package is read already lowered. An error fails
 * the build, and a conflict between two traits warns.
 */
export function viteTraitsPlugin(): Array<Plugin & RolldownPlugin> {
  let kind: BuildKind = 'library';
  // The expansion of `@ydinjs/macros`, when the build has it.
  let macros: MacrosApi | undefined;
  // Resolves an import as the dev server's dependency optimizer does when it
  // bundles a package: with Vite's alias and resolver, without the project's
  // plugins, and without a registration.
  let resolveBundled: IdResolver | undefined;

  const report = (
    context: TransformPluginContext,
    id: string,
    code: string,
    error: unknown,
  ): never => {
    if (error instanceof FlattenerError) {
      return context.error(hostDiagnostic(context, kind, id, code, error));
    }
    throw error;
  };

  const attributes: Plugin & RolldownPlugin = {
    name: 'trait-attributes',
    // Runs before every transform, so tsdown's declaration plugin records the
    // stage's output. The dev server emits no declarations.
    async load(id) {
      if (
        kind === 'serve' ||
        id.includes('?') ||
        !isAbsolute(id) ||
        !CANDIDATE.test(id)
      ) {
        return null;
      }
      let code: string;
      try {
        code = await readFile(id, 'utf8');
      } catch {
        // Not a file on disk: another plugin loads it.
        return null;
      }
      const stage = moveExportBeforeDecorators(id, code);
      if (!stage) {
        return null;
      }
      // A module that a plugin loads isn't watched unless the plugin says so,
      // and a rebuild must load the changed file again.
      this.addWatchFile(id);

      return {
        code: stage.toString(),
        map: stage
          .generateMap({ source: id, includeContent: true, hires: true })
          .toString(),
      };
    },
    // Vite's build and dev server give the plugins here, and rolldown, which
    // tsdown runs, gives them to `options`.
    options(input) {
      macros = macrosApi(input.plugins) ?? macros;

      return null;
    },
    async configResolved(config) {
      macros = macrosApi(config.plugins) ?? macros;

      if (config.command === 'serve') {
        kind = 'serve';
        // Loaded here alone, so a build with tsdown doesn't load Vite.
        const vite = await import('vite');
        resolveBundled = vite.createIdResolver(config, {
          asSrc: false,
          scan: true,
        });
      } else {
        kind = config.build.lib ? 'library' : 'application';
      }
    },
    transform(code, id, meta) {
      const cleanId = id.split('?', 1)[0]!;
      if (!isCandidate(this, cleanId) || !code.includes('attribute')) {
        return null;
      }
      try {
        const magic = lowerAttributes(
          code,
          parseModule(cleanId, code),
          editable(code, meta, kind),
        );

        return magic
          ? emit(magic, cleanId, meta, kind, this.meta.rolldownVersion)
          : null;
      } catch (error) {
        return report(this, cleanId, code, error);
      }
    },
  } satisfies Plugin;

  const flattener: Plugin & RolldownPlugin = {
    name: 'trait-flattener',
    watchChange(id) {
      invalidateModule(id);
    },
    async transform(code, id, meta) {
      const cleanId = id.split('?', 1)[0]!;
      if (!isCandidate(this, cleanId)) {
        return null;
      }
      if (
        !TRAIT_WORD.test(code) &&
        !code.includes('compose(') &&
        !code.includes('Symbol.hasInstance') &&
        !mayReadConverters(code)
      ) {
        return null;
      }
      const loader = hostLoader(this, macros, resolveBundled);
      try {
        const result = await flattenModule(
          code,
          cleanId,
          kind,
          loader,
          editable(code, meta, kind),
        );
        for (const dependency of result.dependencies) {
          this.addWatchFile(dependency);
        }
        for (const warning of result.warnings) {
          this.warn(hostDiagnostic(this, kind, cleanId, code, warning));
        }

        return result.magic
          ? emit(result.magic, cleanId, meta, kind, this.meta.rolldownVersion)
          : null;
      } catch (error) {
        // An error about a trait or a base's static in another file is at an
        // offset of that file's text. Rolldown gives a transform's error the id
        // of the module being transformed, and prints a `loc` as a line of that
        // module, so the message names the place, and the error has no
        // position.
        if (
          error instanceof FlattenerError &&
          error.id !== undefined &&
          error.id !== cleanId
        ) {
          return this.error(
            diagnosticText(
              error.code,
              `${error.message}, at ${await loader.place(error.id, error.pos!)}`,
            ),
          );
        }

        return report(this, cleanId, code, error);
      }
    },
  } satisfies Plugin;

  attributes.enforce = 'pre';
  flattener.enforce = 'pre';

  return [attributes, flattener];
}
