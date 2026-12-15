import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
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
  /**
   * Runs after each read, with the children in their slot's order. The array
   * is the parent's own: until the next read or release replaces it, each join
   * by announcement appends the joined child to it. A holder that compares it
   * with a later array, or gives it to code that needs it unchanged, copies it.
   */
  update?: (children: readonly C[]) => void;
  /**
   * Runs after a child that announced its connection joins after the last
   * child, with that child. `update` runs at the read that the join queues.
   */
  append?: (child: C) => void;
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
 * It reads the slot on each `slotchange` and each connection of its own. Each
 * read compares the children with the last read's, so an element that leaves
 * by removal, by a move or by a change of its `slot` attribute is released,
 * without a disconnection of its own.
 *
 * A child that upgrades or connects after the read fires no `slotchange`, so
 * every child announces its connections with `useConnectionAnnouncement`. The
 * parent reads only the announcing element and its position after the last
 * child. When it is assigned to `slot`, isn't a child yet and follows the last
 * child, as each child of an insertion in order does, it joins alone, without
 * `update`, and the join queues one read in a microtask. When it isn't a child
 * yet and doesn't follow the last child, the parent reads the slot. So a child
 * joins before the call that inserts it returns, and an insertion in order
 * costs a number of reads that doesn't depend on its children.
 *
 * A parent holds a child from its join to its release, and one parent holds it
 * at a time: a join first runs the release of the parent that holds the
 * child, which takes the child out of that parent's children, takes back its
 * values and runs its `update`. So a parent's children are always the
 * elements it holds.
 *
 * @internal
 * @returns The children, in their slot's order. The array is the parent's
 * own, as `update` receives it.
 */
export function useChildren<
  T extends Held,
  C extends ControlledElement = ControlledElement,
>(
  host: ControlledElement,
  slot: HTMLSlotElement,
  receivers: WeakMap<Element, T>,
  { join, leave, update, append }: ChildrenCallbacks<T, C>,
): () => readonly C[] {
  let children: C[] = [];
  // The children as a set, so a join and a read find a child in constant time.
  let held = new Set<C>();
  // Whether a join queued a read that no read has run since.
  let queued = false;

  // The release that another parent's join runs.
  const release = (child: C): void => {
    const part = receivers.get(child)!;
    part.release = undefined;
    held.delete(child);
    children = children.filter((element) => element !== child);
    leave?.(child, part);
    update?.(children);
  };

  const hold = (child: C, part: T): void => {
    part.release?.();
    part.release = () => {
      release(child);
    };
    join?.(child, part);
  };

  const read = (): void => {
    queued = false;

    // Only an element of class `C` registers in `receivers`.
    const next = slot
      .assignedElements()
      .filter((element): element is C => receivers.has(element));
    const kept = new Set(next);

    for (const child of children) {
      if (!kept.has(child)) {
        const part = receivers.get(child)!;
        part.release = undefined;
        leave?.(child, part);
      }
    }

    for (const child of next) {
      if (!held.has(child)) {
        hold(child, receivers.get(child)!);
      }
    }

    children = next;
    held = kept;
    update?.(children);
  };

  // The event doesn't bubble, so only the capture phase reaches the slot. Its
  // target is the announcing element, which an element nested in an assigned
  // one can also be.
  slot.addEventListener(
    CHILD_CONNECTED,
    (event) => {
      const child = event.target as C;
      const part = receivers.get(child);

      if (!part || held.has(child) || child.assignedSlot !== slot) {
        return;
      }

      const last = children.at(-1);

      // A sibling that precedes the last child, or a last child that left
      // the tree, doesn't give the exact `FOLLOWING`.
      if (
        last &&
        last.compareDocumentPosition(child) !== Node.DOCUMENT_POSITION_FOLLOWING
      ) {
        read();
        return;
      }

      hold(child, part);
      children.push(child);
      held.add(child);
      append?.(child);

      if (!queued) {
        queued = true;
        queueMicrotask(() => {
          if (queued) {
            read();
          }
        });
      }
    },
    { capture: true },
  );

  slot.addEventListener('slotchange', read);
  useConnected(host, read);

  return () => children;
}
