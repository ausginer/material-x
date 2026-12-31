/**
 * Normalizes a trait class into Trait IR: its brand, its methods and accessors
 * as copyable members, its private fields and its constructor's body, and its
 * static value fields with their kinds. Every name copied source reads that
 * crosses a module boundary becomes a link, and every private name in it is
 * recorded for renaming.
 */
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import type {
  Expression,
  MethodDefinition,
  Program,
  PropertyDefinition,
  Statement,
} from '@oxc-project/types';
import { CODE, fail } from '../diagnostics.ts';
import {
  collectReferences,
  type Fail,
  type References,
} from '../free-references.ts';
import type {
  BindingRef,
  ConstructorIR,
  CopiedSourceIR,
  FieldIR,
  MemberIR,
  MemberLinkIR,
  StaticIR,
  StaticKind,
  TraitIR,
} from '../ir.ts';
import {
  collectExportedNames,
  collectImports,
  collectTopBindings,
  collectTopClasses,
  collectTopLevelNames,
  parseModule,
  staticKeyName,
  syntheticExportName,
  unwrapTS,
  walk,
  type LocalImport,
  type ModuleLoader,
  type TopBinding,
  type TopClass,
} from '../syntax.ts';
import {
  declarationsOf,
  declaredClass,
  packageOf,
  staticField,
  type DeclarationScope,
  type ImportOrigin,
} from './declarations.ts';
import { kindOfType, kindOfValue } from './statics.ts';
import {
  brandConstants,
  brandName,
  findTraitInstall,
  staticValueName,
  traitLocalsOf,
  type TraitInstall,
} from './trait-module.ts';

/** A module as the analysis reads it, indexed once. */
export type ModuleCtx = Readonly<{
  id: string;
  code: string;
  program: Program;
  imports: ReadonlyMap<string, LocalImport>;
  bindings: ReadonlyMap<string, TopBinding>;
  classes: ReadonlyMap<string, TopClass>;
  exported: ReadonlyMap<string, readonly string[]>;
  topLevel: ReadonlySet<string>;
  traitLocals: ReadonlySet<string>;
  /** The exported `Symbol(<string>)` constants a built trait class can name. */
  brands: ReadonlySet<string>;
}>;

/** Indexes a parsed module. */
export function moduleCtx(
  id: string,
  code: string,
  program: Program,
): ModuleCtx {
  return {
    id,
    code,
    program,
    imports: collectImports(program),
    bindings: collectTopBindings(program),
    classes: collectTopClasses(program),
    exported: collectExportedNames(program),
    topLevel: collectTopLevelNames(program),
    traitLocals: traitLocalsOf(program),
    brands: brandConstants(program),
  };
}

/** State shared by the analysis of one consumer module. */
export type Resolver = Readonly<{
  consumerId: string;
  loader: ModuleLoader;
  ctxCache: Map<string, ModuleCtx>;
  /** The consumer's specifier for each import, by its module and specifier. */
  importCache: Map<string, Promise<string | null>>;
  /** Modules the analysis read, for watch tracking. */
  dependencies: Set<string>;
}>;

/** Loads, parses and indexes a module, once per analysis. */
export async function loadCtx(r: Resolver, id: string): Promise<ModuleCtx> {
  const cached = r.ctxCache.get(id);
  if (cached) {
    return cached;
  }
  r.dependencies.add(id);
  const code = await r.loader.load(id);
  const ctx = moduleCtx(id, code, parseModule(id, code));
  r.ctxCache.set(id, ctx);

  return ctx;
}

/**
 * Whether module `id` declares the top-level class `name`: from the text that
 * the analysis read for its code, or else read as written, since a module
 * that declares no such class is read only for what it declares.
 */
export async function declaresClass(
  r: Resolver,
  id: string,
  name: string,
): Promise<boolean> {
  const ctx = r.ctxCache.get(id);
  if (ctx) {
    return ctx.classes.has(name);
  }
  r.dependencies.add(id);

  return collectTopClasses(
    parseModule(id, await r.loader.loadDeclared(id)),
  ).has(name);
}

/** The query of a specifier, such as `?raw`, which its module's id doesn't have. */
export function queryOf(specifier: string): string {
  return /\?.*$/u.exec(specifier)?.[0] ?? '';
}

/** The path of module `id` from the consumer, as a specifier. */
function pathSpecifier(r: Resolver, id: string): string {
  const path = relative(dirname(r.consumerId), id).replaceAll('\\', '/');

  return path.startsWith('.') ? path : `./${path}`;
}

/**
 * The specifier that gives the consumer module `id` itself, and not another
 * version of it: `candidate` when it gives the module, the package's own
 * specifier for a module that the build doesn't bundle or that a server loads,
 * the name of the host's bundled copy when it serves the module from one, and
 * otherwise its path. `null` when no specifier gives a module that the build
 * doesn't bundle.
 *
 * @param query - The query that the import has. The host makes a module of its
 *   own for one, from the package's file.
 */
async function moduleSpecifier(
  r: Resolver,
  id: string,
  candidate: string | null,
  query = '',
): Promise<string | null> {
  const { loader, consumerId } = r;
  if (candidate && (await loader.gives(candidate, id, consumerId))) {
    return candidate;
  }
  const isExternal = loader.isExternal(id);
  if (!query && (isExternal || loader.isServerLoaded(id))) {
    const found = await loader.packageSpecifier(id, consumerId);
    if (found) {
      return found;
    }
  }
  if (isExternal) {
    return null;
  }

  return (
    (query ? null : loader.bundledSpecifier(id)) ?? pathSpecifier(r, id) + query
  );
}

/**
 * The specifier of a module that isn't a file on disk, such as a built-in or a
 * module that a plugin makes, which `specifier` gives in module `writer`: the
 * same specifier, or a relative one as written from the consumer, when it gives
 * the consumer the same module, and otherwise `null`.
 */
async function sharedSpecifier(
  r: Resolver,
  specifier: string,
  writer: string,
): Promise<string | null> {
  const { loader, consumerId } = r;
  const isRelative = specifier.startsWith('.');
  if (
    isRelative &&
    (loader.isExternal(writer) || loader.isServerLoaded(writer))
  ) {
    // The package can run the file on disk, which no plugin of the project
    // changes there.
    return null;
  }
  if (specifier.startsWith('#')) {
    // A name of a package's own `imports` means nothing in another package,
    // also when neither gets a module for it.
    const [own, other] = await Promise.all(
      [consumerId, writer].map(async (id) => await packageOf(loader, id)),
    );
    if (own?.dir !== other?.dir) {
      return null;
    }
  }
  const candidate = isRelative
    ? pathSpecifier(r, join(dirname(writer), specifier))
    : specifier;

  return (await loader.givesSame(candidate, consumerId, specifier, writer))
    ? candidate
    : null;
}

/**
 * The specifier the consumer imports trait `name`'s module `originId` through:
 * empty for the consumer itself, the consumer's own package specifier as it is,
 * and otherwise as {@link moduleSpecifier} gives it.
 *
 * A trait that no specifier reaches, where the build doesn't bundle its module,
 * fails at `pos`, an offset in the consumer.
 *
 * @param rawSpecifier - The specifier of the import that names the trait. Empty
 *   for a trait that the module of the list declares.
 * @param origin - The import that reaches `originId`. `undefined` only for the
 *   consumer itself.
 */
export async function consumerSpecifier(
  r: Resolver,
  originId: string,
  rawSpecifier: string,
  origin: ImportOrigin | undefined,
  name: string,
  pos: number,
): Promise<string> {
  if (originId === r.consumerId) {
    return '';
  }
  const { specifier, importer } = origin!;
  const named = rawSpecifier !== '' && !rawSpecifier.startsWith('.');
  if (named && importer === r.consumerId) {
    return rawSpecifier;
  }

  return (
    (await moduleSpecifier(r, originId, named ? rawSpecifier : null)) ??
    fail(
      CODE.TRAIT_UNRESOLVED,
      `trait ${name}, imported from ${specifier} by ${importer}, is in ${originId}, and none of the specifiers that the list is read through, the file's path in its package and the subpaths that exports names in full gives the component that file, whose path would bundle a second copy of it`,
      pos,
    )
  );
}

/**
 * The specifier that gives the consumer the module that `specifier` gives in
 * module `writer`. A relative import of a module in the consumer's own package
 * becomes its path from the consumer, and one in another package
 * `<name>/<path from the package root>` when that gives the module. A module
 * that isn't a file on disk is reached as {@link sharedSpecifier} gives it.
 * `null` when no specifier gives it.
 */
async function findImport(
  r: Resolver,
  specifier: string,
  writer: string,
): Promise<string | null> {
  const query = queryOf(specifier);
  const id = await r.loader.fileOf(specifier, writer);
  if (!id) {
    return await sharedSpecifier(r, specifier, writer);
  }
  if (!specifier.startsWith('.')) {
    return await moduleSpecifier(r, id, specifier, query);
  }
  const found = await packageOf(r.loader, id);
  if (!found) {
    return await moduleSpecifier(r, id, null, query);
  }
  const { dir, name } = found;
  // A consumer in the same package reaches the module by its path. Both ids
  // have the host's separators, so both start with the directory and the
  // separator after it.
  if (r.consumerId.startsWith(id.slice(0, dir.length + 1))) {
    return pathSpecifier(r, id) + query;
  }

  return await moduleSpecifier(
    r,
    id,
    `${name}/${relative(dir, id).replaceAll('\\', '/')}${query}`,
    query,
  );
}

/** {@link findImport}, once per import of a module. */
async function importSpecifier(
  r: Resolver,
  specifier: string,
  writer: string,
): Promise<string | null> {
  const key = `${writer}\0${specifier}`;
  const found = r.importCache.get(key) ?? findImport(r, specifier, writer);
  r.importCache.set(key, found);

  return await found;
}

/**
 * Trait `trait` with the consumer's own specifier in each link to a module that
 * the trait's module imports. A link is followed only here, once the trait has
 * just what the component takes from it: on a dev server, following one can
 * make the host bundle its module. A link that the consumer can't reach fails
 * at the code that reads it.
 */
export async function reachImports(
  r: Resolver,
  trait: TraitIR,
): Promise<TraitIR> {
  const reach = async <T extends CopiedSourceIR>(copied: T): Promise<T> => ({
    ...copied,
    links: await Promise.all(
      copied.links.map(async (link) => {
        const { writer, ...ref } = link.ref;
        if (!writer) {
          return link;
        }
        const specifier =
          (await importSpecifier(r, ref.specifier, writer.id)) ??
          fail(
            CODE.TRAIT_UNRESOLVED,
            `${trait.name} reads ${link.name}, imported from ${ref.specifier}, and no specifier gives the component the module that this gives the trait`,
            writer.pos,
            writer.id,
          );

        return { ...link, ref: { ...ref, specifier } };
      }),
    ),
  });

  return {
    ...trait,
    members: await Promise.all(trait.members.map(reach)),
    fields: await Promise.all(trait.fields.map(reach)),
    constructorBody:
      trait.constructorBody && (await reach(trait.constructorBody)),
  };
}

/**
 * How a name of the trait's module is reached from the consumer. A name that
 * the consumer can't reach fails at `pos`, the offset in that module of the
 * code that reads it.
 */
type Linker = (name: string, pos: number) => BindingRef;

/**
 * A linker for module `ctx`, reached from the consumer through `specifier`:
 *
 * - a value the module imports is imported again, from the module that the
 *   import gives there, which {@link reachImports} finds;
 * - a binding the module exports is imported from it;
 * - a private binding is imported under the build-only name the trait
 *   module's transform exports it as;
 * - in the consumer itself, every binding is used by its name.
 */
function linker(ctx: ModuleCtx, specifier: string, traitName: string): Linker {
  return (name, pos) => {
    if (specifier === '') {
      return { specifier: '', exportName: name, local: true };
    }
    const imported = ctx.imports.get(name);
    if (imported) {
      return {
        specifier: imported.specifier,
        exportName: imported.imported,
        writer: { id: ctx.id, pos },
      };
    }
    const exported = ctx.exported.get(name);
    if (exported) {
      return {
        specifier,
        exportName: exported.includes(name) ? name : exported[0]!,
      };
    }
    if (!ctx.bindings.has(name)) {
      return fail(
        CODE.TRAIT_MEMBER,
        `${traitName} reads ${name}, which isn't an import or a module variable`,
        pos,
        ctx.id,
      );
    }

    return {
      specifier,
      exportName: syntheticExportName(name),
      synthetic: name,
    };
  };
}

/** A trait class found in module `ctx`, and how the consumer reaches it. */
export type TraitRef = Readonly<{
  name: string;
  ctx: ModuleCtx;
  /** Specifier the consumer imports the module through; empty for itself. */
  specifier: string;
  /** The import that reaches the module, when another module imports it. */
  origin: ImportOrigin | undefined;
  install: TraitInstall;
  cls: TopClass;
}>;

/**
 * Copied source's links, globals and private names, from what the walk found
 * in it, with offsets from `base`, the source's start in its module.
 */
function copiedSource(
  ref: TraitRef,
  link: Linker,
  local: boolean,
  base: number,
  found: References,
  refuse: Fail,
): CopiedSourceIR {
  const className = ref.cls.node.id?.name;
  const links = new Map<string, MemberLinkIR>();
  const globals = new Set<string>();
  for (const reference of found.references) {
    const { name } = reference;
    if (name === className) {
      refuse(`it reads ${name}, the trait class`, reference.start);
    }
    if (!ref.ctx.topLevel.has(name)) {
      globals.add(name);
      continue;
    }
    if (reference.write && !local) {
      refuse(
        `it assigns ${name}, which an import can't assign`,
        reference.start,
      );
    }
    const linked = links.get(name) ?? {
      name,
      ref: link(name, reference.start),
      occurrences: [],
    };
    links.set(name, {
      ...linked,
      occurrences: [
        ...linked.occurrences,
        {
          start: reference.start - base,
          end: reference.end - base,
          shorthand: reference.shorthand,
        },
      ],
    });
  }

  return {
    source: '',
    links: [...links.values()],
    globals: [...globals],
    privateNames: found.privateNames.map(({ name, start, end }) => ({
      name,
      start: start - base,
      end: end - base,
    })),
  };
}

/**
 * A refusal of `trait-member` for the copied source of `ref`'s member
 * `member`, which starts at `at`.
 */
function refusal(ref: TraitRef, member: string, at: number): Fail {
  return (detail, pos) =>
    fail(
      CODE.TRAIT_MEMBER,
      `${ref.name}.${member}: ${detail}`,
      pos ?? at,
      ref.ctx.id,
    );
}

/** One copyable member: a method or an accessor half, static or not. */
function normalizeMember(
  ref: TraitRef,
  element: MethodDefinition,
  link: Linker,
  local: boolean,
): MemberIR {
  const privateKey =
    element.key.type === 'PrivateIdentifier' ? element.key : null;
  const isPrivate = privateKey !== null;
  const key = privateKey
    ? privateKey.name
    : staticKeyName(element.key, element.computed);
  const refuse = refusal(
    ref,
    `${isPrivate ? '#' : ''}${key ?? '[computed]'}`,
    element.start,
  );

  if (element.decorators.length > 0) {
    refuse('a member has a decorator');
  }
  if (key === undefined) {
    return refuse('its key is computed');
  }
  if (isPrivate && element.static) {
    refuse(
      'a static private member would be copied into each component; keep state shared across components in a module binding',
    );
  }

  const found = collectReferences(element.value, 'member', refuse);
  const [own] = found.privateNames;
  if (element.static && own) {
    refuse(
      `a static member reads #${own.name}, which only an instance has`,
      own.start,
    );
  }
  const copied = copiedSource(ref, link, local, element.start, found, refuse);

  return {
    ...copied,
    source: ref.ctx.code.slice(element.start, element.end),
    privateNames: privateKey
      ? [
          {
            name: key,
            start: privateKey.start - element.start,
            end: privateKey.end - element.start,
          },
          ...copied.privateNames,
        ]
      : copied.privateNames,
    key,
    kind: element.kind as MemberIR['kind'],
    static: element.static,
    private: isPrivate,
  };
}

/**
 * A private instance field. Its initializer reads no `this`, in an arrow
 * function or a nested function either, so its value can't depend on a field
 * or a constructor.
 */
function normalizeField(
  ref: TraitRef,
  element: PropertyDefinition & { key: { type: 'PrivateIdentifier' } },
  link: Linker,
  local: boolean,
): FieldIR {
  const { name } = element.key;
  const refuse = refusal(ref, `#${name}`, element.start);

  if (element.decorators.length > 0) {
    refuse('a field has a decorator');
  }
  let found: References = { references: [], privateNames: [] };
  if (element.value) {
    walk(element.value, (node) => {
      if (node.type === 'ThisExpression' || node.type === 'Super') {
        refuse(
          `its initializer reads ${node.type === 'Super' ? 'super' : 'this'}; a trait's field initializer has none, so set the field up in the constructor`,
          node.start,
        );
      }
    });
    found = collectReferences(element.value, 'initializer', refuse);
  }
  const copied = copiedSource(ref, link, local, element.start, found, refuse);

  return {
    ...copied,
    source: ref.ctx.code.slice(element.start, element.end),
    privateNames: [
      {
        name,
        start: element.key.start - element.start,
        end: element.key.end - element.start,
      },
      ...copied.privateNames,
    ],
    name,
  };
}

/** Whether `statement` is `super(…);`. */
function isSuperStatement(statement: Statement | undefined): boolean {
  return (
    statement?.type === 'ExpressionStatement' &&
    statement.expression.type === 'CallExpression' &&
    statement.expression.callee.type === 'Super'
  );
}

/**
 * The trait's `constructor() { super(); … }`. Its body, without `super();`,
 * runs in the component's constructor after the component's `super(…)`.
 */
function normalizeConstructor(
  ref: TraitRef,
  element: MethodDefinition,
  link: Linker,
  local: boolean,
): ConstructorIR {
  const refuse = refusal(ref, 'constructor', element.start);
  const { value } = element;
  const { body } = value;

  if (value.type === 'TSEmptyBodyFunctionExpression' || !body) {
    return refuse('a trait has one constructor and no overload signature');
  }
  if (element.decorators.length > 0 || element.accessibility) {
    refuse('a constructor has no modifier');
  }
  const [param] = value.params;
  if (param) {
    refuse(
      "a trait's constructor takes no parameters: the component's arguments go to the base",
      param.start,
    );
  }
  const [first, ...rest] = body.body;
  if (!isSuperStatement(first)) {
    if (rest.some((statement) => isSuperStatement(statement))) {
      refuse(
        "a statement comes before super(); it would run before the base's constructor",
        first!.start,
      );
    }
    refuse('the first statement is super();', body.start);
  }
  const call = (first as Statement & { expression: { arguments: unknown[] } })
    .expression;
  if (call.arguments.length > 0) {
    refuse(
      "super() takes no arguments: only the component's super(…) calls the base",
      first!.start,
    );
  }

  const found = collectReferences(rest, 'constructor', refuse);
  const copied = copiedSource(ref, link, local, body.start, found, refuse);

  return {
    ...copied,
    source: ref.ctx.code.slice(body.start, body.end),
    superCall: [first!.start - body.start, first!.end - body.start],
  };
}

/**
 * What each private name a trait declares is renamed with: `_` and a hash of
 * the specifier the component reaches the trait's module through and the
 * class name, so the output doesn't depend on the checkout.
 */
function privateSuffix(ref: TraitRef): string {
  const hash = createHash('sha1')
    .update(ref.specifier)
    .update('\0')
    .update(ref.cls.node.id?.name ?? ref.name)
    .digest('hex')
    .slice(0, 8);

  return `_${hash}`;
}

/** The value a static field's kind is read from when nothing declares it. */
function literalValue(ctx: ModuleCtx, value: Expression): Expression {
  const node = unwrapTS(value);
  if (node.type === 'Identifier') {
    const init = ctx.bindings.get(node.name)?.declarator.init;
    if (init) {
      return init;
    }
  }

  return value;
}

/**
 * Normalizes trait `ref` into Trait IR.
 *
 * @param r - The analysis state.
 * @param ref - The trait class.
 */
export async function normalizeTraitClass(
  r: Resolver,
  ref: TraitRef,
): Promise<TraitIR> {
  const { ctx, cls, name } = ref;
  const local = ref.specifier === '';
  const link = linker(ctx, ref.specifier, name);
  const members: MemberIR[] = [];
  const statics: StaticIR[] = [];
  const privateFields: Array<
    PropertyDefinition & { key: { type: 'PrivateIdentifier' } }
  > = [];
  let constructorBody: ConstructorIR | null = null;
  let scope: DeclarationScope | null | undefined;

  for (const element of cls.node.body.body) {
    switch (element.type) {
      case 'StaticBlock':
        return fail(
          CODE.TRAIT_MEMBER,
          `${name}: a trait has no static block`,
          element.start,
          ctx.id,
        );
      case 'MethodDefinition':
        if (element.kind === 'constructor') {
          if (constructorBody) {
            fail(
              CODE.TRAIT_MEMBER,
              `${name}.constructor: a trait has one constructor and no overload signature`,
              element.start,
              ctx.id,
            );
          }
          constructorBody = normalizeConstructor(ref, element, link, local);
          break;
        }
        // The generated brand install is neither copied nor merged.
        if (
          element !==
            (ref.install.kind === 'method' ? ref.install.method : null) &&
          element.value.type !== 'TSEmptyBodyFunctionExpression'
        ) {
          members.push(normalizeMember(ref, element, link, local));
        }
        break;
      case 'PropertyDefinition': {
        if (element.declare) {
          break;
        }
        if (!element.static) {
          if (element.key.type === 'PrivateIdentifier') {
            privateFields.push(
              element as PropertyDefinition & {
                key: { type: 'PrivateIdentifier' };
              },
            );
            break;
          }
          fail(
            CODE.TRAIT_FIELD,
            `${name}: a public instance field can't be copied; make it private, declare it, or write an accessor`,
            element.start,
            ctx.id,
          );
        }
        if (element.value === null) {
          break;
        }
        const key = staticKeyName(element.key, element.computed);
        if (element.key.type === 'PrivateIdentifier') {
          fail(
            CODE.TRAIT_MEMBER,
            `${name}.#${element.key.name}: a static private member would be copied into each component; keep state shared across components in a module binding`,
            element.start,
            ctx.id,
          );
        }
        if (key === undefined) {
          fail(
            CODE.TRAIT_MEMBER,
            `${name}: a static field's key is computed`,
            element.start,
            ctx.id,
          );
        }
        // oxlint-disable-next-line no-await-in-loop
        scope ??= await declarationsOf(r.loader, ctx.id, ctx.code, ref.origin);
        const type = scope
          ? staticField(declaredClass(scope, cls.node.id?.name ?? name), key)
              ?.typeAnnotation?.typeAnnotation
          : undefined;
        const refuse = (detail: string): never =>
          fail(
            CODE.STATIC_KIND,
            `${name}.${key} ${detail}`,
            element.start,
            ctx.id,
          );
        let kind: StaticKind | null;
        if (scope && type) {
          // oxlint-disable-next-line no-await-in-loop
          kind = (await kindOfType(r.loader, scope, type, refuse)) ?? 'simple';
        } else {
          kind = kindOfValue(literalValue(ctx, element.value), refuse);
        }
        const hoisted = staticValueName(cls.node.id?.name ?? name, key);
        statics.push({
          key,
          kind,
          value: local
            ? { specifier: '', exportName: hoisted, local: true }
            : { specifier: ref.specifier, exportName: hoisted },
        });
        break;
      }
      case 'AccessorProperty':
        return fail(
          CODE.TRAIT_MEMBER,
          `${name}: an accessor field; @attribute(Converter) declares it`,
          element.start,
          ctx.id,
        );
      case 'TSAbstractAccessorProperty':
      case 'TSAbstractMethodDefinition':
      case 'TSAbstractPropertyDefinition':
      case 'TSIndexSignature':
        break;
      default:
        break;
    }
  }

  let brand: BindingRef;
  if (ref.install.kind === 'method') {
    brand = link(ref.install.brand, cls.node.start);
  } else {
    const exportName = brandName(cls.node.id?.name ?? name, ctx.topLevel);
    brand = local
      ? { specifier: '', exportName, local: true }
      : { specifier: ref.specifier, exportName };
  }

  // A private field with no initializer that nothing of its trait references
  // runs nothing and nothing names it, so it isn't copied: `#brand!: true`
  // stays a type-only brand. One with an initializer is copied, referenced or
  // not, because its initializer's effects are observable.
  const referenced = new Set(
    [...members, ...(constructorBody ? [constructorBody] : [])].flatMap(
      ({ privateNames }) => privateNames.map((each) => each.name),
    ),
  );
  const fields = privateFields
    .filter(
      (element) => element.value !== null || referenced.has(element.key.name),
    )
    .map((element) => normalizeField(ref, element, link, local));

  return {
    name,
    brand,
    members,
    statics,
    fields,
    constructorBody,
    privateSuffix: privateSuffix(ref),
  };
}

/** Finds trait class `name` in module `ctx`. */
export function findTrait(
  ctx: ModuleCtx,
  name: string,
): Readonly<{ cls: TopClass; install: TraitInstall }> | null {
  const cls = ctx.classes.get(name);
  const install = cls
    ? findTraitInstall(cls.node, ctx.traitLocals, ctx.brands)
    : null;

  return cls && install ? { cls, install } : null;
}
