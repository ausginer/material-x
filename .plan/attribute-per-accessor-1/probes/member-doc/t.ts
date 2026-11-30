declare function attribute<V>(c: {
  from(v: string | null): V;
}): (t: undefined, c: ClassAccessorDecoratorContext<unknown, V>) => void;
declare const Bool: { from(v: string | null): boolean };

/** The class doc. */
export class Validatable {
  /**
   * Whether the element shows its error display.
   */
  @attribute(Bool) accessor error!: boolean;
  /** Required doc, decorator on its own line. */
  @attribute(Bool)
  accessor required!: boolean;
}
