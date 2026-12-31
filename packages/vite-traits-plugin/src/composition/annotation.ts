/**
 * Finds a module's compositions, `const X: Composed<B, [...]> = compose(B)`
 * extended by one class, and resolves each one's trait list from the
 * annotation: `typeof T`, a tuple alias, local or imported, a spread of one,
 * and a supertrait's own list, expanded before the supertrait, from its source
 * or the `.d.ts` of its built module. The expanded list keeps each trait's
 * first occurrence, the only order that keeps every supertrait ahead of each
 * trait that extends it.
 */
import type {
  CallExpression,
  Class,
  Expression,
  PropertyDefinition,
  Statement,
  TSType,
  TSTypeReference,
  VariableDeclarator,
} from '@oxc-project/types';
import { CODE, fail } from '../diagnostics.ts';
import type { StaticKind } from '../ir.ts';
import {
  collectTopBindings,
  forEachValueReference,
  unwrapTS,
  walk,
  type TopClass,
} from '../syntax.ts';
import {
  declarationsOf,
  declaredClass,
  resolveAlias,
  staticField,
  type DeclarationScope,
  type ImportOrigin,
} from './declarations.ts';
import { kindOfType, kindOfValue } from './statics.ts';
import {
  consumerSpecifier,
  declaresClass,
  findTrait,
  loadCtx,
  type ModuleCtx,
  type Resolver,
  type TraitRef,
} from './trait-class.ts';
import {
  brandName,
  findTraitInstall,
  isCompositionModule,
} from './trait-module.ts';

/** A composition and the class that extends it. */
export type Site = Readonly<{
  name: string;
  statement: Statement;
  declarator: VariableDeclarator;
  call: CallExpression;
  /** The annotation's type arguments: the base and the trait list. */
  list: TSType;
  consumer: Class;
}>;

/** The locals bound to `name` imported from core's layer (a). */
function localsOf(ctx: ModuleCtx, name: string): Set<string> {
  return new Set(
    [...ctx.imports]
      .filter(
        ([, imported]) =>
          imported.imported === name && isCompositionModule(imported.specifier),
      )
      .map(([local]) => local),
  );
}

/** The `Composed` and `compose` locals a module imports from core. */
export function compositionLocals(ctx: ModuleCtx): Readonly<{
  compose: ReadonlySet<string>;
  composed: ReadonlySet<string>;
}> {
  return {
    compose: localsOf(ctx, 'compose'),
    composed: localsOf(ctx, 'Composed'),
  };
}

/** The `Composed<B, L>` annotation of a declarator, if it has one. */
function composedAnnotation(
  declarator: VariableDeclarator,
  composed: ReadonlySet<string>,
): TSTypeReference | null {
  const type = declarator.id.typeAnnotation?.typeAnnotation;

  return type?.type === 'TSTypeReference' &&
    type.typeName.type === 'Identifier' &&
    composed.has(type.typeName.name)
    ? type
    : null;
}

/**
 * The `compose(bound)` call that trait class `cls` of module `ctx` extends, or
 * `null` for a trait that composes none, whose `bound()` has no argument. The
 * call tells the two apart in built JavaScript too, which has no annotation,
 * and where a bundler renamed `compose` or moved it to a module of its own.
 */
function supertraitCall(ctx: ModuleCtx, cls: Class): CallExpression | null {
  const { superClass } = cls;
  const bound =
    superClass?.type === 'Identifier'
      ? ctx.bindings.get(superClass.name)?.declarator.init
      : superClass;
  const call = bound ? unwrapTS(bound) : null;

  return call?.type === 'CallExpression' && call.arguments.length > 0
    ? call
    : null;
}

/**
 * The module's compositions that a component extends. A composition that a
 * trait class extends, a supertrait's, stays at runtime, where it returns the
 * bound, and in a built trait's module it has no annotation. Any other call of
 * `compose` is a `composition-shape` error.
 */
export function findSites(ctx: ModuleCtx): readonly Site[] {
  const locals = compositionLocals(ctx);
  if (locals.compose.size === 0) {
    return [];
  }

  const shaped = new Map<CallExpression, Omit<Site, 'consumer'>>();
  for (const [name, binding] of ctx.bindings) {
    const init = binding.declarator.init
      ? unwrapTS(binding.declarator.init)
      : null;
    const annotation = composedAnnotation(binding.declarator, locals.composed);
    const list = annotation?.typeArguments?.params[1];
    if (
      init?.type === 'CallExpression' &&
      init.callee.type === 'Identifier' &&
      locals.compose.has(init.callee.name) &&
      annotation &&
      list &&
      init.arguments.length === 1 &&
      init.arguments[0]!.type !== 'SpreadElement' &&
      !binding.exported
    ) {
      shaped.set(init, {
        name,
        statement: binding.statement,
        declarator: binding.declarator,
        call: init,
        list,
      });
    }
  }

  const builtSupertraits = new Set(
    [...ctx.classes.values()]
      .filter(
        ({ node }) =>
          findTraitInstall(node, ctx.traitLocals, ctx.brands)?.kind ===
          'method',
      )
      .map(({ node }) => supertraitCall(ctx, node)),
  );
  const references = new Map<string, number>();
  const consumers = new Map<string, Class[]>();
  walk(ctx.program, (node) => {
    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      locals.compose.has(node.callee.name) &&
      !shaped.has(node) &&
      !builtSupertraits.has(node)
    ) {
      fail(
        CODE.COMPOSITION_SHAPE,
        'compose() initializes a module-scope const X: Composed<B, [...]>, and nothing else',
        node.start,
      );
    }
    if (
      (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') &&
      node.superClass?.type === 'Identifier'
    ) {
      consumers.set(node.superClass.name, [
        ...(consumers.get(node.superClass.name) ?? []),
        node,
      ]);
    }
  });

  forEachValueReference(ctx.program, ({ name }) => {
    references.set(name, (references.get(name) ?? 0) + 1);
  });

  const sites: Site[] = [];
  for (const site of shaped.values()) {
    const classes = consumers.get(site.name) ?? [];
    if (classes.length !== 1 || references.get(site.name) !== 2) {
      fail(
        CODE.COMPOSITION_SHAPE,
        `${site.name} is used as the superclass of one class, and nowhere else`,
        site.declarator.start,
      );
    }
    const consumer = classes[0]!;
    if (!findTraitInstall(consumer, ctx.traitLocals, ctx.brands)) {
      sites.push({ ...site, consumer });
    }
  }

  return sites;
}

/** A trait as a list names it, and the specifier of the import that gives it. */
export type ListedTrait = Omit<TraitRef, 'specifier'> &
  Readonly<{
    /** Empty for a trait that the module of the list declares. */
    rawSpecifier: string;
  }>;

/** State of one list's expansion. */
type Expansion = Readonly<{
  r: Resolver;
  out: ListedTrait[];
  /** Aliases and supertraits being expanded, for cycles. */
  path: Set<string>;
  pos: number;
  /**
   * The start of the text of the list's errors: the trait that composes the
   * list, and its module. Empty for the list of a component.
   */
  errorPrefix: string;
}>;

/**
 * The list that trait class `name` composes, from the annotation of the
 * constant that the class extends in `scope`, or `null` when `scope` has none.
 */
function supertraitList(scope: DeclarationScope, name: string): TSType | null {
  const superClass = declaredClass(scope, name)?.superClass;
  const annotation =
    superClass?.type === 'Identifier'
      ? collectTopBindings(scope.program).get(superClass.name)?.declarator.id
          .typeAnnotation?.typeAnnotation
      : null;

  return annotation?.type === 'TSTypeReference'
    ? (annotation.typeArguments?.params[1] ?? null)
    : null;
}

/** Expands a list type into trait references, in order. */
async function expandList(
  x: Expansion,
  scope: DeclarationScope,
  type: TSType,
): Promise<void> {
  const refuse = (detail: string): never =>
    fail(CODE.TRAIT_LIST, `${x.errorPrefix}${detail}`, x.pos);

  if (type.type === 'TSTypeOperator') {
    if (type.operator !== 'readonly') {
      refuse(`a ${type.operator} type isn't a trait list`);
    }
    await expandList(x, scope, type.typeAnnotation);
    return;
  }
  if (type.type === 'TSTupleType') {
    for (const element of type.elementTypes) {
      if (element.type === 'TSTypeQuery') {
        if (element.exprName.type !== 'Identifier') {
          refuse('a trait is named by typeof and an identifier');
          return;
        }
        // oxlint-disable-next-line no-await-in-loop, no-use-before-define -- a list and a supertrait's list expand each other
        await addTrait(x, scope, element.exprName.name);
      } else if (element.type === 'TSRestType') {
        // oxlint-disable-next-line no-await-in-loop
        await expandList(x, scope, element.typeAnnotation);
      } else {
        refuse('a list element is typeof T or a spread of a list');
      }
    }
    return;
  }
  if (type.type !== 'TSTypeReference') {
    refuse(
      'the trait list is a tuple of typeof T and spreads of tuple aliases',
    );
    return;
  }
  if (type.typeName.type !== 'Identifier' || type.typeArguments) {
    refuse('a trait list alias is a plain name');
    return;
  }
  const key = `${scope.moduleId}\0type ${type.typeName.name}`;
  if (x.path.has(key)) {
    refuse(`${type.typeName.name} refers to itself`);
  }
  const alias = await resolveAlias(x.r.loader, scope, type.typeName.name);
  if (!alias) {
    refuse(`${type.typeName.name} isn't a tuple alias that can be read`);
    return;
  }
  x.path.add(key);
  await expandList(x, alias.scope, alias.type);
  x.path.delete(key);
}

/** Resolves `typeof name` in `scope` to a trait class and appends it. */
async function addTrait(
  x: Expansion,
  scope: DeclarationScope,
  name: string,
): Promise<void> {
  let ctx: ModuleCtx;
  let className = name;
  let rawSpecifier = '';
  let origin: ImportOrigin | undefined;
  // The module of a tuple alias is read for its code only when it declares
  // the trait's class, whose members are copied.
  if (await declaresClass(x.r, scope.moduleId, name)) {
    ctx = await loadCtx(x.r, scope.moduleId);
    ({ origin } = scope);
  } else {
    const imported = scope.imports.get(name);
    const id = imported
      ? await x.r.loader.resolve(imported.specifier, scope.moduleId)
      : null;
    if (!imported || !id) {
      const from =
        scope.moduleId === x.r.consumerId ? '' : ` from ${scope.moduleId}`;
      fail(
        CODE.TRAIT_UNRESOLVED,
        `trait ${name} can't be resolved${from}`,
        x.pos,
      );
    }
    ctx = await loadCtx(x.r, id);
    className =
      imported.imported === 'default'
        ? ([...ctx.exported].find(([, names]) =>
            names.includes('default'),
          )?.[0] ?? name)
        : imported.imported;
    rawSpecifier = imported.specifier;
    origin = { specifier: rawSpecifier, importer: scope.file };
  }
  const found = findTrait(ctx, className);
  if (!found) {
    fail(
      CODE.TRAIT_UNRESOLVED,
      `${name} isn't a class decorated @trait`,
      x.pos,
    );
  }

  const key = `${ctx.id}\0${className}`;
  if (x.path.has(key)) {
    fail(CODE.TRAIT_LIST, `${x.errorPrefix}${name} composes itself`, x.pos);
  }
  if (x.out.some((ref) => ref.ctx.id === ctx.id && ref.name === className)) {
    return;
  }
  if (supertraitCall(ctx, found.cls.node)) {
    const scopeOfTrait = await declarationsOf(
      x.r.loader,
      ctx.id,
      ctx.code,
      origin,
    );
    const list = scopeOfTrait && supertraitList(scopeOfTrait, className);
    if (!list) {
      fail(
        CODE.TRAIT_LIST,
        `${name} composes other traits, and the declarations of ${ctx.id} don't give their list`,
        x.pos,
      );
    }
    x.path.add(key);
    await expandList(
      { ...x, errorPrefix: `in the list of ${name}, from ${ctx.id}: ` },
      scopeOfTrait,
      list,
    );
    x.path.delete(key);
  }

  x.out.push({
    name: className,
    ctx,
    rawSpecifier,
    origin,
    install: found.install,
    cls: found.cls,
  });
}

/** The traits of a site, in order, supertraits expanded. */
export async function listTraits(
  r: Resolver,
  ctx: ModuleCtx,
  site: Site,
): Promise<readonly ListedTrait[]> {
  const scope = await declarationsOf(r.loader, ctx.id, ctx.code, undefined);
  const x: Expansion = {
    r,
    out: [],
    path: new Set(),
    pos: site.declarator.start,
    errorPrefix: '',
  };
  await expandList(x, scope!, site.list);

  return x.out;
}

/**
 * The traits that {@link listTraits} gives for a site, each with the specifier
 * that the consumer imports it through. The specifiers that the lists of the
 * consumer are read through can reach a trait of another one, so every list is
 * read before the first call.
 */
export async function reachTraits(
  r: Resolver,
  site: Site,
  listed: readonly ListedTrait[],
): Promise<readonly TraitRef[]> {
  return await Promise.all(
    listed.map(async ({ rawSpecifier, ...trait }) => ({
      ...trait,
      specifier: await consumerSpecifier(
        r,
        trait.ctx.id,
        rawSpecifier,
        trait.origin,
        trait.name,
        site.declarator.start,
      ),
    })),
  );
}

/**
 * The class `name` names in module `ctx`, followed through one import, whose
 * specifier is given.
 */
async function heritageClass(
  r: Resolver,
  ctx: ModuleCtx,
  name: string,
): Promise<
  | Readonly<{
      ctx: ModuleCtx;
      name: string;
      cls: TopClass;
      specifier?: string;
    }>
  | 'global'
  | null
> {
  const local = ctx.classes.get(name);
  if (local) {
    return { ctx, name, cls: local };
  }
  const imported = ctx.imports.get(name);
  if (!imported) {
    // A name the module binds otherwise isn't a class the walk can read; a
    // name it binds nowhere is a global, such as `HTMLElement`.
    return ctx.topLevel.has(name) ? null : 'global';
  }
  const id = await r.loader.resolve(imported.specifier, ctx.id);
  if (!id) {
    return null;
  }
  const origin = await loadCtx(r, id);
  const className =
    imported.imported === 'default'
      ? [...origin.exported].find(([, names]) => names.includes('default'))?.[0]
      : imported.imported;
  const cls =
    className === undefined ? undefined : origin.classes.get(className);

  return cls && className !== undefined
    ? { ctx: origin, name: className, cls, specifier: imported.specifier }
    : null;
}

/**
 * The kind that the base declares for static `key`: that of the nearest
 * `static key` declaration in its class chain, from `compose`'s argument
 * through each `extends`. A chain that ends at a global, or at a class with no
 * superclass, declares nothing, and `null` is returned: an absent value is
 * empty. A heritage the walk can't read is a `static-kind` error at the
 * composition. A kind that doesn't merge is one at the static whose type or
 * value is refused, in the file that has it: for a class in built JavaScript,
 * its `.d.ts` has the type.
 */
export async function baseStaticKind(
  r: Resolver,
  ctx: ModuleCtx,
  site: Site,
  key: string,
): Promise<StaticKind | null> {
  const base = site.call.arguments[0]!;
  const refuse = (): never =>
    fail(
      CODE.STATIC_KIND,
      `${ctx.code.slice(base.start, base.end)}.${key}: the base's class chain can't be read to find its kind`,
      site.declarator.start,
    );
  let module = ctx;
  let importer = ctx.id;
  let origin: ImportOrigin | undefined;
  let heritage = unwrapTS(base as Expression);
  for (;;) {
    if (heritage.type !== 'Identifier') {
      return refuse();
    }
    // oxlint-disable-next-line no-await-in-loop
    const found = await heritageClass(r, module, heritage.name);
    if (found === 'global') {
      return null;
    }
    if (!found) {
      return refuse();
    }
    if (found.specifier !== undefined) {
      origin = { specifier: found.specifier, importer };
    }
    // oxlint-disable-next-line no-await-in-loop
    const scope = await declarationsOf(
      r.loader,
      found.ctx.id,
      found.ctx.code,
      origin,
    );
    const declared = scope
      ? staticField(declaredClass(scope, found.name), key)
      : undefined;
    const field = staticField(found.cls.node, key);
    const refuseAt =
      (file: string, { start }: PropertyDefinition) =>
      (detail: string): never =>
        fail(CODE.STATIC_KIND, `${found.name}.${key} ${detail}`, start, file);
    const type = declared?.typeAnnotation?.typeAnnotation;
    if (scope && declared && type) {
      // oxlint-disable-next-line no-await-in-loop
      return await kindOfType(
        r.loader,
        scope,
        type,
        refuseAt(scope.file, declared),
      );
    }
    if (field?.value && (!scope || declared)) {
      return kindOfValue(field.value, refuseAt(found.ctx.id, field));
    }
    if (declared) {
      return null;
    }
    if (!found.cls.node.superClass) {
      return null;
    }
    module = found.ctx;
    importer = scope?.file ?? found.ctx.id;
    heritage = unwrapTS(found.cls.node.superClass);
  }
}

/**
 * How a trait is named across modules: its module and each name its brand is
 * exported as. A built base names a trait by the brand it passes to `impl`.
 */
function brandIdentities(ctx: ModuleCtx, brand: string): string[] {
  return (ctx.exported.get(brand) ?? [brand]).map(
    (exported) => `${ctx.id}\0${exported}`,
  );
}

/** The identities of trait `ref`'s brand, as {@link brandIdentities}. */
export function traitIdentities(
  ref: Pick<TraitRef, 'name' | 'ctx' | 'install' | 'cls'>,
): string[] {
  const brand =
    ref.install.kind === 'method'
      ? ref.install.brand
      : brandName(ref.cls.node.id?.name ?? ref.name, ref.ctx.topLevel);

  return brandIdentities(ref.ctx, brand);
}

/** The brands a flattened class passes to `impl` in its static block. */
async function implBrands(
  r: Resolver,
  ctx: ModuleCtx,
  cls: Class,
): Promise<string[]> {
  const identities: string[] = [];
  for (const element of cls.body.body) {
    if (element.type !== 'StaticBlock') {
      continue;
    }
    for (const statement of element.body) {
      const call =
        statement.type === 'ExpressionStatement' ? statement.expression : null;
      const callee =
        call?.type === 'CallExpression' && call.callee.type === 'Identifier'
          ? ctx.imports.get(call.callee.name)
          : undefined;
      if (
        callee?.imported !== 'impl' ||
        !isCompositionModule(callee.specifier)
      ) {
        continue;
      }
      for (const argument of (call as CallExpression).arguments.slice(1)) {
        if (argument.type !== 'Identifier') {
          continue;
        }
        const imported = ctx.imports.get(argument.name);
        if (!imported) {
          identities.push(...brandIdentities(ctx, argument.name));
          continue;
        }
        // oxlint-disable-next-line no-await-in-loop
        const id = await r.loader.resolve(imported.specifier, ctx.id);
        if (id) {
          identities.push(`${id}\0${imported.imported}`);
        }
      }
    }
  }

  return identities;
}

/**
 * The traits that the base's class chain already composes, by identity: the
 * list of each composition in a source chain, and the brands that each built
 * flattened class passes to `impl`. The walk starts at `compose`'s argument
 * and follows each `extends` to a global or a class with no superclass. A
 * heritage it can't read is a `trait-list` error, because the caller asks only
 * when the list has a trait that a second copy would break.
 */
export async function chainTraits(
  r: Resolver,
  ctx: ModuleCtx,
  site: Site,
): Promise<ReadonlySet<string>> {
  const identities = new Set<string>();
  const refuse = (): never =>
    fail(
      CODE.TRAIT_LIST,
      "the base's class chain can't be read to find the traits it composes",
      site.declarator.start,
    );
  let module = ctx;
  let heritage = unwrapTS(site.call.arguments[0] as Expression);
  for (;;) {
    if (heritage.type !== 'Identifier') {
      return refuse();
    }
    const binding = module.bindings.get(heritage.name);
    const annotation = binding?.declarator.id.typeAnnotation?.typeAnnotation;
    const init = binding?.declarator.init
      ? unwrapTS(binding.declarator.init)
      : null;
    if (
      annotation?.type === 'TSTypeReference' &&
      annotation.typeArguments?.params[1] &&
      init?.type === 'CallExpression' &&
      init.arguments.length === 1 &&
      compositionLocals(module).compose.has(
        init.callee.type === 'Identifier' ? init.callee.name : '',
      )
    ) {
      // A composition in the chain's source: its list, then its base.
      // oxlint-disable-next-line no-await-in-loop
      const scope = await declarationsOf(
        r.loader,
        module.id,
        module.code,
        undefined,
      );
      if (!scope) {
        return refuse();
      }
      const x: Expansion = {
        r,
        out: [],
        path: new Set(),
        pos: site.declarator.start,
        errorPrefix: '',
      };
      // oxlint-disable-next-line no-await-in-loop
      await expandList(x, scope, annotation.typeArguments.params[1]);
      for (const identity of x.out.flatMap(traitIdentities)) {
        identities.add(identity);
      }
      heritage = unwrapTS(init.arguments[0] as Expression);
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop
    const found = await heritageClass(r, module, heritage.name);
    if (found === 'global') {
      return identities;
    }
    if (!found) {
      return refuse();
    }
    // oxlint-disable-next-line no-await-in-loop
    for (const identity of await implBrands(r, found.ctx, found.cls.node)) {
      identities.add(identity);
    }
    if (!found.cls.node.superClass) {
      return identities;
    }
    module = found.ctx;
    heritage = unwrapTS(found.cls.node.superClass);
  }
}
