/**
 * Parts: a hook's own markup, which a component's template marks with
 * `<!--#name-->` and the component's class lists with `@withParts($part)`.
 * In every module the flattener transforms, this:
 *
 * - removes each `export const $name = definePart('name', template, [$sub])`
 *   of a part's module, and the imports that only those declarations read;
 * - in a class's module, resolves each `@withParts` argument to its
 *   declaration, checks the composition, rewrites each `.tpl.html` import
 *   that holds a marker of the module's parts to its variant's specifier, and
 *   removes the decorators and the imports that only they read;
 * - refuses a descriptor read as a value anywhere else, because nothing of a
 *   part but its markup is left to read.
 *
 * `@ydinjs/vite-custom-element-assets` composes the variant from the
 * specifier, which {@link withPartsParameter} writes.
 */
import { access, readFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type {
  CallExpression,
  Class,
  Decorator,
  ImportDeclaration,
  Node,
  Program,
  Statement,
} from '@oxc-project/types';
import type { RolldownMagicString } from 'rolldown';
import { type Code, CODE, fail } from '../diagnostics.ts';
import {
  addImportRemovals,
  collectImports,
  collectTopClasses,
  collectTopLevelNames,
  forEachValueReference,
  importedLocals,
  type ImportRemovals,
  type LocalImport,
  type ModuleLoader,
  parseModule,
  type Span,
  walk,
} from '../syntax.ts';
import { type PartSource, withPartsParameter } from './specifier.ts';

/** The specifier of core's `parts` module. */
const PARTS_MODULE = /(?:^|\/)parts(?:\.[cm]?[jt]sx?)?$/u;

/** A part's name: lowercase letters, digits and hyphens, from a letter. */
const PART_NAME = /^[a-z][a-z\d-]*$/u;

/** A JSDoc block at the end of a text, with the space after it. */
const DOC_BEFORE = /\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*$/u;

/** A relative specifier with a script's extension, resolved without a host. */
const SCRIPT_FILE = /\.[cm]?[jt]sx?$/u;

/** A relative specifier of an import or a re-export, before parsing. */
const RELATIVE_SPECIFIER = /\b(?:from|import)\s*["'](\.\.?\/[^"'\n]+)["']/gu;

/**
 * Per module id, the names that the module exports as descriptors. One
 * plugin's transforms share it, and a watch change drops the module's entry.
 */
export type DescriptorIndex = Map<string, Promise<ReadonlySet<string>>>;

/** Whether a module may declare or list a part, before it is parsed. */
export function mayUseParts(code: string): boolean {
  return code.includes('withParts') || code.includes('definePart');
}

/** One `export const $name = definePart(…)` of a part's module. */
type Declaration = Readonly<{
  statement: Statement;
  /** The part's name, the string literal. */
  name: string;
  /** The specifier of the part's template. */
  template: string;
  /** The sub-parts, as the identifiers of the list and their imports. */
  parts: ReadonlyArray<Readonly<{ node: Node; from: LocalImport }>>;
}>;

/** A resolved part, and where the composition names it. */
type PartNode = Readonly<{
  /** The declaring module and the descriptor's exported name. */
  identity: string;
  name: string;
  /** The part's template file. */
  template: string;
  /** The module that names the part, and the offset of the name there. */
  at: Readonly<{ id: string; pos: number }>;
  parts: readonly PartNode[];
}>;

/** The text a part's misuse reads in a module. */
type ModuleText = Readonly<{ id: string; code: string; program: Program }>;

function definePartLocals(program: Program): ReadonlySet<string> {
  return importedLocals(collectImports(program), 'definePart', PARTS_MODULE);
}

function withPartsLocals(program: Program): ReadonlySet<string> {
  return importedLocals(collectImports(program), 'withParts', PARTS_MODULE);
}

/**
 * The `definePart` call that each module-scope `export const` with one
 * declarator holds, by its callee, with the statement and the exported name.
 */
function declarationSites(
  program: Program,
  locals: ReadonlySet<string>,
): Map<
  Node,
  Readonly<{ statement: Statement; call: CallExpression; exported: string }>
> {
  const sites = new Map<
    Node,
    Readonly<{ statement: Statement; call: CallExpression; exported: string }>
  >();
  for (const statement of program.body) {
    if (
      statement.type !== 'ExportNamedDeclaration' ||
      statement.declaration?.type !== 'VariableDeclaration' ||
      statement.declaration.kind !== 'const' ||
      statement.declaration.declarations.length !== 1
    ) {
      continue;
    }
    const [declarator] = statement.declaration.declarations;
    const init = declarator?.init;
    if (
      declarator?.id.type === 'Identifier' &&
      init?.type === 'CallExpression' &&
      init.callee.type === 'Identifier' &&
      locals.has(init.callee.name)
    ) {
      sites.set(init.callee, {
        statement,
        call: init,
        exported: declarator.id.name,
      });
    }
  }

  return sites;
}

/**
 * Reads and checks a module's part declarations, by exported name. Fails with
 * `part-definition` at a `definePart` that isn't a declaration of property 6's
 * form, and with `part-reference` at a read of a descriptor in the module.
 */
function readDeclarations({
  id,
  program,
}: ModuleText): ReadonlyMap<string, Declaration> {
  const locals = definePartLocals(program);
  const declarations = new Map<string, Declaration>();
  if (locals.size === 0) {
    return declarations;
  }
  const sites = declarationSites(program, locals);
  forEachValueReference(program, (reference) => {
    if (locals.has(reference.name) && !sites.has(reference as Node)) {
      fail(
        CODE.PART_DEFINITION,
        `${reference.name} is called only as the value of a module-scope \`export const $name = ${reference.name}('name', template)\``,
        reference.start,
        id,
      );
    }
  });
  const imports = collectImports(program);
  const topLevel = collectTopLevelNames(program);
  for (const { statement, call, exported } of sites.values()) {
    const [name, template, parts, ...rest] = call.arguments;
    if (
      name?.type !== 'Literal' ||
      typeof name.value !== 'string' ||
      !PART_NAME.test(name.value)
    ) {
      fail(
        CODE.PART_DEFINITION,
        "a part's name is a string literal of lowercase letters, digits and hyphens that starts with a letter",
        (name ?? call).start,
        id,
      );
    }
    const templateImport =
      template?.type === 'Identifier' ? imports.get(template.name) : undefined;
    if (
      templateImport?.imported !== 'default' ||
      !templateImport.specifier.split('?', 1)[0]!.endsWith('.tpl.html')
    ) {
      fail(
        CODE.PART_DEFINITION,
        "a part's template is the default import of a .tpl.html file",
        (template ?? call).start,
        id,
      );
    }
    if (rest.length > 0) {
      fail(
        CODE.PART_DEFINITION,
        'definePart takes a name, a template and a list of sub-parts',
        rest[0]!.start,
        id,
      );
    }
    const subParts: Array<Readonly<{ node: Node; from: LocalImport }>> = [];
    if (parts) {
      if (parts.type !== 'ArrayExpression') {
        fail(
          CODE.PART_DEFINITION,
          "a part's sub-parts are an array literal of imported descriptors",
          parts.start,
          id,
        );
      }
      for (const element of parts.elements) {
        const from =
          element?.type === 'Identifier'
            ? imports.get(element.name)
            : undefined;
        if (!element || !from) {
          fail(
            CODE.PART_DEFINITION,
            element?.type === 'Identifier' && topLevel.has(element.name)
              ? `${element.name} is declared in this module: a sub-part is imported from the module that declares it`
              : 'a sub-part is a descriptor imported by name',
            (element ?? parts).start,
            id,
          );
        }
        subParts.push({ node: element, from });
      }
    }
    declarations.set(exported, {
      statement,
      name: name.value,
      template: templateImport.specifier,
      parts: subParts,
    });
  }
  // The build removes each declaration, so nothing in the module may read one.
  const declared = new Set<Node>();
  for (const { statement } of declarations.values()) {
    walk(statement, (node) => {
      if (node.type === 'VariableDeclarator') {
        declared.add(node.id);
      }
    });
  }
  forEachValueReference(program, (reference) => {
    if (declarations.has(reference.name) && !declared.has(reference as Node)) {
      fail(
        CODE.PART_REFERENCE,
        `${reference.name} is a part's descriptor, which only a @withParts list or a definePart list of another module reads`,
        reference.start,
        id,
      );
    }
  });

  return declarations;
}

/**
 * The names a module exports as descriptors, without checking the module: its
 * own build does.
 */
function exportedDescriptors(program: Program): ReadonlySet<string> {
  const locals = definePartLocals(program);

  return new Set(
    locals.size === 0
      ? []
      : [...declarationSites(program, locals).values()].map(
          ({ exported }) => exported,
        ),
  );
}

/** Resolves a relative specifier, without the host when it has an extension. */
async function resolveRelative(
  specifier: string,
  importer: string,
  loader: ModuleLoader,
): Promise<string | null> {
  return SCRIPT_FILE.test(specifier)
    ? fileURLToPath(new URL(specifier, pathToFileURL(importer)))
    : await loader.resolve(specifier, importer);
}

/**
 * The descriptors a module exports, from the index or read once, as written.
 */
function descriptorsOf(
  id: string,
  loader: ModuleLoader,
  index: DescriptorIndex,
): Promise<ReadonlySet<string>> {
  let entry = index.get(id);
  if (!entry) {
    entry = loader.loadDeclared(id).then(
      (code) =>
        code.includes('definePart')
          ? exportedDescriptors(parseModule(id, code))
          : new Set<string>(),
      () => new Set<string>(),
    );
    index.set(id, entry);
  }

  return entry;
}

/**
 * Whether a module may read a descriptor: a relative import or re-export of
 * its text names a module that exports one. A part is composed from its own
 * package's source, so a package's modules reach it relatively, and nothing
 * under `node_modules` declares one.
 */
export async function mayReadDescriptors(
  code: string,
  id: string,
  loader: ModuleLoader,
  index: DescriptorIndex,
): Promise<boolean> {
  if (id.includes('/node_modules/')) {
    return false;
  }
  for (const [, specifier] of code.matchAll(RELATIVE_SPECIFIER)) {
    // oxlint-disable-next-line no-await-in-loop
    const target = await resolveRelative(specifier!, id, loader);
    // oxlint-disable-next-line no-await-in-loop
    if (target && (await descriptorsOf(target, loader, index)).size > 0) {
      return true;
    }
  }

  return false;
}

/**
 * The arguments of each `withParts(…)` call and the elements of each
 * `definePart` list: the only places a descriptor is read.
 */
function descriptorPlaces(program: Program): Set<Node> {
  const withLocals = withPartsLocals(program);
  const defineLocals = definePartLocals(program);
  const places = new Set<Node>();
  if (withLocals.size === 0 && defineLocals.size === 0) {
    return places;
  }
  walk(program, (node) => {
    if (node.type !== 'CallExpression' || node.callee.type !== 'Identifier') {
      return;
    }
    if (withLocals.has(node.callee.name)) {
      for (const argument of node.arguments) {
        places.add(argument);
      }
    } else if (defineLocals.has(node.callee.name)) {
      const [, , list] = node.arguments;
      if (list?.type === 'ArrayExpression') {
        for (const element of list.elements) {
          if (element) {
            places.add(element);
          }
        }
      }
    }
  });

  return places;
}

/**
 * Fails with `part-reference` where a module reads an imported descriptor
 * other than in a `@withParts` list or a `definePart` list, or re-exports one.
 */
async function checkDescriptorReads(
  { id, program }: ModuleText,
  loader: ModuleLoader,
  index: DescriptorIndex,
): Promise<void> {
  if (id.includes('/node_modules/')) {
    return;
  }
  const locals = new Set<string>();
  const namespaces = new Map<string, ReadonlySet<string>>();
  for (const node of program.body) {
    if (
      !(node.type === 'ImportDeclaration' && node.importKind !== 'type') &&
      !(node.type === 'ExportNamedDeclaration' && node.source) &&
      !(node.type === 'ExportAllDeclaration' && node.exportKind !== 'type')
    ) {
      continue;
    }
    const specifier = node.source!.value;
    if (!specifier.startsWith('.')) {
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop
    const target = await resolveRelative(specifier, id, loader);
    const descriptors = target
      ? // oxlint-disable-next-line no-await-in-loop
        await descriptorsOf(target, loader, index)
      : new Set<string>();
    if (descriptors.size === 0) {
      continue;
    }
    if (node.type === 'ExportAllDeclaration') {
      fail(
        CODE.PART_REFERENCE,
        `${specifier} declares a part's descriptor, which is imported from the module that declares it and never re-exported`,
        node.start,
      );
    }
    if (node.type === 'ExportNamedDeclaration') {
      for (const spec of node.specifiers) {
        const local =
          spec.local.type === 'Identifier' ? spec.local.name : spec.local.value;
        if (descriptors.has(local)) {
          fail(
            CODE.PART_REFERENCE,
            `${local} is a part's descriptor, which is imported from the module that declares it and never re-exported`,
            spec.start,
          );
        }
      }
      continue;
    }
    for (const spec of node.specifiers) {
      if (spec.type === 'ImportNamespaceSpecifier') {
        namespaces.set(spec.local.name, descriptors);
      } else if (
        spec.type === 'ImportSpecifier' &&
        spec.importKind !== 'type' &&
        descriptors.has(
          spec.imported.type === 'Identifier'
            ? spec.imported.name
            : spec.imported.value,
        )
      ) {
        locals.add(spec.local.name);
      }
    }
  }
  if (locals.size === 0 && namespaces.size === 0) {
    return;
  }
  const places = descriptorPlaces(program);
  // A namespace is read only by a static member that isn't a descriptor.
  walk(program, (node) => {
    if (
      node.type === 'MemberExpression' &&
      !node.computed &&
      node.object.type === 'Identifier' &&
      node.property.type === 'Identifier' &&
      namespaces.has(node.object.name)
    ) {
      if (namespaces.get(node.object.name)!.has(node.property.name)) {
        fail(
          CODE.PART_REFERENCE,
          `${node.object.name}.${node.property.name} is a part's descriptor, which only a @withParts list or a definePart list reads, imported by name`,
          node.start,
        );
      }
      places.add(node.object);
    }
  });
  forEachValueReference(program, (reference) => {
    if (places.has(reference as Node)) {
      return;
    }
    if (locals.has(reference.name)) {
      fail(
        CODE.PART_REFERENCE,
        `${reference.name} is a part's descriptor, which only a @withParts list or a definePart list reads`,
        reference.start,
      );
    }
    if (namespaces.has(reference.name)) {
      fail(
        CODE.PART_REFERENCE,
        `${reference.name} holds a part's descriptor, so it is read only by a static member that isn't one`,
        reference.start,
      );
    }
  });
}

/** What resolving parts reads, shared by one module's transform. */
type PartsContext = Readonly<{
  loader: ModuleLoader;
  /** The package root of each directory asked about. */
  roots: Map<string, Promise<string | null>>;
  /** The package root of the module that lists the parts. */
  root: string | null;
  /** Files the composition read, which the module's build watches. */
  dependencies: Set<string>;
}>;

/** The nearest directory at or above `dir` that holds a `package.json`. */
function packageRoot(
  dir: string,
  roots: Map<string, Promise<string | null>>,
): Promise<string | null> {
  let root = roots.get(dir);
  if (!root) {
    const parent = dirname(dir);
    root = access(join(dir, 'package.json')).then(
      () => dir,
      () => (parent === dir ? null : packageRoot(parent, roots)),
    );
    roots.set(dir, root);
  }

  return root;
}

/**
 * Resolves the descriptor `imported` from `specifier`, which module `at.id`
 * names at `at.pos`, with its sub-parts.
 *
 * @param misuse - The code for a descriptor that isn't imported from the
 *   module that declares it: `parts-decorator` in a `@withParts` list,
 *   `part-definition` in a `definePart` list.
 * @param chain - The parts being resolved, outermost first, by identity.
 */
async function resolvePart(
  context: PartsContext,
  from: LocalImport,
  at: Readonly<{ id: string; pos: number }>,
  misuse: Code,
  chain: readonly string[],
): Promise<PartNode> {
  const { loader } = context;
  const { specifier, imported } = from;
  const unresolved = (reason: string): never =>
    fail(
      CODE.PART_UNRESOLVED,
      `${imported} from ${specifier} ${reason}`,
      at.pos,
      at.id,
    );
  const file = await loader.resolve(specifier, at.id);
  if (!file) {
    return unresolved("doesn't resolve");
  }
  if ((await packageRoot(dirname(file), context.roots)) !== context.root) {
    return unresolved(
      'is in another package: a part is composed from the source of the package that lists it',
    );
  }
  let code: string;
  try {
    code = await loader.load(file);
  } catch {
    return unresolved("doesn't resolve");
  }
  const text: ModuleText = { id: file, code, program: parseModule(file, code) };
  const declaration = readDeclarations(text).get(imported);
  if (!declaration) {
    const reexports = text.program.body.some(
      (node) =>
        node.type === 'ExportAllDeclaration' ||
        (node.type === 'ExportNamedDeclaration' &&
          node.source !== null &&
          node.specifiers.some(
            (spec) =>
              (spec.exported.type === 'Identifier'
                ? spec.exported.name
                : spec.exported.value) === imported,
          )),
    );
    if (reexports) {
      fail(
        misuse,
        `${imported} is re-exported by ${specifier}: a descriptor is imported from the module that declares it`,
        at.pos,
        at.id,
      );
    }

    return unresolved("isn't a part declared with definePart");
  }
  const identity = `${file}#${imported}`;
  if (chain.includes(identity)) {
    fail(
      CODE.PART_CYCLE,
      `${declaration.name} is its own sub-part`,
      at.pos,
      at.id,
    );
  }
  const template = await loader.resolve(declaration.template, file);
  if (!template) {
    fail(
      CODE.PART_DEFINITION,
      `the template ${declaration.template} doesn't resolve`,
      declaration.statement.start,
      file,
    );
  }
  context.dependencies.add(file);
  context.dependencies.add(template);
  const parts: PartNode[] = [];
  for (const sub of declaration.parts) {
    // oxlint-disable-next-line no-await-in-loop
    const part = await resolvePart(
      context,
      sub.from,
      { id: file, pos: sub.node.start },
      CODE.PART_DEFINITION,
      [...chain, identity],
    );
    if (parts.some(({ identity: listed }) => listed === part.identity)) {
      fail(
        CODE.PART_DUPLICATE,
        `${part.name} is listed twice in the sub-parts of ${declaration.name}`,
        sub.node.start,
        file,
      );
    }
    parts.push(part);
  }

  return { identity, name: declaration.name, template, at, parts };
}

/** The marker of a part named `name`. */
function marker(name: string): string {
  return `<!--#${name}-->`;
}

/**
 * Checks that no two descriptors of a module's composition share a name, and
 * that each sub-part's marker is in its parent's markup. A descriptor that
 * several parts list, or that the class and one of its parts list, is one
 * part, and its name names it alone.
 */
async function checkComposition(parts: readonly PartNode[]): Promise<void> {
  const names = new Map<string, string>();
  const visit = async (part: PartNode): Promise<void> => {
    const named = names.get(part.name);
    if (named !== undefined && named !== part.identity) {
      fail(
        CODE.PART_DUPLICATE,
        `two parts of the composition are named ${part.name}`,
        part.at.pos,
        part.at.id,
      );
    }
    names.set(part.name, part.identity);
    if (part.parts.length === 0) {
      return;
    }
    const markup = await readFile(part.template, 'utf8');
    for (const sub of part.parts) {
      if (!markup.includes(marker(sub.name))) {
        fail(
          CODE.PART_MARKER,
          `${marker(sub.name)} isn't in the markup of ${part.name}, which lists it`,
          sub.at.pos,
          sub.at.id,
        );
      }
      // oxlint-disable-next-line no-await-in-loop
      await visit(sub);
    }
  };
  for (const part of parts) {
    // oxlint-disable-next-line no-await-in-loop
    await visit(part);
  }
}

/** `part` as the specifier states it, relative to `dir`. */
function partSource(part: PartNode, dir: string): PartSource {
  let path = relative(dir, part.template).split(sep).join('/');
  if (!path.startsWith('.')) {
    path = `./${path}`;
  }

  return {
    name: part.name,
    path,
    parts: part.parts.map((sub) => partSource(sub, dir)),
  };
}

/** The `@withParts(…)` decorators of a module's top-level classes. */
function partsDecorators(
  program: Program,
  locals: ReadonlySet<string>,
): Map<Node, Readonly<{ decorator: Decorator; node: Class }>> {
  const decorators = new Map<
    Node,
    Readonly<{ decorator: Decorator; node: Class }>
  >();
  for (const { node } of collectTopClasses(program).values()) {
    for (const decorator of node.decorators) {
      const { expression } = decorator;
      if (
        expression.type === 'CallExpression' &&
        expression.callee.type === 'Identifier' &&
        locals.has(expression.callee.name)
      ) {
        decorators.set(expression.callee, { decorator, node });
      }
    }
  }

  return decorators;
}

/**
 * Composes the parts of a module's classes: fails at a misuse of
 * `withParts`, rewrites each template import that gets parts, and removes the
 * decorators and the imports that only they read.
 */
async function composeParts(
  text: ModuleText,
  context: PartsContext,
  removals: ImportRemovals,
  edit: () => RolldownMagicString,
): Promise<void> {
  const { id, code, program } = text;
  const locals = withPartsLocals(program);
  if (locals.size === 0) {
    return;
  }
  const decorators = partsDecorators(program, locals);
  forEachValueReference(program, (reference) => {
    if (locals.has(reference.name) && !decorators.has(reference as Node)) {
      fail(
        CODE.PARTS_DECORATOR,
        `${reference.name} is used only as @${reference.name}(…) above a module-scope class`,
        reference.start,
      );
    }
  });
  const imports = collectImports(program);
  const parts: PartNode[] = [];
  const identities = new Set<string>();
  const read = new Set<string>();
  let listed = new Set<string>();
  let current: Class | null = null;
  for (const { decorator, node } of decorators.values()) {
    if (node !== current) {
      current = node;
      listed = new Set();
    }
    const { arguments: args } = decorator.expression as CallExpression;
    for (const argument of args) {
      const from =
        argument.type === 'Identifier' ? imports.get(argument.name) : undefined;
      if (argument.type !== 'Identifier' || !from) {
        fail(
          CODE.PARTS_DECORATOR,
          argument.type === 'Identifier'
            ? `${argument.name} is declared in this module: a descriptor is imported from the module that declares it`
            : 'an argument of @withParts is a descriptor imported by name',
          argument.start,
        );
      }
      // oxlint-disable-next-line no-await-in-loop
      const part = await resolvePart(
        context,
        from,
        { id, pos: argument.start },
        CODE.PARTS_DECORATOR,
        [],
      );
      if (listed.has(part.identity)) {
        fail(
          CODE.PART_DUPLICATE,
          `${argument.name} is listed twice`,
          argument.start,
        );
      }
      listed.add(part.identity);
      read.add(argument.name);
      if (!identities.has(part.identity)) {
        identities.add(part.identity);
        parts.push(part);
      }
    }
  }
  await checkComposition(parts);

  // The module's templates, and the parts whose markers each holds.
  const variants: Array<
    Readonly<{ node: ImportDeclaration; file: string; parts: PartNode[] }>
  > = [];
  const filled = new Set<PartNode>();
  for (const node of program.body) {
    if (
      node.type !== 'ImportDeclaration' ||
      !node.source.value.endsWith('.tpl.html') ||
      !node.specifiers.some((spec) => spec.type === 'ImportDefaultSpecifier')
    ) {
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop
    const file = await context.loader.resolve(node.source.value, id);
    if (!file) {
      continue;
    }
    context.dependencies.add(file);
    // oxlint-disable-next-line no-await-in-loop
    const markup = await readFile(file, 'utf8');
    const marked = parts.filter((part) => markup.includes(marker(part.name)));
    for (const part of marked) {
      filled.add(part);
    }
    if (marked.length > 0) {
      variants.push({ node, file, parts: marked });
    }
  }
  for (const part of parts) {
    if (!filled.has(part)) {
      fail(
        CODE.PART_MARKER,
        `${marker(part.name)} is in none of the module's .tpl.html files`,
        part.at.pos,
      );
    }
  }

  const magic = edit();
  for (const { node, file, parts: marked } of variants) {
    const { source } = node;
    const dir = dirname(file);
    magic.overwrite(
      source.start + 1,
      source.end - 1,
      withPartsParameter(
        source.value,
        marked.map((part) => partSource(part, dir)),
      ),
    );
  }
  for (const { decorator } of decorators.values()) {
    const [space] = /^\s*/u.exec(code.slice(decorator.end))!;
    magic.remove(decorator.start, decorator.end + space.length);
  }
  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') {
      addImportRemovals(removals, node, new Set([...locals, ...read]));
    }
  }
}

/**
 * Removes a part's module's declarations, and each import that only they
 * read: `definePart`, the parts' templates and their sub-parts.
 */
function removeDeclarations(
  text: ModuleText,
  removals: ImportRemovals,
  edit: () => RolldownMagicString,
): void {
  const { code, program } = text;
  const declarations = readDeclarations(text);
  const removed: Span[] = [];
  for (const { statement } of declarations.values()) {
    // The declaration's doc goes with it: the text from the previous
    // statement's end holds it last, after any other comment.
    const index = program.body.indexOf(statement);
    const previousEnd = index > 0 ? program.body[index - 1]!.end : 0;
    const doc = DOC_BEFORE.exec(code.slice(previousEnd, statement.start));
    const start = doc ? previousEnd + doc.index : statement.start;
    const [space] = /^\s*/u.exec(code.slice(statement.end))!;
    edit().remove(start, statement.end + space.length);
    removed.push([statement.start, statement.end]);
  }
  const inside = new Set<string>();
  const outside = new Set<string>();
  forEachValueReference(program, (reference) => {
    (removed.some(
      ([start, end]) => reference.start >= start && reference.end <= end,
    )
      ? inside
      : outside
    ).add(reference.name);
  });
  const unused = new Set([...inside].filter((local) => !outside.has(local)));
  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') {
      addImportRemovals(removals, node, unused);
    }
  }
}

/**
 * The parts step of one module: removes its part declarations, composes its
 * classes' parts, and refuses any other read of a descriptor. Throws a
 * `FlattenerError` for a build error.
 *
 * @param index - The descriptors of the modules read, shared across modules.
 * @param dependencies - Receives the files the step read: the parts' modules,
 *   their templates and the module's templates.
 */
export async function transformParts(
  code: string,
  id: string,
  program: Program,
  loader: ModuleLoader,
  index: DescriptorIndex,
  removals: ImportRemovals,
  edit: () => RolldownMagicString,
  dependencies: Set<string>,
): Promise<void> {
  const text: ModuleText = { id, code, program };
  // A class's list is checked first, so that a descriptor the module itself
  // declares fails as a list's argument.
  if (withPartsLocals(program).size > 0) {
    const roots = new Map<string, Promise<string | null>>();
    await composeParts(
      text,
      {
        loader,
        roots,
        root: await packageRoot(dirname(id), roots),
        dependencies,
      },
      removals,
      edit,
    );
  }
  if (definePartLocals(program).size > 0) {
    removeDeclarations(text, removals, edit);
  }
  await checkDescriptorReads(text, loader, index);
}
