import type {
  CallExpression,
  Class,
  Decorator,
  ImportDeclaration,
  MethodDefinition,
  Node,
  Program,
} from '@oxc-project/types';
import { parseSync } from 'oxc-parser';
import { RolldownMagicString } from 'rolldown';
import type {
  CallContext,
  DecoratorContext,
  InstanceValueWrap,
  Macro,
  MacroDiagnostic,
  MacroImport,
} from './types.ts';

/**
 * A decorator at the start of a line, or after `{`, `}`, `;`, `(`, `=` or `,`,
 * optionally after `export` or `export default`. A JSDoc block tag such as
 * ` * @param` doesn't match, and neither does an inline tag such as
 * `{@link …}`, so a module whose only `@` is in its comments isn't parsed.
 */
const DECORATOR =
  /(?:^|[{};(=,])[\t ]*(?:export[\t ]+(?:default[\t ]+)?)?@(?!(?:link|linkcode|linkplain|inheritDoc)\b)[A-Za-z_$]/mu;

/**
 * A static import at the start of a line or after `;` or `}`. `import(` and
 * `import.meta` don't match.
 */
const STATIC_IMPORT = /(?:^|[;}])[\t ]*import(?=[\s{*'"])/mu;

/**
 * Whether a module may use a macro: whether its text may hold a decorator or a
 * static import. A text check, with no parse.
 */
export function mayHaveUse(code: string): boolean {
  return DECORATOR.test(code) || STATIC_IMPORT.test(code);
}

/** A failure that a lookup or a macro raises, at an offset of the source. */
export class MacroError extends Error {
  readonly code: string;
  readonly pos: number | undefined;

  constructor(code: string, message: string, pos?: number) {
    super(message);
    this.code = code;
    this.pos = pos;
  }
}

/**
 * The macro module of an import's file: the names that it exports, read
 * without running it, and its macros, which running it gives.
 */
export type MacroModule = Readonly<{
  /** The module as a diagnostic names it. */
  label: string;
  /** Whether the module exports `name`, read from its text. */
  exports(name: string): Promise<boolean>;
  /**
   * Runs the module once, after the checks that allow it, and gives its
   * export `name`.
   */
  macro(name: string): Promise<Macro | undefined>;
}>;

/**
 * Finds the macro module of an import, by specifier. `undefined` means the
 * import's file has no macro module, so the import has no macro. A
 * `MacroError` fails the expansion.
 */
export type MacroLookup = (
  specifier: string,
) => Promise<MacroModule | undefined>;

/**
 * The source map that `RolldownMagicString` generates. It is a native object:
 * `toString()` gives its JSON, and `JSON.stringify` gives `{}`.
 */
export type SourceMap = ReturnType<RolldownMagicString['generateMap']>;

/** The result of an expansion. `code` is `undefined` when nothing expanded. */
export type Expansion = Readonly<{
  code: string | undefined;
  map: SourceMap | undefined;
  diagnostics: readonly MacroDiagnostic[];
}>;

/**
 * A source map whose mappings are decoded, as a plain object: each line of
 * the generated text is a list of segments, `[generated column, source index,
 * line, column]` or with a name's index after them, each from 0.
 * `JSON.stringify` writes all of it.
 */
export type DecodedSourceMap = Readonly<{
  version: number;
  file: string | null;
  sources: readonly string[];
  sourcesContent: ReadonlyArray<string | null>;
  names: readonly string[];
  mappings: ReadonlyArray<ReadonlyArray<readonly number[]>>;
}>;

/**
 * A module's expansion, with its map decoded on demand, for the plugin's
 * `api`.
 */
export type ModuleExpansion = Expansion &
  Readonly<{ decodedMap?: () => DecodedSourceMap }>;

const MAP_OPTIONS = { hires: true, includeContent: true } as const;

type Target = DecoratorContext['target'];

type Renamable = Parameters<DecoratorContext['rename']>[0];

type LocalImport = MacroImport &
  Readonly<{
    declaration: ImportDeclaration;
    node: Node;
    /** Whether the binding is a namespace, as `m` in `import * as m`. */
    namespace: boolean;
  }>;

/** A decorator that names a macro. */
type DecoratorUse = Readonly<{
  decorator: Decorator;
  target: Target;
  cls: Class;
  /** The local binding that the decorator reads, `m` in `@m.bind`. */
  local: string;
  macro: Macro;
  label: string;
}>;

/** A call whose callee names a macro. */
type CallUse = Readonly<{
  call: CallExpression;
  /** The steps from the program down to the call. */
  ancestors: readonly Step[];
  /** The local binding that the callee reads, `m` in `m.f()`. */
  local: string;
  macro: Macro;
  label: string;
}>;

/** What one decorator macro asked for. */
type DecoratorEdits = Readonly<{
  kind: 'decorator';
  use: DecoratorUse;
  wraps: Array<Readonly<{ member: MethodDefinition; wrap: InstanceValueWrap }>>;
  renames: Array<Readonly<{ member: Renamable; name: string }>>;
  inserts: string[];
}>;

/** The text that replaces one call, as it is written. */
type CallEdits = Readonly<{ kind: 'call'; use: CallUse; text: string }>;

type UseEdits = DecoratorEdits | CallEdits;

function parse(filename: string, code: string): Program {
  const { program, errors } = parseSync(filename, code, {
    sourceType: 'module',
  });
  const [first] = errors;

  if (first) {
    throw new MacroError('macro-parse', first.message, first.labels[0]?.start);
  }

  return program;
}

/** Depth-first walk over every node under `root`, with no parent links. */
function walk(root: unknown, visit: (node: Node) => boolean | undefined): void {
  const stack: unknown[] = [root];

  while (stack.length > 0) {
    const current = stack.pop();

    if (Array.isArray(current)) {
      for (let index = current.length - 1; index >= 0; index -= 1) {
        stack.push(current[index]);
      }
    } else if (
      current &&
      typeof current === 'object' &&
      !(
        typeof (current as { type?: unknown }).type === 'string' &&
        visit(current as Node) === false
      )
    ) {
      for (const key of Object.keys(current).reverse()) {
        if (key !== 'type' && key !== 'start' && key !== 'end') {
          stack.push((current as Record<string, unknown>)[key]);
        }
      }
    }
  }
}

function collectImports(program: Program): Map<string, LocalImport> {
  const imports = new Map<string, LocalImport>();

  for (const statement of program.body) {
    if (
      statement.type !== 'ImportDeclaration' ||
      statement.importKind === 'type'
    ) {
      continue;
    }

    for (const specifier of statement.specifiers) {
      if (
        specifier.type === 'ImportSpecifier' &&
        specifier.importKind === 'type'
      ) {
        continue;
      }

      let imported = '*';

      if (specifier.type === 'ImportSpecifier') {
        imported =
          specifier.imported.type === 'Literal'
            ? specifier.imported.value
            : specifier.imported.name;
      } else if (specifier.type === 'ImportDefaultSpecifier') {
        imported = 'default';
      }

      imports.set(specifier.local.name, {
        specifier: statement.source.value,
        imported,
        declaration: statement,
        node: specifier,
        namespace: specifier.type === 'ImportNamespaceSpecifier',
      });
    }
  }

  return imports;
}

type NamedImport = MacroImport & Readonly<{ local: string }>;

/**
 * The import that a name reads, as `name`, or `ns.name` where `ns` is a
 * namespace import, with its local binding. Shadowing isn't considered.
 */
function nameImport(
  imports: ReadonlyMap<string, LocalImport>,
  named: Node,
): NamedImport | undefined {
  if (named.type === 'Identifier') {
    const found = imports.get(named.name);

    return found && !found.namespace
      ? {
          specifier: found.specifier,
          imported: found.imported,
          local: named.name,
        }
      : undefined;
  }

  if (
    named.type === 'MemberExpression' &&
    !named.computed &&
    !named.optional &&
    named.object.type === 'Identifier' &&
    named.property.type === 'Identifier'
  ) {
    const found = imports.get(named.object.name);

    return found?.namespace
      ? {
          specifier: found.specifier,
          imported: named.property.name,
          local: named.object.name,
        }
      : undefined;
  }

  return undefined;
}

/**
 * The import that a decorator names, as `@name`, `@name(…)`, `@ns.name` or
 * `@ns.name(…)` where `ns` is a namespace import, with its local binding.
 */
function decoratorImport(
  imports: ReadonlyMap<string, LocalImport>,
  decorator: Decorator,
): NamedImport | undefined {
  const { expression } = decorator;

  return nameImport(
    imports,
    expression.type === 'CallExpression' ? expression.callee : expression,
  );
}

/** A node on the way down to another, and the key that holds the next one. */
type Step = Readonly<{ node: Node; key: string }>;

/** A class, and the steps from the program down to it. */
type Located = Readonly<{ cls: Class; ancestors: readonly Step[] }>;

/** A call that may be a macro's use, and the steps down to it. */
type CallSite = Readonly<{
  call: CallExpression;
  found: NamedImport;
  ancestors: readonly Step[];
}>;

/**
 * Walks the program, depth first, with the steps down to each node. `visit`
 * returns `false` to skip a node's children, and `true` to stop the walk.
 */
function walkSteps(
  program: Program,
  visit: (node: Node, steps: readonly Step[]) => boolean | undefined,
): void {
  const steps: Step[] = [];
  let stopped = false;
  const descend = (current: unknown): void => {
    if (Array.isArray(current)) {
      for (const item of current) {
        descend(item);
      }

      return;
    }

    if (
      stopped ||
      !current ||
      typeof current !== 'object' ||
      typeof (current as { type?: unknown }).type !== 'string'
    ) {
      return;
    }

    const node = current as Node;
    const result = visit(node, steps);

    if (result !== undefined) {
      stopped = result;

      return;
    }

    for (const key of Object.keys(node)) {
      if (key !== 'type' && key !== 'start' && key !== 'end') {
        steps.push({ node, key });
        descend((node as unknown as Record<string, unknown>)[key]);
        steps.pop();
      }
    }
  };

  descend(program);
}

/**
 * The module's classes, and its calls whose callee names an import. A
 * decorator's own call, `@f(…)`, is a decorator's use and not a call's.
 */
function scan(
  program: Program,
  imports: ReadonlyMap<string, LocalImport>,
): Readonly<{ classes: Located[]; calls: CallSite[] }> {
  const classes: Located[] = [];
  const calls: CallSite[] = [];

  walkSteps(program, (node, steps) => {
    if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
      classes.push({ cls: node, ancestors: [...steps] });
    } else if (
      node.type === 'CallExpression' &&
      !node.optional &&
      steps.at(-1)?.node.type !== 'Decorator'
    ) {
      const found = nameImport(imports, node.callee);

      if (found) {
        calls.push({ call: node, found, ancestors: [...steps] });
      }
    }

    return undefined;
  });

  return { classes, calls };
}

/** The steps from the program down to `target`, or `undefined`. */
function stepsTo(
  program: Program,
  target: Node | Decorator,
): Step[] | undefined {
  let found: Step[] | undefined;

  walkSteps(program, (node, steps) => {
    if (node === target) {
      found = [...steps];

      return true;
    }

    // A node that ends before the target, or starts after it, doesn't hold it.
    return node.end < target.start || node.start > target.end
      ? false
      : undefined;
  });

  return found;
}

/** The names that a binding pattern declares. */
function patternNames(pattern: unknown, names: Set<string>): void {
  if (!pattern || typeof pattern !== 'object') {
    return;
  }

  const node = pattern as Record<string, unknown>;

  switch (node['type']) {
    case 'Identifier':
      names.add(node['name'] as string);
      break;
    case 'ObjectPattern':
      for (const property of node['properties'] as unknown[]) {
        const entry = property as Record<string, unknown>;
        patternNames(
          entry['type'] === 'RestElement' ? entry['argument'] : entry['value'],
          names,
        );
      }
      break;
    case 'ArrayPattern':
      for (const element of node['elements'] as unknown[]) {
        patternNames(element, names);
      }
      break;
    case 'AssignmentPattern':
      patternNames(node['left'], names);
      break;
    case 'RestElement':
      patternNames(node['argument'], names);
      break;
    case 'TSParameterProperty':
      patternNames(node['parameter'], names);
      break;
    default:
  }
}

/** The names that a statement list declares in its own scope. */
function declaredIn(statements: readonly unknown[], names: Set<string>): void {
  for (const statement of statements) {
    const node = statement as Record<string, unknown>;
    const declaration =
      node['type'] === 'ExportNamedDeclaration' ||
      node['type'] === 'ExportDefaultDeclaration'
        ? (node['declaration'] as Record<string, unknown> | null)
        : node;

    if (!declaration) {
      continue;
    }

    if (declaration['type'] === 'VariableDeclaration') {
      for (const declarator of declaration['declarations'] as unknown[]) {
        patternNames((declarator as Record<string, unknown>)['id'], names);
      }
    } else if (
      (declaration['type'] === 'FunctionDeclaration' ||
        declaration['type'] === 'ClassDeclaration') &&
      declaration['id']
    ) {
      patternNames(declaration['id'], names);
    }
  }
}

/**
 * The `var` names of a function body or a static block, outside the nested
 * functions and static blocks, each of which is a `var` scope of its own.
 */
function varsOf(body: unknown, names: Set<string>): void {
  walk(body, (node) => {
    if (
      node.type === 'FunctionDeclaration' ||
      node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression' ||
      node.type === 'StaticBlock'
    ) {
      return false;
    }

    if (node.type === 'VariableDeclaration' && node.kind === 'var') {
      for (const declarator of node.declarations) {
        patternNames(declarator.id, names);
      }
    }

    return undefined;
  });
}

/**
 * Whether a scope on the steps from the program down to a node binds `name`,
 * so that the node reads that binding and not the module's import. The
 * program's own declarations can't share an import's name.
 */
function isShadowed(steps: readonly Step[], name: string): boolean {
  const names = new Set<string>();

  for (const { node, key } of steps) {
    if (node.type === 'BlockStatement' || node.type === 'TSModuleBlock') {
      declaredIn(node.body, names);
    } else if (node.type === 'StaticBlock') {
      declaredIn(node.body, names);
      varsOf(node.body, names);
    } else if (node.type === 'SwitchStatement') {
      for (const switchCase of node.cases) {
        declaredIn(switchCase.consequent, names);
      }
    } else if (
      node.type === 'FunctionDeclaration' ||
      node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression'
    ) {
      for (const parameter of node.params) {
        patternNames(parameter, names);
      }
      if (node.type === 'FunctionExpression' && node.id) {
        names.add(node.id.name);
      }
      varsOf(node.body, names);
    } else if (node.type === 'CatchClause') {
      patternNames(node.param, names);
    } else if (
      node.type === 'ForStatement' &&
      node.init?.type === 'VariableDeclaration'
    ) {
      declaredIn([node.init], names);
    } else if (
      (node.type === 'ForInStatement' || node.type === 'ForOfStatement') &&
      node.left.type === 'VariableDeclaration'
    ) {
      declaredIn([node.left], names);
    } else if (
      (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') &&
      node.id &&
      // A class's own decorators are evaluated outside its scope, and its
      // members, members' decorators included, inside it.
      key !== 'decorators'
    ) {
      names.add(node.id.name);
    }
  }

  return names.has(name);
}

/** The steps down to a decorator of `cls`, from the class's own. */
function decoratorSteps(
  { cls, ancestors }: Located,
  onMember: boolean,
): Step[] {
  return [...ancestors, { node: cls, key: onMember ? 'body' : 'decorators' }];
}

/**
 * The names that a module exports, read from its text, and whether an
 * `export * from` makes it read as exporting every name.
 */
export function exportsOf(
  filename: string,
  code: string,
): Readonly<{ names: ReadonlySet<string>; star: boolean }> {
  const names = new Set<string>();
  let star = false;

  for (const statement of parse(filename, code).body) {
    if (
      statement.type === 'ExportNamedDeclaration' &&
      statement.exportKind !== 'type'
    ) {
      declaredIn([statement], names);

      for (const specifier of statement.specifiers) {
        if (specifier.exportKind !== 'type') {
          names.add(
            specifier.exported.type === 'Literal'
              ? specifier.exported.value
              : specifier.exported.name,
          );
        }
      }
    } else if (statement.type === 'ExportDefaultDeclaration') {
      names.add('default');
    } else if (
      statement.type === 'ExportAllDeclaration' &&
      statement.exportKind !== 'type'
    ) {
      if (statement.exported) {
        names.add(
          statement.exported.type === 'Literal'
            ? statement.exported.value
            : statement.exported.name,
        );
      } else {
        star = true;
      }
    }
  }

  return { names, star };
}

/**
 * A class's decorators in the order in which JavaScript applies them: each
 * member's in source order, the decorator nearest the member first, and then
 * the class's, nearest first.
 */
function applicationOrder(
  cls: Class,
): Array<Readonly<{ decorator: Decorator; target: Target }>> {
  const order: Array<Readonly<{ decorator: Decorator; target: Target }>> = [];

  for (const member of cls.body.body) {
    const decorators = 'decorators' in member ? member.decorators : [];

    for (let index = decorators.length - 1; index >= 0; index -= 1) {
      order.push({ decorator: decorators[index]!, target: member });
    }
  }

  for (let index = cls.decorators.length - 1; index >= 0; index -= 1) {
    order.push({ decorator: cls.decorators[index]!, target: cls });
  }

  return order;
}

/** Every name that the module binds or uses, private names with `#`. */
function namesOf(program: Program): Set<string> {
  const names = new Set<string>();

  walk(program, (node) => {
    if (node.type === 'Identifier') {
      names.add(node.name);
    } else if (node.type === 'PrivateIdentifier') {
      names.add(`#${node.name}`);
    }

    return undefined;
  });

  return names;
}

/** Keys under which a node holds only types. */
const TYPE_KEYS = new Set([
  'typeAnnotation',
  'returnType',
  'typeParameters',
  'typeArguments',
  'superTypeArguments',
  'implements',
]);

/** Nodes of TypeScript that hold values. */
const TS_VALUE = new Set([
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSNonNullExpression',
  'TSTypeAssertion',
  'TSInstantiationExpression',
  'TSParameterProperty',
  'TSExportAssignment',
  'TSEnumDeclaration',
  'TSModuleDeclaration',
  'TSModuleBlock',
]);

/** Whether the key of `node` that holds `key` can read a binding. */
function readsThrough(node: Record<string, unknown>, key: string): boolean {
  if (TYPE_KEYS.has(key)) {
    return false;
  }

  // A static key or property names no binding.
  return !(
    node['computed'] === false &&
    ((key === 'property' && node['type'] === 'MemberExpression') ||
      (key === 'key' && node['type'] !== 'ImportSpecifier'))
  );
}

/**
 * Whether the module reads `name` as a value anywhere but in its imports and
 * in the nodes of `skipped`: the expanded decorators and the replaced calls'
 * callees. Shadowing isn't considered, so a shadowed read keeps the import.
 */
function readsAsValue(
  program: Program,
  name: string,
  skipped: ReadonlySet<object>,
): boolean {
  const stack: unknown[] = [program];

  while (stack.length > 0) {
    const current = stack.pop();

    if (Array.isArray(current)) {
      stack.push(...current);
    } else if (current && typeof current === 'object') {
      const node = current as Record<string, unknown>;
      const { type } = node;

      if (typeof type === 'string') {
        if (
          skipped.has(current) ||
          type === 'ImportDeclaration' ||
          (type.startsWith('TS') && !TS_VALUE.has(type))
        ) {
          continue;
        }

        if (type === 'Identifier' && node['name'] === name) {
          return true;
        }
      }

      for (const key of Object.keys(node)) {
        if (key !== 'type' && readsThrough(node, key)) {
          stack.push(node[key]);
        }
      }
    }
  }

  return false;
}

/** The decorator's span, with the white space after it. */
function decoratorEnd(code: string, decorator: Decorator): number {
  let { end } = decorator;

  while (end < code.length && /\s/u.test(code[end]!)) {
    end += 1;
  }

  return end;
}

/** Removes one import specifier, or its whole declaration. */
function removeImports(
  magic: RolldownMagicString,
  code: string,
  declaration: ImportDeclaration,
  removed: ReadonlySet<Node>,
): void {
  if (declaration.specifiers.every((specifier) => removed.has(specifier))) {
    magic.remove(
      declaration.start,
      declaration.end + (code[declaration.end] === '\n' ? 1 : 0),
    );

    return;
  }

  for (const specifier of declaration.specifiers) {
    if (removed.has(specifier)) {
      let { end } = specifier;

      while (/\s/u.test(code[end]!)) {
        end += 1;
      }

      if (code[end] === ',') {
        end += 1;

        while (/[\t ]/u.test(code[end]!)) {
          end += 1;
        }

        magic.remove(specifier.start, end);
      } else {
        let { start } = specifier;

        while (/\s/u.test(code[start - 1]!)) {
          start -= 1;
        }

        magic.remove(
          code[start - 1] === ',' ? start - 1 : start,
          specifier.end,
        );
      }
    }
  }
}

/** Where an import goes: after a hashbang and the directive prologue. */
function importOffset(program: Program): number {
  let offset = program.hashbang?.end ?? 0;

  for (const statement of program.body) {
    if (statement.type !== 'ExpressionStatement' || !statement.directive) {
      break;
    }

    offset = statement.end;
  }

  return offset;
}

/** The indentation of the class's first member, or two spaces. */
function memberIndent(code: string, cls: Class): string {
  const [first] = cls.body.body;

  if (!first) {
    return '  ';
  }

  const lineStart = code.lastIndexOf('\n', first.start - 1) + 1;
  const indent = code.slice(lineStart, first.start);

  return /^[\t ]*$/u.test(indent) ? indent : '  ';
}

/**
 * Whether a member is a method that a wrap may take. Its key is a name, a
 * private name, or a string or numeric literal, and isn't computed.
 */
function isWrappable(target: Target): target is MethodDefinition {
  if (
    target.type !== 'MethodDefinition' ||
    target.kind !== 'method' ||
    target.static ||
    target.computed ||
    target.value.body === null
  ) {
    return false;
  }

  const { key } = target;

  return (
    key.type === 'Identifier' ||
    key.type === 'PrivateIdentifier' ||
    (key.type === 'Literal' &&
      (typeof key.value === 'string' || typeof key.value === 'number'))
  );
}

/**
 * A member's key as the source writes it, `name`, `#name`, `'name'` or `0`,
 * and the instance's read of it: `this.name`, `this.#name` or `this['name']`.
 */
function keyOf(
  source: string,
  member: MethodDefinition,
): Readonly<{ key: string; read: string }> {
  const { key } = member;

  if (key.type === 'PrivateIdentifier') {
    return { key: `#${key.name}`, read: `this.#${key.name}` };
  }

  if (key.type === 'Identifier') {
    return { key: key.name, read: `this.${key.name}` };
  }

  const written = source.slice(key.start, key.end);

  return { key: written, read: `this[${written}]` };
}

type Assembly = Readonly<{
  program: Program;
  imports: ReadonlyMap<string, LocalImport>;
  /** The private names that the wraps' renames take, by member. */
  privateNames: ReadonlyMap<MethodDefinition, string>;
  /** The imports that macros added, by `specifier\0name`, in call order. */
  added: ReadonlyMap<string, string>;
}>;

/** Writes the edits of `records` over `source`. */
function assemble(
  source: string,
  records: readonly UseEdits[],
  assembly: Assembly,
): RolldownMagicString {
  const magic = new RolldownMagicString(source);
  const removed = new Set<object>();
  const expanded = new Set<string>();
  const decorated: DecoratorEdits[] = [];

  for (const record of records) {
    expanded.add(record.use.local);

    if (record.kind === 'call') {
      // The call's arguments stay read: an import that only they read stays.
      removed.add(record.use.call.callee);
      magic.overwrite(record.use.call.start, record.use.call.end, record.text);
    } else {
      const { decorator } = record.use;
      removed.add(decorator);
      decorated.push(record);
      magic.remove(decorator.start, decoratorEnd(source, decorator));
    }
  }

  // Each class's fields, in its members' source order, then its insertions,
  // in call order.
  const byClass = new Map<
    Class,
    {
      wraps: Map<MethodDefinition, InstanceValueWrap[]>;
      inserts: string[];
    }
  >();
  const renames = new Map<Renamable, string>();

  for (const { use, wraps, renames: named, inserts } of decorated) {
    let entry = byClass.get(use.cls);

    if (!entry) {
      entry = { wraps: new Map(), inserts: [] };
      byClass.set(use.cls, entry);
    }

    for (const { member, wrap } of wraps) {
      const list = entry.wraps.get(member) ?? [];
      list.push(wrap);
      entry.wraps.set(member, list);
    }

    for (const { member, name } of named) {
      renames.set(member, name);
    }

    entry.inserts.push(...inserts);
  }

  for (const [cls, { wraps, inserts }] of byClass) {
    const indent = memberIndent(source, cls);
    const members = [...wraps.keys()].sort((a, b) => a.start - b.start);
    let text = '';

    for (const member of members) {
      const { key: name, read: own } = keyOf(source, member);
      const renamed = assembly.privateNames.get(member);
      const read = renamed ? `this.${renamed}` : own;
      const value = wraps
        .get(member)!
        .reduce((expression, wrap) => wrap(expression), read);
      text += `\n${indent}${name} = ${value};`;

      if (renamed) {
        renames.set(member, renamed);
      }
    }

    magic.appendLeft(cls.body.start + 1, text + inserts.join(''));
  }

  for (const [member, name] of renames) {
    magic.overwrite(member.key.start, member.key.end, name);
  }

  // Each declaration's removed specifiers together, so that a declaration
  // whose every specifier goes is removed whole.
  const unused = new Map<ImportDeclaration, Set<Node>>();

  for (const [local, found] of assembly.imports) {
    if (
      expanded.has(local) &&
      !readsAsValue(assembly.program, local, removed)
    ) {
      const nodes = unused.get(found.declaration) ?? new Set<Node>();
      nodes.add(found.node);
      unused.set(found.declaration, nodes);
    }
  }

  for (const [declaration, nodes] of unused) {
    removeImports(magic, source, declaration, nodes);
  }

  if (assembly.added.size > 0) {
    const lines = [...assembly.added].map(([key, local]) => {
      const [specifier, name] = key.split('\0') as [string, string];

      return `import { ${name === local ? name : `${name} as ${local}`} } from ${JSON.stringify(specifier)};`;
    });
    const offset = importOffset(assembly.program);

    magic.appendLeft(
      offset,
      offset === 0 ? `${lines.join('\n')}\n` : `\n${lines.join('\n')}`,
    );
  }

  return magic;
}

/** A name, or `this`. */
const NAME = /^[\p{ID_Start}$_][\p{ID_Continue}$‌‍]*$/u;

/** A string, a number, a bigint, a boolean or `null`. */
const LITERAL =
  /^(?:'(?:[^'\\\r\n]|\\[\s\S])*'|"(?:[^"\\\r\n]|\\[\s\S])*"|(?:0[BbOoXx][\dA-Fa-f_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[Ee][+-]?\d[\d_]*)?)n?|true|false|null)$/u;

/** A character that continues a name, or a number, right before it. */
const NAME_PART = /^[\u200D\p{ID_Continue}$\u200C\\]$/u;

/** A number in decimal digits, which a `.` right after it continues. */
const INTEGER = /^\d[\d_]*$/u;

/**
 * A call macro's text by the general rule: as it is when it is a name, `this`,
 * a literal or an expression in parentheses, and in parentheses otherwise, so
 * that no operator beside the call changes it. `atCall` then writes it where
 * a token beside the call would.
 */
function asExpression(filename: string, text: string): string {
  const trimmed = text.trim();

  if (NAME.test(trimmed) || LITERAL.test(trimmed)) {
    return text;
  }

  if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    const { program, errors } = parseSync(filename, trimmed, {
      sourceType: 'module',
    });
    const [statement] = program.body;

    // One expression in parentheses spans the whole text: `(a) + (b)` is two.
    if (
      errors.length === 0 &&
      program.body.length === 1 &&
      statement?.type === 'ExpressionStatement' &&
      statement.expression.type === 'ParenthesizedExpression' &&
      statement.expression.start === 0 &&
      statement.expression.end === trimmed.length
    ) {
      return text;
    }
  }

  return `(${text})`;
}

/**
 * A call macro's text where its call stands, so that it gives the call's value
 * there (`repo:RD-157` property 4). `written` is the general rule's text, from
 * `asExpression`. In three places a token beside the call reads it otherwise:
 *
 * - A text written as is that ends with a character of a name goes in
 *   parentheses when the next character continues a name: `(name)in map`. A
 *   number in decimal digits does when the next character is `.`:
 *   `(42).toFixed(1)`.
 * - A string literal that is the whole of an expression statement goes in
 *   parentheses, which keeps it from being a directive.
 * - A text with `(` first that starts an expression statement gets `;` before
 *   it, unless the statement is the first of its list or the one before it ends
 *   with `;`, so that the statement before it doesn't continue: `;(a || b)`. A
 *   statement that isn't in a list, the body of `if` or of a loop, gets none,
 *   since the `;` would be that body.
 */
function atCall(
  source: string,
  { call, ancestors }: CallUse,
  text: string,
  written: string,
): string {
  let result = written;

  if (written === text) {
    const next = String.fromCodePoint(source.codePointAt(call.end) ?? 0);
    const joins =
      (NAME_PART.test(written.at(-1) ?? '') && NAME_PART.test(next)) ||
      (INTEGER.test(written.trimStart()) && next === '.');
    const parent = ancestors.at(-1)?.node;
    const directive =
      parent?.type === 'ExpressionStatement' && /^\s*['"]/u.test(written);

    if (joins || directive) {
      result = `(${written})`;
    }
  }

  if (!result.trimStart().startsWith('(')) {
    return result;
  }

  const index = ancestors.findLastIndex(
    ({ node }) => node.type === 'ExpressionStatement',
  );
  const statement = ancestors[index]?.node;

  if (statement?.start !== call.start) {
    return result;
  }

  const { node: holder, key } = ancestors[index - 1]!;
  const list = (holder as unknown as Record<string, unknown>)[key];

  if (!Array.isArray(list)) {
    return result;
  }

  const before = list[list.indexOf(statement) - 1] as Node | undefined;

  return before && source[before.end - 1] !== ';' ? `;${result}` : result;
}

/** A lookup's failure, at the first use that names it. */
async function placed<T>(pending: Promise<T>, pos: number): Promise<T> {
  return await pending.catch((error: unknown) => {
    throw error instanceof MacroError && error.pos === undefined
      ? new MacroError(error.code, error.message, pos)
      : error;
  });
}

/**
 * Expands every macro of a module: its decorator macros, in the order in which
 * JavaScript applies decorators, and then its call macros, in the order of the
 * calls in the source. The module is parsed once, every macro reads its source
 * as written, and the macros' edits apply together, after which the result is
 * parsed once. A diagnostic stops the expansion, at an offset of `source`.
 */
export async function expandModule(
  source: string,
  filename: string,
  lookup: MacroLookup,
): Promise<ModuleExpansion> {
  const none: Expansion = { code: undefined, map: undefined, diagnostics: [] };
  const fail = (error: unknown): Expansion => {
    if (!(error instanceof MacroError)) {
      throw error;
    }

    return {
      code: undefined,
      map: undefined,
      diagnostics: [
        { code: error.code, message: error.message, pos: error.pos ?? 0 },
      ],
    };
  };

  let program: Program;

  try {
    program = parse(filename, source);
  } catch (error) {
    return fail(error);
  }

  const imports = collectImports(program);

  if (imports.size === 0) {
    return none;
  }

  const { classes, calls } = scan(program, imports);
  const decoratorUses: DecoratorUse[] = [];
  const callUses: CallUse[] = [];
  // One lookup per specifier, and one run of its macro module per name.
  const modules = new Map<string, Promise<MacroModule | undefined>>();
  const macros = new Map<string, Promise<Macro | undefined>>();
  const moduleOf = (specifier: string, pos: number) => {
    let pending = modules.get(specifier);

    if (!pending) {
      pending = lookup(specifier);
      modules.set(specifier, pending);
    }

    return placed(pending, pos);
  };
  const macroOf = (module: MacroModule, found: NamedImport, pos: number) => {
    const key = `${found.specifier}\0${found.imported}`;
    let pending = macros.get(key);

    if (!pending) {
      pending = module.macro(found.imported);
      macros.set(key, pending);
    }

    return placed(pending, pos);
  };

  /* oxlint-disable no-await-in-loop -- the lookups run in the order of the uses, so a failure is at the first use */
  try {
    for (const located of classes) {
      const { cls } = located;

      for (const { decorator, target } of applicationOrder(cls)) {
        const found = decoratorImport(imports, decorator);

        if (
          !found ||
          isShadowed(decoratorSteps(located, target !== cls), found.local)
        ) {
          continue;
        }

        const module = await moduleOf(found.specifier, decorator.start);

        if (!module) {
          continue;
        }

        const macro = await macroOf(module, found, decorator.start);

        if (!macro) {
          throw new MacroError(
            'macro-missing',
            `${module.label} has no export '${found.imported}'`,
            decorator.start,
          );
        }

        decoratorUses.push({
          decorator,
          target,
          cls,
          local: found.local,
          macro,
          label: `'${found.imported}' from '${found.specifier}'`,
        });
      }
    }

    calls.sort((a, b) => a.call.start - b.call.start);

    for (const { call, found, ancestors } of calls) {
      if (isShadowed(ancestors, found.local)) {
        continue;
      }

      const module = await moduleOf(found.specifier, call.start);

      // A name that the macro module doesn't export is an ordinary call,
      // and the module doesn't run.
      if (
        !module ||
        !(await placed(module.exports(found.imported), call.start))
      ) {
        continue;
      }

      const macro = await macroOf(module, found, call.start);

      if (macro) {
        callUses.push({
          call,
          ancestors,
          local: found.local,
          macro,
          label: `'${found.imported}' from '${found.specifier}'`,
        });
      }
    }
  } catch (error) {
    return fail(error);
  }
  /* oxlint-enable no-await-in-loop */

  if (decoratorUses.length === 0 && callUses.length === 0) {
    return none;
  }

  // A use inside another's: in a call macro's call, or in a decorator
  // macro's decorator. The body of a decorated member isn't inside it.
  const spans = [
    ...decoratorUses.map(({ decorator, label }) => ({
      start: decorator.start,
      end: decorator.end,
      label,
    })),
    ...callUses.map(({ call, label }) => ({
      start: call.start,
      end: call.end,
      label,
    })),
  ].sort((a, b) => a.start - b.start);

  for (const inner of spans) {
    const outer = spans.find(
      (span) =>
        span !== inner && span.start <= inner.start && inner.end <= span.end,
    );

    if (outer) {
      return fail(
        new MacroError(
          'macro-nested',
          `${inner.label} is used inside ${outer.label}: write its value into a constant first`,
          inner.start,
        ),
      );
    }
  }

  const names = namesOf(program);
  const given = new Set<string>();
  const added = new Map<string, string>();
  const privateNames = new Map<MethodDefinition, string>();
  const wrapped = new Set<MethodDefinition>();
  const renamed = new Set<Renamable>();
  const records: UseEdits[] = [];

  const uniqueName = (name: string): string => {
    const isPrivate = name.startsWith('#');
    const base = isPrivate ? name.slice(1) : name;

    for (let index = 1; ; index += 1) {
      const candidate = `${isPrivate ? '#' : ''}${base}_${index}`;

      if (!names.has(candidate) && !given.has(candidate)) {
        given.add(candidate);

        return candidate;
      }
    }
  };

  // An existing import's local name is given where no scope between the
  // module and the use binds it. Otherwise the import is added again, under a
  // name that no identifier of the module has, which no scope can bind.
  const addImport = (
    at: Node | Decorator,
    specifier: string,
    name: string,
  ): string => {
    let steps: Step[] | undefined;

    for (const [local, found] of imports) {
      if (
        !found.namespace &&
        found.specifier === specifier &&
        found.imported === name
      ) {
        steps ??= stepsTo(program, at)!;

        if (!isShadowed(steps, local)) {
          return local;
        }
      }
    }

    const key = `${specifier}\0${name}`;
    let local = added.get(key);

    if (!local) {
      local = names.has(name) || given.has(name) ? uniqueName(name) : name;
      given.add(local);
      added.set(key, local);
    }

    return local;
  };

  const importAt = (node: Node | Decorator): MacroImport | undefined => {
    const found =
      node.type === 'Decorator'
        ? decoratorImport(imports, node)
        : nameImport(imports, node);
    const steps = found && stepsTo(program, node);

    return steps && !isShadowed(steps, found.local)
      ? { specifier: found.specifier, imported: found.imported }
      : undefined;
  };

  const error = (node: Node | Decorator, code: string, message: string) => {
    throw new MacroError(code, message, node.start);
  };

  for (const use of decoratorUses) {
    const { decorator, target, cls, macro, label } = use;
    const record: DecoratorEdits = {
      kind: 'decorator',
      use,
      wraps: [],
      renames: [],
      inserts: [],
    };
    const misuse = (message: string): never => {
      throw new MacroError(
        'macro-edit',
        `${label}: ${message}`,
        decorator.start,
      );
    };
    const context: DecoratorContext = {
      decorator,
      arguments:
        decorator.expression.type === 'CallExpression'
          ? decorator.expression.arguments
          : undefined,
      target,
      class: cls,
      source,
      importOf: importAt,
      wrapInstanceValue: (wrap) => {
        if (!isWrappable(target)) {
          misuse(
            'a wrap needs an instance method with a body, and a key that is a name, a private name, or a string or numeric literal, not computed',
          );
        }

        const member = target as MethodDefinition;

        if (renamed.has(member)) {
          misuse('a renamed member cannot be wrapped');
        }

        if (
          member.key.type === 'PrivateIdentifier' &&
          !privateNames.has(member)
        ) {
          privateNames.set(member, uniqueName(`#${member.key.name}`));
        }

        wrapped.add(member);
        record.wraps.push({ member, wrap });
      },
      insertAtBodyStart: (text) => {
        record.inserts.push(text);
      },
      rename: (member, name) => {
        if (!cls.body.body.includes(member)) {
          misuse('a macro renames only a member of its own class');
        }

        if (member.computed) {
          misuse('a member with a computed key cannot be renamed');
        }

        if (wrapped.has(member as MethodDefinition)) {
          misuse('a wrapped member cannot be renamed');
        }

        if (renamed.has(member)) {
          misuse('a member is renamed once');
        }

        renamed.add(member);
        record.renames.push({ member, name });
      },
      uniqueName,
      addImport: (specifier, name) => addImport(decorator, specifier, name),
      error,
    };

    try {
      if (!macro.decorator) {
        throw new MacroError(
          'macro-missing',
          `${label} has no decorator expansion`,
          decorator.start,
        );
      }

      macro.decorator(context);
    } catch (thrown) {
      return fail(thrown);
    }

    records.push(record);
  }

  for (const use of callUses) {
    const { call, macro, label } = use;
    let text: string | undefined;
    const misuse = (message: string): never => {
      throw new MacroError('macro-edit', `${label}: ${message}`, call.start);
    };
    const context: CallContext = {
      call,
      arguments: call.arguments,
      source,
      importOf: importAt,
      replace: (replacement) => {
        if (text !== undefined) {
          misuse('a call macro replaces its call once');
        }

        text = replacement;
      },
      uniqueName,
      addImport: (specifier, name) => addImport(call, specifier, name),
      error,
    };

    try {
      if (!macro.call) {
        throw new MacroError(
          'macro-missing',
          `${label} has no call expansion`,
          call.start,
        );
      }

      macro.call(context);

      if (text === undefined) {
        misuse('a call macro replaces its call');
      }
    } catch (thrown) {
      return fail(thrown);
    }

    records.push({
      kind: 'call',
      use,
      text: atCall(source, use, text!, asExpression(filename, text!)),
    });
  }

  const assembly: Assembly = { program, imports, privateNames, added };
  const magic = assemble(source, records, assembly);
  const code = magic.toString();

  try {
    parse(filename, code);
  } catch {
    // The first macro, in the order in which they ran, whose edits stop the
    // parse.
    for (let count = 1; count <= records.length; count += 1) {
      const prefix = assemble(source, records.slice(0, count), assembly);

      try {
        parse(filename, prefix.toString());
      } catch (thrown) {
        const record = records[count - 1]!;

        return fail(
          new MacroError(
            'macro-parse',
            `${record.use.label} wrote text that does not parse: ${(thrown as Error).message}`,
            record.kind === 'call'
              ? record.use.call.start
              : record.use.decorator.start,
          ),
        );
      }
    }
  }

  return {
    code,
    map: magic.generateMap({ source: filename, ...MAP_OPTIONS }),
    diagnostics: [],
    decodedMap: () => {
      const map = magic.generateDecodedMap({
        source: filename,
        ...MAP_OPTIONS,
      });

      // The native map's fields are getters, which `JSON.stringify` doesn't
      // write, so they are copied.
      return {
        version: map.version,
        file: map.file,
        sources: map.sources,
        sourcesContent: map.sourcesContent.map((content) => content ?? null),
        names: map.names,
        mappings: map.mappings,
      };
    },
  };
}

/**
 * Expands a module's macros with given macros, by import specifier and
 * exported name, for a macro's tests and for reading an expansion. A specifier
 * that `macros` names stands for a file with a macro module. A decorator whose
 * name the module doesn't export is `macro-missing`, and a call of such a name
 * is an ordinary call.
 */
export async function expand(
  source: string,
  macros: Readonly<Record<string, Readonly<Record<string, Macro>>>>,
  filename = 'module.ts',
): Promise<Expansion> {
  const { code, map, diagnostics } = await expandModule(
    source,
    filename,
    (specifier) => {
      const module = Object.hasOwn(macros, specifier)
        ? macros[specifier]!
        : undefined;

      return Promise.resolve(
        module && {
          label: `the macro module of '${specifier}'`,
          exports: (name) => Promise.resolve(Object.hasOwn(module, name)),
          macro: (name) =>
            Promise.resolve(
              Object.hasOwn(module, name) ? module[name] : undefined,
            ),
        },
      );
    },
  );

  return { code, map, diagnostics };
}
