import { use, type ControlledElement } from '@ydinjs/core/element.js';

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
 * It reads the slot on each `slotchange` and each connection. It upgrades an
 * assigned element whose definition exists, and reads again once one that
 * isn't defined yet is defined, because an upgrade fires no `slotchange`. Each
 * read compares the children with the last read's, so an element that leaves
 * by removal, by a move or by a change of its `slot` attribute is released,
 * without a disconnection of its own. A parent holds a child from its join to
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

  // The names waited for in this connection.
  const waiting = new Set<string>();

  const read = (): void => {
    const assigned = slot.assignedElements();

    // A template's clone upgrades its elements only as they connect, after a
    // parent in it has connected and read them. Upgraded at the read, they
    // join before the page can read a style, which would start transitions
    // toward the values and states that the parent gives them.
    for (const element of assigned) {
      if (!element.matches(':defined')) {
        customElements.upgrade(element);
      }
    }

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

    for (const element of assigned) {
      const { localName } = element;

      if (!waiting.has(localName) && !element.matches(':defined')) {
        waiting.add(localName);
        void customElements.whenDefined(localName).then(read);
      }
    }
  };

  slot.addEventListener('slotchange', read);

  use(host, {
    connected: read,
    disconnected() {
      waiting.clear();
    },
  });

  return () => children;
}
