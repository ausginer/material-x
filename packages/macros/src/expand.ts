import type {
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

/** Whether a module may hold a decorator. A text check, with no parse. */
export function mayHaveDecorator(code: string): boolean {
  return DECORATOR.test(code);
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
 * Finds the macro of an import that a decorator names. `undefined` means the
 * import has no macro, and the decorator stays as written. A `MacroError`
 * fails the expansion.
 */
export type MacroLookup = (use: MacroImport) => Promise<Macro | undefined>;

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
type Use = Readonly<{
  decorator: Decorator;
  target: Target;
  cls: Class;
  /** The local binding that the decorator reads, `m` in `@m.bind`. */
  local: string;
  macro: Macro;
  label: string;
}>;

/** What one macro asked for. */
type UseEdits = Readonly<{
  use: Use;
  wraps: Array<Readonly<{ member: MethodDefinition; wrap: InstanceValueWrap }>>;
  renames: Array<Readonly<{ member: Renamable; name: string }>>;
  inserts: string[];
}>;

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

/**
 * The import that a decorator names, as `@name`, `@name(…)`, `@ns.name` or
 * `@ns.name(…)` where `ns` is a namespace import, with its local binding.
 */
function importOf(
  imports: ReadonlyMap<string, LocalImport>,
  decorator: Decorator,
): (MacroImport & Readonly<{ local: string }>) | undefined {
  const { expression } = decorator;
  const named =
    expression.type === 'CallExpression' ? expression.callee : expression;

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

/** A class, and the nodes from the program down to it, the class excluded. */
type Located = Readonly<{ cls: Class; ancestors: readonly Node[] }>;

function classesOf(program: Program): Located[] {
  const classes: Located[] = [];
  const visit = (current: unknown, ancestors: Node[]): void => {
    if (Array.isArray(current)) {
      for (const item of current) {
        visit(item, ancestors);
      }

      return;
    }

    if (!current || typeof current !== 'object') {
      return;
    }

    const node = current as Node;
    const isNode = typeof (node as { type?: unknown }).type === 'string';

    if (
      isNode &&
      (node.type === 'ClassDeclaration' || node.type === 'ClassExpression')
    ) {
      classes.push({ cls: node, ancestors: [...ancestors] });
    }

    if (isNode) {
      ancestors.push(node);
    }

    for (const key of Object.keys(node)) {
      if (key !== 'type' && key !== 'start' && key !== 'end') {
        visit((node as unknown as Record<string, unknown>)[key], ancestors);
      }
    }

    if (isNode) {
      ancestors.pop();
    }
  };

  visit(program, []);

  return classes;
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
 * Whether a scope between the program and a class binds `name`, so that a
 * decorator of the class's members reads that binding and not the module's
 * import. The program's own declarations can't share an import's name.
 */
function isShadowed(
  { cls, ancestors }: Located,
  name: string,
  onMember: boolean,
): boolean {
  const names = new Set<string>();

  for (const node of ancestors) {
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
      node.id
    ) {
      names.add(node.id.name);
    }
  }

  // A member's decorator is evaluated in the class's scope, which binds the
  // class's own name.
  if (onMember && cls.id) {
    names.add(cls.id.name);
  }

  return names.has(name);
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
 * in the decorators of `skipped`. Shadowing isn't considered, so a shadowed
 * read keeps the import.
 */
function readsAsValue(
  program: Program,
  name: string,
  skipped: ReadonlySet<Decorator>,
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
          skipped.has(current as Decorator) ||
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
  const removed = new Set<Decorator>();
  const expanded = new Set<string>();

  for (const { use } of records) {
    removed.add(use.decorator);
    expanded.add(use.local);
    magic.remove(use.decorator.start, decoratorEnd(source, use.decorator));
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

  for (const { use, wraps, renames: named, inserts } of records) {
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

/**
 * Expands every macro decorator of a module. The module is parsed once, every
 * macro reads its source as written, in the order in which JavaScript applies
 * decorators, and the macros' edits apply together, after which the result is
 * parsed once. A diagnostic stops the expansion, at an offset of `source`.
 */
export async function expandModule(
  source: string,
  filename: string,
  lookup: MacroLookup,
): Promise<Expansion> {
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
  const uses: Use[] = [];
  const macros = new Map<string, Promise<Macro | undefined>>();

  try {
    for (const located of classesOf(program)) {
      const { cls } = located;

      for (const { decorator, target } of applicationOrder(cls)) {
        const found = importOf(imports, decorator);

        if (!found || isShadowed(located, found.local, target !== cls)) {
          continue;
        }

        const key = `${found.specifier}\0${found.imported}`;
        let pending = macros.get(key);

        if (!pending) {
          pending = lookup({
            specifier: found.specifier,
            imported: found.imported,
          });
          macros.set(key, pending);
        }

        // A lookup's failure is at the first decorator that names it.
        // oxlint-disable-next-line no-await-in-loop -- in application order
        const macro = await pending.catch((error: unknown) => {
          throw error instanceof MacroError && error.pos === undefined
            ? new MacroError(error.code, error.message, decorator.start)
            : error;
        });

        if (macro) {
          uses.push({
            decorator,
            target,
            cls,
            local: found.local,
            macro,
            label: `'${found.imported}' from '${found.specifier}'`,
          });
        }
      }
    }
  } catch (error) {
    return fail(error);
  }

  if (uses.length === 0) {
    return { code: undefined, map: undefined, diagnostics: [] };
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

  for (const use of uses) {
    const { decorator, target, cls, macro, label } = use;
    const record: UseEdits = { use, wraps: [], renames: [], inserts: [] };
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
      importOf: (other) => {
        const found = importOf(imports, other);

        return (
          found && { specifier: found.specifier, imported: found.imported }
        );
      },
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
      addImport: (specifier, name) => {
        for (const [local, found] of imports) {
          if (
            !found.namespace &&
            found.specifier === specifier &&
            found.imported === name
          ) {
            return local;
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
      },
      error: (node, code, message) => {
        throw new MacroError(code, message, node.start);
      },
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
    } catch (error) {
      return fail(error);
    }

    records.push(record);
  }

  const assembly: Assembly = { program, imports, privateNames, added };
  const magic = assemble(source, records, assembly);
  const code = magic.toString();

  try {
    parse(filename, code);
  } catch {
    // The first macro, in application order, whose edits stop the parse.
    for (let count = 1; count <= records.length; count += 1) {
      const prefix = assemble(source, records.slice(0, count), assembly);

      try {
        parse(filename, prefix.toString());
      } catch (error) {
        const { use } = records[count - 1]!;

        return fail(
          new MacroError(
            'macro-parse',
            `${use.label} wrote text that does not parse: ${(error as Error).message}`,
            use.decorator.start,
          ),
        );
      }
    }
  }

  return {
    code,
    map: magic.generateMap({
      source: filename,
      hires: true,
      includeContent: true,
    }),
    diagnostics: [],
  };
}

/**
 * Expands a module's macros with given macros, by import specifier and
 * exported name, for a macro's tests and for reading an expansion. A specifier
 * that `macros` names stands for a module with a macro sibling.
 */
export async function expand(
  source: string,
  macros: Readonly<Record<string, Readonly<Record<string, Macro>>>>,
  filename = 'module.ts',
): Promise<Expansion> {
  return await expandModule(source, filename, ({ specifier, imported }) => {
    const sibling = macros[specifier];
    const macro = sibling?.[imported];

    return sibling && !macro
      ? Promise.reject(
          new MacroError(
            'macro-missing',
            `the macro module of '${specifier}' has no export '${imported}'`,
          ),
        )
      : Promise.resolve(macro);
  });
}
