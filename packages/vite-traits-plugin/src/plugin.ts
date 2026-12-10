import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  RolldownMagicString,
  VERSION,
  type Plugin as RolldownPlugin,
  type PluginContext,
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
import {
  moveExportBeforeDecorators,
  positionWithoutStage,
} from './declaration-doc.ts';
import {
  CODE,
  diagnosticText,
  fail,
  FlattenerError,
  type FlattenerWarning,
} from './diagnostics.ts';
import type { StaticKind, TraitIR } from './ir.ts';
import {
  type DescriptorIndex,
  mayReadDescriptors,
  mayUseParts,
  transformParts,
} from './parts/parts.ts';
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
 * The `api` of `@ydinjs/macros`'s expansion plugin, which `macros()` names
 * `ydinjs-macros`. The flattener doesn't depend on the package, so it states
 * what it reads of the `api` here.
 */
type MacrosApi = Readonly<{
  expand(
    context: PluginContext,
    code: string,
    id: string,
  ): Promise<
    Readonly<{ code: string; map: Readonly<{ mappings: string }> }> | undefined
  >;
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

const BASE64 =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * The numbers of one segment of a source map's `mappings`. Each base64 digit
 * carries five bits of a number, least significant first, and 32 when another
 * digit follows; a number's lowest bit is its sign.
 */
function decodeSegment(segment: string): number[] {
  const numbers: number[] = [];
  let value = 0;
  let scale = 1;

  for (const char of segment) {
    const digit = BASE64.indexOf(char);
    value += (digit % 32) * scale;

    if (digit >= 32) {
      scale *= 32;
    } else {
      const magnitude = Math.floor(value / 2);

      numbers.push(value % 2 === 1 ? -magnitude : magnitude);
      value = 0;
      scale = 1;
    }
  }

  return numbers;
}

/**
 * The place, `[line, column]` from 0, in the source of a map's `mappings`,
 * of a generated place. The segment that starts the place's text carries it,
 * and a place with no segment stays.
 */
function originalPlace(
  mappings: string,
  line: number,
  column: number,
): [number, number] {
  const lines = mappings.split(';');
  let sourceLine = 0;
  let sourceColumn = 0;
  let found: [number, number] = [line, column];

  for (let index = 0; index <= line && index < lines.length; index += 1) {
    let generated = 0;

    for (const segment of lines[index]!.split(',')) {
      const fields = segment ? decodeSegment(segment) : [];
      generated += fields[0] ?? 0;

      // The source's line and column are relative across the lines.
      if (fields.length < 4) {
        continue;
      }

      sourceLine += fields[2]!;
      sourceColumn += fields[3]!;

      if (index === line && generated <= column) {
        found = [sourceLine, sourceColumn + column - generated];
      }
    }
  }

  return found;
}

/**
 * A loader through the host's resolver, and Node's for `@ydinjs/*` packages.
 * It reads each module with the build's macros expanded, when the build has
 * `@ydinjs/macros`'s expansion, in `context`, so the component that
 * `context` transforms watches the macro modules that the expansion uses.
 */
function hostLoader(
  context: PluginContext,
  macros: MacrosApi | undefined,
): ModuleLoader &
  Readonly<{ place(file: string, pos: number): Promise<string> }> {
  // The expansions that the loader read, by module.
  const expansions = new Map<
    string,
    Readonly<{ code: string; map: Readonly<{ mappings: string }> }>
  >();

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

      return lowered(id, expansion?.code ?? code);
    },
    /**
     * Offset `pos` of the text that the loader read from module `file`, as
     * `file:line:column` of the file as written, each from 1, as an editor
     * opens it. The place is mapped back through the lowering of layer (b),
     * and then through the macros' expansion.
     */
    place: async (file, pos) => {
      const expansion = expansions.get(file);
      const code = expansion?.code ?? (await readFile(file, 'utf8'));
      const magic = lowering(file, code);
      const lines = (magic?.toString() ?? code).slice(0, pos).split('\n');
      let line = lines.length - 1;
      let column = lines.at(-1)!.length;

      if (magic) {
        // Each segment is `[generated column, source, line, column]`, from 0.
        // A misuse is outside the edits, so the segment that starts its text
        // carries it to the file.
        const segment = magic
          .generateDecodedMap({ hires: true })
          .mappings[line]?.findLast(([start]) => start! <= column);

        if (segment) {
          column = segment[3]! + column - segment[0]!;
          line = segment[2]!;
        }
      }

      if (expansion) {
        [line, column] = originalPlace(expansion.map.mappings, line, column);
      }

      return `${file}:${line + 1}:${column + 1}`;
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
 * classes' transform, the links of its `converters(Trait)` calls, its parts,
 * then the flattening of its compositions. Throws a
 * {@link FlattenerError} for a build error.
 *
 * @param loader - Reads other modules, with layer (b) lowered.
 * @param createMagic - Gives the magic string of `code` that the edits go to.
 * @param descriptors - The descriptors of the modules that the parts step
 *   read, shared across one build's modules.
 */
export async function flattenModule(
  code: string,
  id: string,
  kind: BuildKind,
  loader: ModuleLoader,
  createMagic: () => RolldownMagicString = () => new RolldownMagicString(code),
  descriptors: DescriptorIndex = new Map(),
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
  await transformParts(
    code,
    id,
    program,
    loader,
    descriptors,
    removals,
    edit,
    r.dependencies,
  );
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
 *    link its brand and statics, composes each class's parts, and then
 *    flattens each composition.
 *
 * The flattener reads every other module through a loader that applies step
 * 1, so a trait from the same package is read already lowered. An error fails
 * the build, and a conflict between two traits warns.
 */
export function viteTraitsPlugin(): Array<Plugin & RolldownPlugin> {
  let kind: BuildKind = 'library';
  // The expansion of `@ydinjs/macros`, when the build has it.
  let macros: MacrosApi | undefined;

  // Per module id, the names that the classes whose `export` the `load` stage
  // moved are exported as.
  const moved = new Map<string, ReadonlySet<string>>();

  /** A diagnostic's position in `code`, as it would be without the stage. */
  const position = (
    id: string,
    code: string,
    pos: number | undefined,
  ): number | undefined => {
    const exports = moved.get(id);

    return exports && pos !== undefined
      ? positionWithoutStage(parseModule(id, code), code, exports, pos)
      : pos;
  };

  const report = (
    context: PluginContext,
    id: string,
    code: string,
    error: unknown,
  ): never => {
    if (error instanceof FlattenerError) {
      return context.error({
        message: diagnosticText(error.code, error.message),
        id,
        pos: position(id, code, error.pos),
      });
    }
    throw error;
  };

  // The descriptors of each module that the parts step read.
  const descriptors: DescriptorIndex = new Map();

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
        moved.delete(id);
        return null;
      }
      moved.set(id, stage.exports);
      // A module that a plugin loads isn't watched unless the plugin says so,
      // and a rebuild must load the changed file again.
      this.addWatchFile(id);

      return {
        code: stage.magic.toString(),
        map: stage.magic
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
      moved.delete(id);
      descriptors.delete(id);
    },
    async transform(code, id, meta) {
      const cleanId = id.split('?', 1)[0]!;
      if (!isCandidate(cleanId)) {
        return null;
      }
      const loader = hostLoader(this, macros);
      if (
        !TRAIT_WORD.test(code) &&
        !code.includes('compose(') &&
        !code.includes('Symbol.hasInstance') &&
        !mayReadConverters(code) &&
        !mayUseParts(code) &&
        !(await mayReadDescriptors(code, cleanId, loader, descriptors))
      ) {
        return null;
      }
      try {
        const result = await flattenModule(
          code,
          cleanId,
          kind,
          loader,
          editable(code, meta, kind),
          descriptors,
        );
        for (const dependency of result.dependencies) {
          this.addWatchFile(dependency);
        }
        for (const warning of result.warnings) {
          this.warn({
            message: diagnosticText(warning.code, warning.message),
            id: cleanId,
            pos: position(cleanId, code, warning.pos),
          });
        }

        return result.magic
          ? emit(result.magic, cleanId, meta, kind, this.meta.rolldownVersion)
          : null;
      } catch (error) {
        // A misuse in another module, such as a part's declaration that this
        // module reads, is at an offset of that module's text. Rolldown gives
        // a transform's error the id of the module being transformed, and
        // prints a `loc` as a line of that module, so the message names the
        // place, and the error has no position.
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
