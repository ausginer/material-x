// oxlint-disable typescript/no-empty-object-type
import type { AbstractConstructor, WritableKeysOf } from 'type-fest';
import type { AttributePrimitive, ConverterOf } from '../attribute.ts';
import type { ControlledElement } from '../element.ts';
import { bound, type Bound } from './composition.ts';

/** The bound of a trait whose members need only an element's attributes. */
export const AnyElement: Bound<HTMLElement> = bound();

/** The bound of a trait whose members need a {@link ControlledElement}. */
export const Controlled: Bound<ControlledElement> = bound();

/**
 * A trait's attribute members: writable, and neither a method nor an
 * `HTMLElement` member. A getter with no setter is read-only, so it isn't one.
 */
type AttributeKeys<T> = Extract<
  {
    [K in keyof T]-?: K extends keyof HTMLElement
      ? never
      : T[K] extends (...args: never[]) => unknown
        ? never
        : K;
  }[keyof T],
  WritableKeysOf<T & object>
>;

/**
 * The converter of an attribute member of type `M`: it reads exactly `M`.
 *
 * @typeParam M - The member's type.
 */
export type ConverterFor<M> = ConverterOf<
  NonNullable<M> & AttributePrimitive
> & {
  readonly from: (value: string | null) => M;
};

declare const converterDoesNotFit: unique symbol;

/**
 * The target type that a converter that doesn't read its accessor's type
 * gives.
 */
type ConverterDoesNotFit<C, M> = {
  readonly [converterDoesNotFit]: readonly [converter: C, member: M];
};

/**
 * The accessor decorator that `attribute(C)` returns. It accepts an instance
 * accessor of a type `M` only when `C` is a {@link ConverterFor} `M`: `M` is
 * read from the accessor, never from the converter.
 *
 * @typeParam C - The converter's type.
 */
type AttributeDecorator<C> = <This extends HTMLElement, M>(
  target: [C] extends [ConverterFor<M>]
    ? ClassAccessorDecoratorTarget<This, M>
    : ConverterDoesNotFit<C, M>,
  context: ClassAccessorDecoratorContext<This, M> & {
    readonly static: false;
    readonly private: false;
  },
) => void;

/**
 * Declares one attribute of a trait, written on the trait's accessor:
 * `@attribute(Bool) accessor disabled!: boolean`, in a class whose only
 * decorator is `@trait`. The trait's build turns the accessor into a getter
 * and a setter that read and write the attribute through the converter, and
 * lists the trait's accessors in a static `observedAttributes`, in source
 * order. The converter reads exactly the accessor's type, and is an
 * identifier or a member expression, under a type assertion or not.
 *
 * @param _converter - The attribute's converter.
 * @throws {Error} Always: a trait module runs only once the build has
 *   replaced the decorator.
 */
export function attribute<C>(_converter: C): AttributeDecorator<C> {
  throw new Error(
    '@attribute is compiled by @ydinjs/vite-traits-plugin; build the trait module',
  );
}

/**
 * A trait's converter table: the converter of each attribute member.
 *
 * @typeParam I - The trait's instance type.
 */
type Converters<I> = {
  readonly [K in AttributeKeys<I>]: ConverterFor<I[K]>;
};

/**
 * Reads a trait's converter table, which maps each `@attribute` accessor's
 * name to its converter, in source order. Spread the tables of several traits
 * to read them together. `Trait` is declared in the module, or imported from
 * the module that declares it.
 *
 * @param _trait - A trait class whose accessors are declared `@attribute`.
 * @throws {Error} Always: a module runs only once the build has replaced the
 *   call with the table.
 */
export function converters<T extends AbstractConstructor<object>>(
  _trait: T,
): Converters<InstanceType<T>> {
  throw new Error(
    'converters() is compiled by @ydinjs/vite-traits-plugin; build the module',
  );
}

type PropsOfList<T extends readonly unknown[]> = T extends readonly [
  infer H,
  ...infer R,
]
  ? Props<H> & PropsOfList<R>
  : {};

/**
 * Framework props of a trait class, or of a tuple of trait classes: each
 * attribute member, optional.
 *
 * @typeParam T - A trait class's type, or a tuple of them.
 */
export type Props<T> = T extends readonly unknown[]
  ? PropsOfList<T>
  : T extends AbstractConstructor<infer I>
    ? { [K in AttributeKeys<I>]?: I[K] }
    : never;
