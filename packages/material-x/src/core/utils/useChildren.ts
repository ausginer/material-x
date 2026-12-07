import { use, type ControlledElement } from '@ydinjs/core/element.js';
import { CHILD_CONNECTED } from './useConnectionAnnouncement.ts';

/** What a parent does with its children, each with its receiver. */
export type ChildrenCallbacks<
  T,
  C extends ControlledElement = ControlledElement,
> = Readonly<{
  /** Gives the parent's values to an element that became a child. */
  join?: (child: C, receiver: T) => void;
  /** Takes back the parent's values from an element that stopped being one. */
  leave?: (child: C, receiver: T) => void;
  /** Runs after each read, with the children in their slot's order. */
  update?: (children: readonly C[]) => void;
}>;

/**
 * The part of a child's accessor that keeps the release of the parent that
 * holds the child. Only `useChildren` reads or writes it: a join runs the
 * release that it keeps, then keeps the joining parent's, and the release
 * clears it. It is the only record of the parent that holds a child.
 *
 * @internal
 */
export type Held = { release?: (() => void) | undefined };

/**
 * Finds a parent's children among the elements assigned to `slot`: those that
 * have a receiver in `receivers`, which a child of the same copy of the package
 * registers at construction. Every other assigned element is slotted content,
 * and the parent gives it nothing.
 *
 * It reads the slot on each `slotchange`, each connection of its own, and each
 * connection that a child announces with `useConnectionAnnouncement`, because
 * a child that upgrades or connects after the read fires no `slotchange`.
 * Every child calls that hook, so it joins before the call that inserts it
 * returns. Each read compares the children with the last read's, so an
 * element that leaves by removal, by a move or by a change of its `slot`
 * attribute is released, without a disconnection of its own. A parent holds a child from its join to
 * its release, and one parent holds it at a time: a join first runs the
 * release of the parent that holds the child, which takes the child out of
 * that parent's children, takes back its values and runs its `update`. So a
 * parent's children are always the elements it holds.
 *
 * @internal
 * @returns The children of the last read.
 */
export function useChildren<
  T extends Held,
  C extends ControlledElement = ControlledElement,
>(
  host: ControlledElement,
  slot: HTMLSlotElement,
  receivers: WeakMap<Element, T>,
  { join, leave, update }: ChildrenCallbacks<T, C>,
): () => readonly C[] {
  let children: readonly C[] = [];

  // The release that another parent's join runs.
  const release = (child: C): void => {
    const part = receivers.get(child)!;
    part.release = undefined;
    children = children.filter((element) => element !== child);
    leave?.(child, part);
    update?.(children);
  };

  const read = (): void => {
    const assigned = slot.assignedElements();

    // Only an element of class `C` registers in `receivers`.
    const next = assigned.filter((element): element is C =>
      receivers.has(element),
    );

    for (const child of children) {
      if (!next.includes(child)) {
        const part = receivers.get(child)!;
        part.release = undefined;
        leave?.(child, part);
      }
    }

    for (const child of next) {
      if (!children.includes(child)) {
        const part = receivers.get(child)!;
        part.release?.();
        part.release = () => {
          release(child);
        };
        join?.(child, part);
      }
    }

    children = next;
    update?.(children);
  };

  slot.addEventListener('slotchange', read);
  // The event doesn't bubble, so only the capture phase reaches the slot.
  slot.addEventListener(CHILD_CONNECTED, read, { capture: true });

  use(host, { connected: read });

  return () => children;
}
