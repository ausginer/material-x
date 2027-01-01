import type { ControlledElement } from '@ydinjs/core/element.js';
import type { EmptyObject } from 'type-fest';
import { Holder } from './Holder.ts';
import { useConnectionAnnouncement } from './useConnectionAnnouncement.ts';

/**
 * What a child does with each value that it takes from its parent. A value is
 * `undefined` while no parent gives it, so a parameter's default is what the
 * child has outside a parent.
 */
export type ChildValueHandlers<V extends object> = Readonly<{
  [K in keyof V]?: (value: V[K] | undefined, old: V[K] | undefined) => void;
}>;

/** The link of one child to the parent that holds it. */
export type ChildLink<V extends object, A extends object = EmptyObject> = {
  /** Keeps the release of the parent that holds the child. */
  readonly holder: Holder;
  /** The questions and the commands that the child answers. */
  readonly actions: A;
  /** The parent's callback for a change that the child reports. */
  onChange?: (() => void) | undefined;
  /** Whether the child declares a handler for the value. */
  accepts(name: keyof V): boolean;
  /** Gives the child each value that differs from the one it has. */
  give(values: Partial<V>): void;
  /** Takes back everything that the parent gave. */
  withdraw(): void;
};

/**
 * One kind of link between a parent and its children: the values `V` that the
 * parent gives, and the actions `A` of the child. It maps each child to its
 * own link, so it also says which elements are the children.
 *
 * @internal
 */
export type ChildContext<
  V extends object,
  A extends object = EmptyObject,
> = WeakMap<Element, ChildLink<V, A>>;

/**
 * Makes `host` a possible child in `context`. The child names no parent and
 * asks for nothing: a parent finds it with `useChildren` and gives it values,
 * and each goes to its function in `handlers`, when it changes. When the
 * parent releases the child, each value that it gave becomes `undefined`.
 *
 * The child alone writes the states, the ARIA and the attributes that result.
 * `actions` are its answers to the parent's questions and commands. `onRelease`
 * runs when the parent releases the child, before another parent's join goes on.
 * In it, the child ends what the parent started by an action, such as a motion.
 *
 * @internal
 * @returns The function that reports a change in the child to the parent that
 * holds it, if any. The parent reads what changed.
 */
export function useChildContext<
  V extends object,
  A extends object = EmptyObject,
>(
  host: ControlledElement,
  context: ChildContext<V, A>,
  handlers: ChildValueHandlers<V>,
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  actions: A = {} as A,
  onRelease?: () => void,
): () => void {
  let given: Partial<V> = {};

  const link: ChildLink<V, A> = {
    holder: new Holder(),
    actions,
    accepts: (name) => !!handlers[name],
    give(values) {
      for (const name in values) {
        // The handler takes the value from before the write.
        const old = given[name];
        const value = values[name];

        if (value !== old) {
          given[name] = value;
          handlers[name]?.(value, old);
        }
      }
    },
    withdraw() {
      // The parent's values, which are taken back once `given` holds none.
      const values = given;
      link.onChange = undefined;
      given = {};

      for (const name in values) {
        handlers[name]?.(undefined, values[name]);
      }

      onRelease?.();
    },
  };

  context.set(host, link);
  useConnectionAnnouncement(host);

  return () => link.onChange?.();
}
