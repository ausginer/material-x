import { readFile } from 'node:fs/promises';
import {
  SourceMap,
  type SourceMapPayload,
  type SourceMapping,
} from 'node:module';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  RolldownMagicString,
  VERSION,
  type Plugin as RolldownPlugin,
  type PluginContext,
  type TransformPluginContext,
} from 'rolldown';
import type { Plugin } from 'vite';
import { importsAttribute, lowerAttributes } from './attributes/lower.ts';
import {
  baseStaticKind,
  chainTraits,
  findSites,
  resolveTraits,
  traitIdentities,
  type Site,
} from './composition/annotation.ts';
import { linkConverters, mayReadConverters } from './composition/converters.ts';
import {
  lowerCompositions,
  type AnalyzedComposition,
} from './composition/lower.ts';
import {
  checkComponentFields,
  checkLanguages,
  checkLayers,
  checkMemberScope,
  checkPrivateNames,
  constructorSite,
  copiesInstanceState,
  staticKinds,
} from './composition/rules.ts';
import {
  moduleCtx,
  normalizeTraitClass,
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

function isCandidate(id: string): boolean {
  return CANDIDATE.test(id) && !id.includes('/node_modules/.vite/');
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
 * What a build's host gives of the source map of a module. Rolldown declares a
 * text for each source, but a map from another plugin can lack some or all.
 */
type HostSourceMap = Readonly<{
  sources: readonly string[];
  sourcesContent?: ReadonlyArray<string | null>;
  sourceRoot?: string;
}>;

/**
 * The file that `source`, a name in a source map of module `id`, stands for:
 * a path, or a URL when the map gives one, with no query. `root` is the map's
 * `sourceRoot`, which a host can leave beside names that it has made absolute.
 */
function sourceFile(id: string, source: string, root = ''): string {
  const name = source.split('?', 1)[0]!;
  if (isAbsolute(name)) {
    return resolve(name);
  }
  const full = root && !URL.canParse(name) ? `${root}/${name}` : name;

  return URL.parse(full)?.href ?? resolve(dirname(id), full);
}

/**
 * The diagnostic at offset `pos` of `code`, the text of module `id` that
 * `context`'s transform got, with its place as written.
 *
 * Vite's dev server maps the place of an offset back itself, and makes the
 * frame from `code`. In a build, the host's source map gives the place. It
 * covers every plugin that changed the text before, so it can lack a text or a
 * name, and has nothing for the place after a plugin that gave no map. The
 * diagnostic then has less of a position, or none, and always its message.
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
  const payload: unknown = context.getCombinedSourcemap();
  const { originalSource, originalLine, originalColumn } = new SourceMap(
    payload as SourceMapPayload,
  ).findEntry(...placeIn(code, pos)) as Partial<SourceMapping>;
  // A source that the map gives no name has an empty one.
  if (
    !originalSource ||
    originalLine === undefined ||
    originalColumn === undefined
  ) {
    return diagnostic;
  }
  // A map with several sources can put the place in another one. Rolldown
  // prints a `loc` after the module's own file, so the message names the place.
  const { sources, sourcesContent, sourceRoot } = payload as HostSourceMap;
  const file = sourceFile(id, originalSource, sourceRoot);
  if (file !== id && file !== pathToFileURL(id).href) {
    return {
      message: diagnosticText(
        name,
        `${message}, at ${file}:${originalLine + 1}:${originalColumn + 1}`,
      ),
      id,
    };
  }
  const loc = { file: id, line: originalLine + 1, column: originalColumn };
  const text = sourcesContent?.[sources.indexOf(originalSource)];
  if (text == null) {
    return { ...diagnostic, loc };
  }
  // A text without the place is of another file than the place, and nothing
  // says which of the two is the module's.
  const line = text.split(/\r?\n/u)[originalLine];

  return line === undefined || originalColumn > line.length
    ? diagnostic
    : {
        ...diagnostic,
        pos: offsetOf(text, originalLine, originalColumn),
        loc,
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
 * A loader through the host's resolver, and Node's for `@ydinjs/*` packages.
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
): ModuleLoader &
  Readonly<{ place(file: string, pos: number): Promise<string> }> {
  // The expansions that the loader read, by module.
  const expansions = new Map<string, Expansion>();

  return {
    resolve: async (specifier, importer) => {
      const resolved = await context.resolve(specifier, importer, {
        skipSelf: true,
      });
      if (resolved && !resolved.external) {
        const onDisk = resolved.id.split('?', 1)[0]!;
        if (onDisk.startsWith('/')) {
          return onDisk;
        }
      }
      // A workspace package is external to a consumer's build, so the bundler
      // gives no file to read. Its built modules are on disk, and Node finds
      // them.
      if (specifier.startsWith('@ydinjs/')) {
        try {
          return fileURLToPath(import.meta.resolve(specifier));
        } catch {
          return null;
        }
      }
      return null;
    },
    load: async (id) => {
      const code = await readFile(id, 'utf8');
      const expansion = await macros?.expand(context, code, id);

      if (expansion) {
        expansions.set(id, expansion);
      }

      return loweredForReader(id, expansion?.code ?? code, expansion);
    },
    loadDeclared: async (id) =>
      loweredForReader(id, await readFile(id, 'utf8')),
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

      return writtenPlace(file, place, expansion);
    },
  };
}

/** Analyzes one composition into what lowering reads. */
async function analyzeSite(
  r: Resolver,
  ctx: ModuleCtx,
  site: Site,
  warnings: FlattenerWarning[],
): Promise<AnalyzedComposition> {
  const pos = site.declarator.start;
  const refs = await resolveTraits(r, ctx, site);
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
  warnings.push(...checkLayers(site.consumer, traits, pos));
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
    traits,
    constructorSite: constructorSite(site.consumer, traits, pos),
    kinds: staticKinds(traits, { name: baseSource, kinds: baseKinds }, pos),
    baseSource,
    declarationSpan: [site.statement.start, site.statement.end],
    superClassSpan: [superClass.start, superClass.end],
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
    rebaseCache: new Map(),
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
  const compositions: AnalyzedComposition[] = [];
  for (const site of sites) {
    // oxlint-disable-next-line no-await-in-loop
    compositions.push(await analyzeSite(r, ctx, site, warnings));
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
        !id.startsWith('/') ||
        !isCandidate(id)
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
    configResolved(config) {
      macros = macrosApi(config.plugins) ?? macros;

      if (config.command === 'serve') {
        kind = 'serve';
      } else {
        kind = config.build.lib ? 'library' : 'application';
      }
    },
    transform(code, id, meta) {
      const cleanId = id.split('?', 1)[0]!;
      if (!isCandidate(cleanId) || !code.includes('attribute')) {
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
      if (!isCandidate(cleanId)) {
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
      const loader = hostLoader(this, macros);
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
