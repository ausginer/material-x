import type {
  AccessorProperty,
  Argument,
  Class,
  ClassElement,
  Decorator,
  MethodDefinition,
  Node,
  PropertyDefinition,
} from '@oxc-project/types';

export type {
  AccessorProperty,
  Argument,
  Class,
  ClassElement,
  Decorator,
  MethodDefinition,
  Node,
  PropertyDefinition,
} from '@oxc-project/types';

/** The import that a decorator's identifier names. */
export type MacroImport = Readonly<{
  /** The module specifier, as the source writes it. */
  specifier: string;
  /** The exported name, `default` for a default import. */
  imported: string;
}>;

/**
 * What a decorator macro reads and the edits it may make. Positions are
 * offsets in {@link DecoratorContext.source}, the module's text as the
 * preceding macro left it.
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
  /** The module's current text. */
  source: string;
  /** The import that a decorator of this class names, if it names one. */
  importOf(decorator: Decorator): MacroImport | undefined;
  /** Replaces the text between `start` and `end`, both inside the class. */
  replace(start: number, end: number, text: string): void;
  /**
   * Inserts text at the start of the class body, after any text that an
   * earlier call inserted there.
   */
  insertAtBodyStart(text: string): void;
  /** Renames a member at its declaration. Its references stay as written. */
  rename(
    member: MethodDefinition | PropertyDefinition | AccessorProperty,
    name: string,
  ): void;
  /**
   * A name that no member of the class and no binding of the module has,
   * derived from `name`. A `#name` gives a private name.
   */
  uniqueName(name: string): string;
  /**
   * Imports `name` from `specifier` once per module, and returns the local
   * name that the expansion uses.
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
}>;

/** A failure of an expansion, at an offset of the module's original source. */
export type MacroDiagnostic = Readonly<{
  code: string;
  message: string;
  /** Offset in the original source. */
  pos: number;
}>;
