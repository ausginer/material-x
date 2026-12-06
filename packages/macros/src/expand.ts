import remapping, { type SourceMapInput } from '@jridgewell/remapping';
import MagicString, { type SourceMap } from 'magic-string';
import { parseSync } from 'oxc-parser';
import type {
  Class,
  Decorator,
  ImportDeclaration,
  Node,
  Program,
} from '@oxc-project/types';
import type {
  DecoratorContext,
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

/** A failure that a lookup or a macro raises, at an offset of current text. */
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

/** The result of an expansion. `code` is `undefined` when nothing expanded. */
export type Expansion = Readonly<{
  code: string | undefined;
  map: SourceMap | undefined;
  diagnostics: readonly MacroDiagnostic[];
}>;

type Edit = { start: number; end: number; text: string };

type Step = Readonly<{ edits: readonly Edit[]; map: SourceMap }>;

type LocalImport = MacroImport &
  Readonly<{ declaration: ImportDeclaration; node: Node }>;

type Use = Readonly<{
  decorator: Decorator;
  target: DecoratorContext['target'];
  cls: Class;
  local: string;
  macro: Macro;
  label: string;
}>;

function parse(filename: string, code: string): Program {
  const { program, errors } = parseSync(filename, code, {
    sourceType: 'module',
  });
  if (errors.length > 0) {
    const [first] = errors;
    throw new MacroError(
      'macro-parse',
      first!.message,
      first!.labels[0]?.start,
    );
  }

  return program;
}

/** Depth-first walk over every node under `root`, with no parent links. */
function walk(root: unknown, visit: (node: Node) => boolean | void): void {
  const stack: unknown[] = [root];
  while (stack.length > 0) {
    const current = stack.pop();
    if (Array.isArray(current)) {
      for (let index = current.length - 1; index >= 0; index -= 1) {
        stack.push(current[index]);
      }
      continue;
    }
    if (!current || typeof current !== 'object') {
      continue;
    }
    if (
      typeof (current as { type?: unknown }).type === 'string' &&
      visit(current as Node) === false
    ) {
      continue;
    }
    const keys = Object.keys(current).reverse();
    for (const key of keys) {
      if (key !== 'type' && key !== 'start' && key !== 'end') {
        stack.push((current as Record<string, unknown>)[key]);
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
      let imported: string;
      if (specifier.type === 'ImportSpecifier') {
        if (specifier.importKind === 'type') {
          continue;
        }
        imported =
          specifier.imported.type === 'Literal'
            ? String(specifier.imported.value)
            : specifier.imported.name;
      } else if (specifier.type === 'ImportDefaultSpecifier') {
        imported = 'default';
      } else {
        continue;
      }
      imports.set(specifier.local.name, {
        specifier: statement.source.value,
        imported,
        declaration: statement,
        node: specifier,
      });
    }
  }

  return imports;
}

/** The identifier that a decorator names, as `@name` or `@name(…)`. */
function decoratorName(decorator: Decorator): string | undefined {
  const { expression } = decorator;
  if (expression.type === 'Identifier') {
    return expression.name;
  }
  if (
    expression.type === 'CallExpression' &&
    expression.callee.type === 'Identifier'
  ) {
    return expression.callee.name;
  }

  return undefined;
}

function classesOf(program: Program): Class[] {
  const classes: Class[] = [];
  walk(program, (node) => {
    if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
      classes.push(node);
    }
  });

  return classes;
}

/**
 * A class's decorators in the order in which JavaScript applies them: each
 * member's in source order, the decorator nearest the member first, and then
 * the class's, nearest first.
 */
function applicationOrder(
  cls: Class,
): Array<Readonly<{ decorator: Decorator; target: Use['target'] }>> {
  const order: Array<
    Readonly<{ decorator: Decorator; target: Use['target'] }>
  > = [];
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

/** Expression wrappers of TypeScript, whose operand is a value. */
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
]);

/**
 * Whether the module reads `name` as a value anywhere but in its import.
 * Shadowing isn't considered, so a shadowed read keeps the import.
 */
function readsAsValue(program: Program, name: string): boolean {
  let found = false;
  const stack: unknown[] = [program];
  while (stack.length > 0 && !found) {
    const current = stack.pop();
    if (Array.isArray(current)) {
      stack.push(...current);
      continue;
    }
    if (!current || typeof current !== 'object') {
      continue;
    }
    const node = current as Record<string, unknown> & { type?: string };
    if (typeof node.type === 'string') {
      if (node.type.startsWith('TS') && !TS_VALUE.has(node.type)) {
        continue;
      }
      if (node.type === 'ImportDeclaration') {
        continue;
      }
      if (node.type === 'Identifier' && node['name'] === name) {
        found = true;
        break;
      }
    }
    for (const key of Object.keys(node)) {
      if (TYPE_KEYS.has(key)) {
        continue;
      }
      if ((key === 'key' || key === 'property') && node['computed'] === false) {
        continue;
      }
      if (key !== 'type' && key !== 'start' && key !== 'end') {
        stack.push(node[key]);
      }
    }
  }

  return found;
}

/** An offset of a step's output, mapped to the step's input. */
function mapBack(edits: readonly Edit[], pos: number): number {
  let delta = 0;
  for (const edit of edits) {
    const outStart = edit.start + delta;
    if (pos < outStart) {
      break;
    }
    if (pos < outStart + edit.text.length) {
      return edit.start;
    }
    delta += edit.text.length - (edit.end - edit.start);
  }

  return pos - delta;
}

/**
 * An offset of a step's input, mapped to the step's output. With `after`, an
 * insertion at the offset falls before it; otherwise after it.
 */
function mapForward(
  edits: readonly Edit[],
  pos: number,
  after: boolean,
): number {
  let delta = 0;
  for (const edit of edits) {
    if (edit.start > pos) {
      break;
    }
    if (edit.start === edit.end) {
      if (edit.start < pos || after) {
        delta += edit.text.length;
      }
    } else if (edit.end <= pos) {
      delta += edit.text.length - (edit.end - edit.start);
    } else {
      return edit.start + delta;
    }
  }

  return pos + delta;
}

/** Applies non-overlapping edits, keeping the call order of insertions. */
function applyEdits(
  code: string,
  edits: Edit[],
  filename: string,
): Readonly<{ code: string; step: Step }> {
  const sorted = edits
    .map((edit, index) => ({ edit, index }))
    .sort(
      (a, b) =>
        a.edit.start - b.edit.start ||
        // An insertion goes before a replacement that starts where it is.
        Number(a.edit.end !== a.edit.start) -
          Number(b.edit.end !== b.edit.start) ||
        a.index - b.index,
    )
    .map(({ edit }) => edit);
  let previousEnd = 0;
  let previousStart = -1;
  for (const edit of sorted) {
    const replaces = edit.end > edit.start;
    if (
      edit.start < previousEnd ||
      (replaces && edit.start === previousStart)
    ) {
      throw new MacroError('macro-edit', 'two edits overlap', edit.start);
    }
    if (replaces) {
      previousStart = edit.start;
      previousEnd = edit.end;
    }
  }
  const magic = new MagicString(code);
  for (const edit of sorted) {
    if (edit.end === edit.start) {
      magic.appendLeft(edit.start, edit.text);
    } else if (edit.text === '') {
      magic.remove(edit.start, edit.end);
    } else {
      magic.overwrite(edit.start, edit.end, edit.text);
    }
  }

  return {
    code: magic.toString(),
    step: {
      edits: sorted,
      map: magic.generateMap({ source: filename, hires: true }),
    },
  };
}

/** The decorator's span, with the whitespace after it. */
function decoratorSpan(code: string, decorator: Decorator): Edit {
  let end = decorator.end;
  while (end < code.length && /\s/u.test(code[end]!)) {
    end += 1;
  }

  return { start: decorator.start, end, text: '' };
}

/** The edit that removes one import specifier, or its whole declaration. */
function importRemoval(
  code: string,
  declaration: ImportDeclaration,
  removed: ReadonlySet<Node>,
): Edit[] {
  if (declaration.specifiers.every((specifier) => removed.has(specifier))) {
    let end = declaration.end;
    if (code[end] === '\n') {
      end += 1;
    }

    return [{ start: declaration.start, end, text: '' }];
  }
  const edits: Edit[] = [];
  for (const specifier of declaration.specifiers) {
    if (!removed.has(specifier)) {
      continue;
    }
    let end = specifier.end;
    while (/\s/u.test(code[end]!)) {
      end += 1;
    }
    if (code[end] === ',') {
      end += 1;
      while (/[\t ]/u.test(code[end]!)) {
        end += 1;
      }
      edits.push({ start: specifier.start, end, text: '' });
    } else {
      let start = specifier.start;
      while (/\s/u.test(code[start - 1]!)) {
        start -= 1;
      }
      if (code[start - 1] === ',') {
        start -= 1;
      }
      edits.push({ start, end: specifier.end, text: '' });
    }
  }

  return edits;
}

/**
 * Expands every macro decorator of a module. Macros run in the order in which
 * JavaScript applies decorators, each on its predecessor's output parsed
 * again. A diagnostic stops the expansion, and its position is in `source`.
 */
export async function expandModule(
  source: string,
  filename: string,
  lookup: MacroLookup,
): Promise<Expansion> {
  const steps: Step[] = [];
  const back = (pos: number | undefined): number => {
    let mapped = pos ?? 0;
    for (let index = steps.length - 1; index >= 0; index -= 1) {
      mapped = mapBack(steps[index]!.edits, mapped);
    }

    return mapped;
  };
  const fail = (error: unknown, label?: string): Expansion => {
    if (!(error instanceof MacroError)) {
      throw error;
    }
    const message =
      error.code === 'macro-parse' && label
        ? `${label} wrote text that doesn't parse: ${error.message}`
        : error.message;

    return {
      code: undefined,
      map: undefined,
      diagnostics: [{ code: error.code, message, pos: back(error.pos) }],
    };
  };

  let code = source;
  let program: Program;
  try {
    program = parse(filename, code);
  } catch (error) {
    return fail(error);
  }

  const macros = new Map<string, Macro | undefined>();
  const expandedLocals = new Set<string>();
  const given = new Set<string>();
  const added = new Map<string, string>();
  const additions: string[] = [];
  // Per class, by its start, where the next member's insertions go: after the
  // text that the macros of earlier members inserted, so fields keep their
  // members' source order. Per member, by its start, where a later macro of
  // the same member inserts: before that member's earlier text, because the
  // later macro wraps what the earlier one's field reads.
  let classCursors = new Map<number, number>();
  let memberCursors = new Map<number, number>();

  const find = async (): Promise<Use | undefined> => {
    const imports = collectImports(program);
    for (const cls of classesOf(program)) {
      for (const { decorator, target } of applicationOrder(cls)) {
        const local = decoratorName(decorator);
        const use = local === undefined ? undefined : imports.get(local);
        if (!use) {
          continue;
        }
        const key = `${use.specifier}\0${use.imported}`;
        if (!macros.has(key)) {
          try {
            // oxlint-disable-next-line no-await-in-loop
            macros.set(
              key,
              await lookup({
                specifier: use.specifier,
                imported: use.imported,
              }),
            );
          } catch (error) {
            // A lookup's failure is at the first decorator that names it.
            throw error instanceof MacroError && error.pos === undefined
              ? new MacroError(error.code, error.message, decorator.start)
              : error;
          }
        }
        const macro = macros.get(key);
        if (macro) {
          return {
            decorator,
            target,
            cls,
            local: local!,
            macro,
            label: `'${use.imported}' from '${use.specifier}'`,
          };
        }
      }
    }

    return undefined;
  };

  for (;;) {
    let use: Use | undefined;
    try {
      // oxlint-disable-next-line no-await-in-loop
      use = await find();
    } catch (error) {
      return fail(error);
    }
    if (!use) {
      break;
    }
    const { decorator, target, cls, macro, label } = use;
    if (!macro.decorator) {
      return fail(
        new MacroError(
          'macro-missing',
          `${label} has no decorator expansion`,
          decorator.start,
        ),
      );
    }
    const edits: Edit[] = [];
    const memberKey = target === cls ? undefined : target.start;
    const stacked =
      memberKey === undefined ? undefined : memberCursors.get(memberKey);
    const insertAt =
      stacked ?? classCursors.get(cls.start) ?? cls.body.start + 1;
    const inClass = (start: number, end: number): void => {
      if (start < cls.start || end > cls.end || start > end) {
        throw new MacroError(
          'macro-edit',
          `${label} edits outside its class`,
          start,
        );
      }
    };
    const names = namesOf(program);
    const imports = collectImports(program);
    const context: DecoratorContext = {
      decorator,
      arguments:
        decorator.expression.type === 'CallExpression'
          ? decorator.expression.arguments
          : undefined,
      target,
      class: cls,
      source: code,
      importOf: (other) => {
        const name = decoratorName(other);
        const found = name === undefined ? undefined : imports.get(name);

        return found
          ? { specifier: found.specifier, imported: found.imported }
          : undefined;
      },
      replace: (start, end, text) => {
        inClass(start, end);
        edits.push({ start, end, text });
      },
      insertAtBodyStart: (text) => {
        edits.push({ start: insertAt, end: insertAt, text });
      },
      rename: (member, name) => {
        if (member.computed) {
          throw new MacroError(
            'macro-edit',
            `${label} renames a computed key`,
            member.start,
          );
        }
        inClass(member.key.start, member.key.end);
        edits.push({
          start: member.key.start,
          end: member.key.end,
          text: name,
        });
      },
      uniqueName: (name) => {
        const isPrivate = name.startsWith('#');
        const base = isPrivate ? name.slice(1) : name;
        for (let index = 1; ; index += 1) {
          const candidate = `${isPrivate ? '#' : ''}${base}_${index}`;
          if (!names.has(candidate) && !given.has(candidate)) {
            given.add(candidate);

            return candidate;
          }
        }
      },
      addImport: (specifier, name) => {
        for (const [local, found] of imports) {
          if (found.specifier === specifier && found.imported === name) {
            return local;
          }
        }
        const key = `${specifier}\0${name}`;
        let local = added.get(key);
        if (!local) {
          local =
            names.has(name) || given.has(name)
              ? context.uniqueName(name)
              : name;
          given.add(local);
          added.set(key, local);
          additions.push(
            `import { ${name === local ? name : `${name} as ${local}`} } from ${JSON.stringify(specifier)};\n`,
          );
        }

        return local;
      },
      error: (node, errorCode, message) => {
        throw new MacroError(errorCode, message, node.start);
      },
    };
    try {
      macro.decorator(context);
      edits.push(decoratorSpan(code, decorator));
      const applied = applyEdits(code, edits, filename);
      const moved = applied.step.edits;
      const nextClasses = new Map<number, number>();
      for (const [start, cursor] of classCursors) {
        nextClasses.set(
          mapForward(moved, start, false),
          mapForward(moved, cursor, true),
        );
      }
      const nextMembers = new Map<number, number>();
      for (const [start, cursor] of memberCursors) {
        nextMembers.set(
          mapForward(moved, start, false),
          mapForward(moved, cursor, false),
        );
      }
      if (stacked === undefined) {
        nextClasses.set(
          mapForward(moved, cls.start, false),
          mapForward(moved, insertAt, true),
        );
      }
      if (memberKey !== undefined) {
        nextMembers.set(
          mapForward(moved, memberKey, false),
          mapForward(moved, insertAt, false),
        );
      }
      classCursors = nextClasses;
      memberCursors = nextMembers;
      code = applied.code;
      steps.push(applied.step);
      program = parse(filename, code);
    } catch (error) {
      return fail(error, label);
    }
    expandedLocals.add(use.local);
  }

  if (steps.length === 0) {
    return { code: undefined, map: undefined, diagnostics: [] };
  }

  // The imports of expanded macros go when nothing else reads them as values,
  // and the imports that macros added come first.
  const removals = new Map<ImportDeclaration, Set<Node>>();
  for (const [local, found] of collectImports(program)) {
    if (expandedLocals.has(local) && !readsAsValue(program, local)) {
      let set = removals.get(found.declaration);
      if (!set) {
        set = new Set();
        removals.set(found.declaration, set);
      }
      set.add(found.node);
    }
  }
  const finalEdits: Edit[] = [];
  for (const [declaration, removed] of removals) {
    finalEdits.push(...importRemoval(code, declaration, removed));
  }
  if (additions.length > 0) {
    finalEdits.push({ start: 0, end: 0, text: additions.join('') });
  }
  if (finalEdits.length > 0) {
    const applied = applyEdits(code, finalEdits, filename);
    code = applied.code;
    steps.push(applied.step);
  }

  const maps = steps.map(({ map }) => map as unknown as SourceMapInput);
  const map = remapping(maps.reverse(), () => null);
  map.sourcesContent = [source];

  return {
    code,
    map: map as unknown as SourceMap,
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
  return await expandModule(
    source,
    filename,
    async ({ specifier, imported }) => {
      const sibling = macros[specifier];
      if (!sibling) {
        return undefined;
      }
      const macro = sibling[imported];
      if (!macro) {
        throw new MacroError(
          'macro-missing',
          `the macro module of '${specifier}' has no export '${imported}'`,
        );
      }

      return macro;
    },
  );
}
