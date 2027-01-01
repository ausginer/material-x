/**
 * Primitive JavaScript values supported by the built-in attribute converters.
 */
export type AttributePrimitive = boolean | number | string;

/**
 * Values that an attribute converter reads and writes: a primitive, or an
 * object that a component's own converter makes of the attribute's text.
 */
export type AttributeValue = AttributePrimitive | object;

/**
 * Nullable shape produced by attribute-backed values.
 *
 * `boolean` attributes are presence-based and therefore stay non-nullable,
 * while the other attributes may be absent.
 *
 * @typeParam T - The value represented by the attribute, a primitive or an
 *   object.
 */
export type NullablePrimitive<T extends AttributeValue> = T extends boolean
  ? T
  : T | null;

/**
 * Shape accepted when writing attribute-backed values.
 *
 * `undefined` is accepted as a framework-friendly absent value and serializes
 * like `null` for nullable converters.
 *
 * @typeParam T - The value represented by the attribute, a primitive or an
 *   object.
 */
type WritablePrimitive<T extends AttributeValue> = T extends boolean
  ? T
  : T | null | undefined;

/**
 * Generic attribute converter tuple for a type of value, a primitive or an
 * object.
 *
 * This helper allows built-in converters such as {@link Str} to be narrowed
 * at compile time, for example `Str as ConverterOf<'primary' | 'secondary'>`.
 *
 * @remarks This narrowing affects only the static type contract. Runtime
 * conversion stays unchanged and does not validate string unions.
 *
 * @typeParam T - The value represented by the converter, a primitive or an
 *   object.
 */
export interface ConverterOf<T extends AttributeValue> {
  readonly from: (value: string | null) => NullablePrimitive<T>;
  readonly to: (value: WritablePrimitive<T>) => string | null;
}

/**
 * Presence-based attribute converter.
 *
 * Reads `null` as `false` and any present attribute value as `true`. Writes
 * `true` as an empty string and removes the attribute for `false`.
 */
export const Bool: ConverterOf<boolean> = {
  from: (value) => value !== null,
  to: (value) => (value ? '' : null),
};

/**
 * Presence-based attribute converter tuple.
 */
export type Bool = typeof Bool;

/**
 * Numeric attribute converter.
 *
 * Missing, empty, and invalid numeric strings are normalized to `null`.
 * Writing `null`, `undefined`, or `NaN` removes the attribute.
 */
export const Num: ConverterOf<number> = {
  from(value) {
    if (!value) {
      return null;
    }

    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  },
  to: (value) => (value != null && !isNaN(value) ? String(value) : null),
};

/**
 * Numeric attribute converter tuple.
 */
export type Num = typeof Num;

/**
 * Identity converter for nullable string attributes.
 *
 * Writing `null` or `undefined` removes the attribute.
 */
export const Str: ConverterOf<string> = {
  from: (value) => value,
  to: (value) => value ?? null,
};

/**
 * Nullable string attribute converter tuple.
 */
export type Str = typeof Str;

/**
 * Built-in converter selected for a primitive JavaScript value type.
 *
 * @typeParam T - Primitive value whose built-in converter should be selected.
 */
export type ConverterForPrimitive<T extends AttributePrimitive> =
  T extends boolean ? Bool : T extends number ? Num : Str;

/**
 * JavaScript value produced by a converter's `from(...)` reader.
 *
 * @typeParam C - Converter whose read value should be extracted.
 */
export type ConverterReadValue<C extends ConverterOf<any>> = C extends {
  from(value: string | null): infer T;
}
  ? T
  : never;

/**
 * JavaScript value accepted by a converter's `to(...)` writer.
 *
 * @typeParam C - Converter whose write value should be extracted.
 */
export type ConverterWriteValue<C extends ConverterOf<any>> = C extends {
  to(value: infer T): string | null;
}
  ? T
  : never;

export function setAttribute(
  element: Element,
  qualifiedName: string,
  value: string | null,
): void {
  if (value == null) {
    element.removeAttribute(qualifiedName);
  } else {
    element.setAttribute(qualifiedName, value);
  }
}
