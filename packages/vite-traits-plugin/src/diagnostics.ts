/**
 * The flattener's diagnostic codes. Every code but `trait-member-conflict` is
 * an error that fails the build, because a composition has no runtime form to
 * fall back on. Codes are stable strings, so fixtures and tools can assert on
 * them.
 */
export const CODE = {
  /**
   * A composition isn't a module-scope
   * `const X: Composed<B, [...]> = compose(B)` extended by exactly one class.
   */
  COMPOSITION_SHAPE: 'composition-shape',
  /**
   * A list element isn't `typeof T`, a tuple alias of those or a spread of
   * one, or the expansion has a cycle; or the base's chain already composes a
   * trait with a constructor or copied private members, or can't be read
   * when the list has such a trait.
   */
  TRAIT_LIST: 'trait-list',
  /**
   * A trait isn't a class decorated `@trait`, or, in built JavaScript, with
   * the generated method.
   */
  TRAIT_UNRESOLVED: 'trait-unresolved',
  /** A trait's member is outside the subset that can be copied. */
  TRAIT_MEMBER: 'trait-member',
  /** A trait declares a public instance field. */
  TRAIT_FIELD: 'trait-field',
  /** The component's module or class binds a name a copied member reads. */
  TRAIT_BINDING_SHADOWED: 'trait-binding-shadowed',
  /** A member's text means something else in the consumer's language. */
  TRAIT_SOURCE_LANGUAGE: 'trait-source-language',
  /** A later trait's lone getter or setter over an earlier trait's pair. */
  TRAIT_ACCESSOR_HALF: 'trait-accessor-half',
  /** A static's declared kind can't be merged. */
  STATIC_KIND: 'static-kind',
  /** Two contributors give one static key different kinds. */
  STATIC_KIND_MISMATCH: 'static-kind-mismatch',
  /** The component declares one half of a trait's accessor pair. */
  CLASS_ACCESSOR_HALF: 'class-accessor-half',
  /** `super.k` in the component, for a key that a trait supplies. */
  CLASS_SUPER_TRAIT_MEMBER: 'class-super-trait-member',
  /** `super[k]` in the component. */
  CLASS_COMPUTED_SUPER: 'class-computed-super',
  /**
   * The list has a trait with a constructor, and the component's constructor
   * doesn't have exactly one `super(…)` call, as the whole expression of a
   * statement at its top level.
   */
  COMPONENT_CONSTRUCTOR: 'component-constructor',
  /**
   * The list has a trait with a constructor, and an instance field
   * initializer of the component references `this` or `super`.
   */
  COMPONENT_FIELD: 'component-field',
  /**
   * `trait` is used other than as the only decorator of a module-scope class
   * declaration: called, on another node, beside another decorator, or as a
   * value.
   */
  TRAIT_DECORATOR: 'trait-decorator',
  /**
   * Layer (b): an `accessor` of an attribute trait isn't
   * `@attribute(C) accessor name!: T`: it has an initializer, another form,
   * or no `@attribute`.
   */
  ATTRIBUTE_ACCESSOR: 'attribute-accessor',
  /**
   * Layer (b): `attribute` is used other than as `@attribute(C)` with one
   * converter, an identifier or a member expression, as the only decorator of
   * an instance `accessor` in a module-scope class declaration whose only
   * decorator is `@trait`.
   */
  ATTRIBUTE_DECORATOR: 'attribute-decorator',
  /**
   * `converters` is used other than as a call with one identifier that
   * resolves to a layer (b) trait.
   */
  ATTRIBUTE_CONVERTERS: 'attribute-converters',
  /**
   * A listed part's marker is in none of the class module's `.tpl.html`
   * files, or a sub-part's marker isn't in its parent's markup.
   */
  PART_MARKER: 'part-marker',
  /**
   * Two parts of one module's composition, with their sub-parts, have one
   * name, or a class lists one part twice.
   */
  PART_DUPLICATE: 'part-duplicate',
  /** A part is its own sub-part, directly or through others. */
  PART_CYCLE: 'part-cycle',
  /**
   * `definePart` is used other than as the value of a module-scope
   * `export const $name = definePart('name', template, [$sub, …])`, or its
   * name, its template or its sub-parts have another form.
   */
  PART_DEFINITION: 'part-definition',
  /**
   * `withParts` is used other than as `@withParts($a, …)` above a module-scope
   * class, or an argument isn't a descriptor imported from the module that
   * declares it.
   */
  PARTS_DECORATOR: 'parts-decorator',
  /**
   * A descriptor doesn't resolve to a `definePart` declaration in the source
   * of the importer's package.
   */
  PART_UNRESOLVED: 'part-unresolved',
  /**
   * A descriptor is read as a value other than in a `@withParts` list or a
   * `definePart` list, which the build removes.
   */
  PART_REFERENCE: 'part-reference',
  /** Two traits supply one key that doesn't merge; the last trait wins. */
  TRAIT_MEMBER_CONFLICT: 'trait-member-conflict',
} as const;

export type Code = (typeof CODE)[keyof typeof CODE];

/** A build error, with the offset in the module it reports. */
export class FlattenerError extends Error {
  readonly code: Code;
  /** Offset in the module's source, when known. */
  readonly pos: number | undefined;
  /**
   * The module the offset is in, when it isn't the module being transformed,
   * as for a part's declaration that a class's module reads.
   */
  readonly id: string | undefined;

  constructor(code: Code, message: string, pos?: number, id?: string) {
    super(message);
    this.name = 'FlattenerError';
    this.code = code;
    this.pos = pos;
    this.id = id;
  }
}

/** Throws a {@link FlattenerError}. */
export function fail(
  code: Code,
  message: string,
  pos?: number,
  id?: string,
): never {
  throw new FlattenerError(code, message, pos, id);
}

/** A build warning, with the offset in the module it reports. */
export type FlattenerWarning = Readonly<{
  code: typeof CODE.TRAIT_MEMBER_CONFLICT;
  message: string;
  pos: number;
}>;

/** The text a diagnostic prints. */
export function diagnosticText(code: Code, message: string): string {
  return `trait-flattener (${code}): ${message}`;
}
