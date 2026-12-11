import type {
  AccessorProperty,
  Argument,
  CallExpression,
  Class,
  ClassElement,
  Decorator,
  Expression,
  MethodDefinition,
  Node,
  PropertyDefinition,
} from '@oxc-project/types';

/** oxc's ESTree nodes that a macro's context names. */
export type {
  AccessorProperty,
  Argument,
  CallExpression,
  Class,
  ClassElement,
  Decorator,
  Expression,
  MethodDefinition,
  Node,
  PropertyDefinition,
} from '@oxc-project/types';

/** The import that a name reads. */
export type MacroImport = Readonly<{
  /** The module specifier, as the source writes it. */
  specifier: string;
  /**
   * The exported name: `default` for a default import, and the member's name
   * for a member of a namespace import, as `bind` in `@m.bind`.
   */
  imported: string;
}>;

/**
 * Takes the text of an expression and returns the text of an expression that
 * wraps it. `this` in the returned text is the instance.
 */
export type InstanceValueWrap = (expression: string) => string;

/**
 * What a decorator macro reads and the edits it may make. Every position is an
 * offset in {@link DecoratorContext.source}, the module's source as written,
 * which every macro of the module reads. The plugin applies the macros' edits
 * together after the module's last macro.
 */
export type DecoratorContext = Readonly<{
  /** The decorator that this expansion replaces. */
  decorator: Decorator;
  /** The decorator's arguments when it is a call, as `@macro(…)`. */
  arguments: readonly Argument[] | undefined;
  /** The decorated member, or the class for a class decorator. */
  target: ClassElement | Class;
  /** The class that holds the decorator. */
  class: Class;
  /** The module's source as written. */
  source: string;
  /**
   * The import that a name reads where it stands: a name, a member of a
   * namespace import, or a decorator's name. `undefined` when the module
   * doesn't import the name, or a scope between the module and the node binds
   * it.
   */
  importOf(node: Expression | Decorator): MacroImport | undefined;
  /**
   * Wraps the decorated method's value per instance: each instance gets a
   * field under the method's name, whose value is `wrap` applied to a read of
   * the method: `this.method`, `this['m']` or `this[0]` for a key that is a
   * string or a numeric literal, as written, and the new name for a private
   * method. A member's wraps compose in the order in which JavaScript
   * applies its decorators, the nearest first, and a macro's second call
   * wraps its first. A private method takes a new name, and a public one
   * stays on the prototype. The target is a public or private instance method
   * with a body and a key that isn't computed.
   */
  wrapInstanceValue(wrap: InstanceValueWrap): void;
  /**
   * Inserts text at the start of the class body, after the wraps' fields and
   * after the text of earlier calls. An escape hatch: a wrap comes first.
   */
  insertAtBodyStart(text: string): void;
  /**
   * Renames a member of this class at its declaration. Its references stay as
   * written. A member has one rename, and a wrapped member has none. An
   * escape hatch: a wrap comes first.
   */
  rename(
    member: MethodDefinition | PropertyDefinition | AccessorProperty,
    name: string,
  ): void;
  /**
   * A name, derived from `name`, that no member of the class, no binding of
   * the module and no earlier call has. A `#name` gives a private name.
   */
  uniqueName(name: string): string;
  /**
   * Imports `name` from `specifier` once per module, after a hashbang and the
   * directive prologue, and returns the local name that the expansion uses.
   */
  addImport(specifier: string, name: string): string;
  /** Fails the expansion with a diagnostic at `node`. */
  error(node: Node | Decorator, code: string, message: string): never;
}>;

/**
 * What a call macro reads and the one edit it makes. Every position is an
 * offset in {@link CallContext.source}, the module's source as written, which
 * every macro of the module reads. The plugin applies the macros' edits
 * together after the module's last macro.
 */
export type CallContext = Readonly<{
  /** The call that this expansion replaces. */
  call: CallExpression;
  /** The call's arguments. */
  arguments: readonly Argument[];
  /** The module's source as written. */
  source: string;
  /**
   * The import that a name reads where it stands: a name, a member of a
   * namespace import, or a decorator's name. `undefined` when the module
   * doesn't import the name, or a scope between the module and the node binds
   * it.
   */
  importOf(node: Expression | Decorator): MacroImport | undefined;
  /**
   * Replaces the call with the text of one expression, which gives the call's
   * value wherever the call stands. The plugin writes the text as it is when it
   * is a name, `this`, a literal or an expression in parentheses, and in
   * parentheses otherwise. It also writes in parentheses a name or a number
   * that the next character would join, as `(42).toFixed(1)`, and a string
   * literal that is a whole statement. A text with `(` first that starts a
   * statement gets `;` before it when the statement before it in its list
   * doesn't end with `;`. A call macro calls it once.
   */
  replace(text: string): void;
  /**
   * A name, derived from `name`, that no binding of the module and no earlier
   * call has.
   */
  uniqueName(name: string): string;
  /**
   * Imports `name` from `specifier` once per module, after a hashbang and the
   * directive prologue, and returns the local name that the expansion uses.
   */
  addImport(specifier: string, name: string): string;
  /** Fails the expansion with a diagnostic at `node`. */
  error(node: Node | Decorator, code: string, message: string): never;
}>;

/**
 * A macro: the export of a `*.macro.*` module that shares its name with the
 * declaration in the sibling module.
 */
export type Macro = Readonly<{
  /** Expands one use of the macro as a decorator. */
  decorator?(context: DecoratorContext): void;
  /** Expands one use of the macro as a call, by replacing the call. */
  call?(context: CallContext): void;
}>;

/** A failure of an expansion, at an offset of the module's source. */
export type MacroDiagnostic = Readonly<{
  /** `macro-missing`, `bind-target` or another code, a macro's own included. */
  code: string;
  /** What failed, for a reader. */
  message: string;
  /** Offset in the module's source as written. */
  pos: number;
}>;
