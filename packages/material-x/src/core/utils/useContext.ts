import type { ConverterOf } from '@ydinjs/core/attribute.js';
import {
  useContext as _useContext,
  type Context,
} from '@ydinjs/core/controllers/useContext.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type { EventEmitter } from '@ydinjs/core/emitter.js';

export type ChangedAttribute = readonly [
  attr: string,
  oldValue: string | null,
  newValue: string | null,
];

export type ContextData<T extends ControlledElement> = Readonly<{
  emitter: EventEmitter<ChangedAttribute>;
  provider: T;
}>;

export type ContextEffect<
  T extends ControlledElement,
  A extends Exclude<keyof T & string, keyof ControlledElement>,
> = (attr: A, oldValue: T[A], newValue: T[A]) => void;

export function useContext<
  T extends ControlledElement,
  A extends Exclude<keyof T & string, keyof ControlledElement>,
>(
  host: ControlledElement,
  ctx: Context<ContextData<T>>,
  parents: readonly string[],
  attributes: Readonly<Record<A, ConverterOf<any>>>,
  effect: ContextEffect<T, A>,
): void {
  _useContext(host, ctx, parents, (data) => {
    // Each connection starts with one delivery of every attribute, from `null`
    // to the provider's value. A connection that no provider answers gets the
    // delivery of a provider that has none of the attributes, so the effect
    // drops what an earlier provider gave.
    for (const [attr, { from }] of Object.entries(attributes)) {
      effect(
        attr,
        from(null),
        from(data ? data.provider.getAttribute(attr) : null),
      );
    }

    return data?.emitter.on((attr, oldValue, newValue) => {
      if (attr in attributes) {
        const { from } = attributes[attr as keyof typeof attributes];
        effect(attr as keyof typeof attributes, from(oldValue), from(newValue));
      }
    });
  });
}
