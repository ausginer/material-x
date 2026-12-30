import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import type { ControlledElement } from '@ydinjs/core/element.js';
import type { ChildContext, ChildLink } from './useChildContext.ts';
import { CHILD_CONNECTED } from './useConnectionAnnouncement.ts';

/** What a parent does when its children change. */
export type ChildrenCallbacks<C extends ControlledElement = ControlledElement> =
  Readonly<{
    /**
     * Runs after each read, with the children in their slot's order. The array
     * is the parent's own: until the next read or release replaces it, each
     * join by announcement appends the joined child to it. A holder that
     * compares it with a later array, or gives it to code that needs it
     * unchanged, copies it.
     */
    update?: (children: readonly C[]) => void;
    /**
     * Runs after a child that announced its connection or its new slot joins
     * after the last child, with that child. The child can have been connected
     * before. `update` runs at the read that the join queues.
     */
    append?: (child: C) => void;
    /** Runs when a child reports a change. */
    change?: (child: C) => void;
  }>;

/** A parent's children, and what it gives them. */
export type Children<
  V extends object,
  A extends object,
  C extends ControlledElement = ControlledElement,
> = Readonly<{
  /** The children, in their slot's order. The array is the parent's own. */
  get: () => readonly C[];
  /** Gives values to every child, and to each child that joins later. */
  give: (values: Partial<V>) => void;
  /**
   * Gives values to one child, if the parent holds it. An element that the
   * parent doesn't hold yet, or that another parent holds since, gets nothing.
   */
  giveTo: (child: C, values: Partial<V>) => void;
  /** The actions of one child. */
  actionsOf: (child: C) => A;
}>;

/**
 * Finds a parent's children among the elements that reach `slot`: those that
 * have a link in `context`, which a child of the same copy of the package
 * registers at construction. Every other element there is slotted content, and
 * the parent gives it nothing.
 *
 * An element reaches `slot` when it is assigned to it, or when a forwarded
 * slot, a `<slot>` of a page's own element that is assigned to `slot`, passes
 * the element on or shows it as its fallback content. The forwarded slot itself
 * is no child (`repo:RD-126` property 2).
 *
 * It reads the slot on each `slotchange` and each connection of its own. Each
 * read compares the children with the last read's, so an element that leaves
 * by removal, by a move or by a change of its `slot` attribute is released,
 * without a disconnection of its own.
 *
 * A child that upgrades or connects after the read fires no `slotchange`, so
 * every child announces its connections with `useConnectionAnnouncement`. The
 * JSDoc of {@link CHILD_CONNECTED} says which child also announces a change of
 * its `slot` attribute. The parent reads only the announcing element and its
 * position after the last child. When it isn't a child yet and follows the last
 * child, with the same parent and the same `slot` attribute, as each child of an
 * insertion in order does, it joins alone, without `update`, and the join queues
 * one read in a microtask. Any other new child makes the parent read the slot.
 * So a child joins before the call that inserts it returns, and an insertion in
 * order costs a number of reads that doesn't depend on its children.
 *
 * A parent holds a child from its join to its release, and one parent holds it
 * at a time: a join first runs the release of the parent that holds the
 * child, which takes the child out of that parent's children and takes back
 * its values. That parent's `update` runs at its next read, which the
 * `slotchange` of the same move causes. So a parent's children are always the
 * elements it holds, and until that read, what it derived from them can still
 * be from before the move. A child that leaves or that another parent takes
 * loses every value of this one, so a parent has nothing to clean up on it.
 * One that comes back before the read has lost them too, so `update` gives again
 * what the parent gave to it alone.
 *
 * @internal
 */
export function useChildren<
  V extends object,
  A extends object,
  C extends ControlledElement = ControlledElement,
>(
  host: ControlledElement,
  slot: HTMLSlotElement,
  context: ChildContext<V, A>,
  { update, append, change }: ChildrenCallbacks<C> = {},
): Children<V, A, C> {
  // The values that every child has.
  const shared: Partial<V> = {};
  let children: C[] = [];
  // The children as a set, so a join and a read find a child in constant time.
  let held = new Set<C>();
  // Whether a join queued a read that no read has run since.
  let queued = false;

  // The release that another parent's join runs. The child left `slot` for that
  // parent, so a `slotchange` follows, and its read runs `update`.
  const release = (child: C): void => {
    held.delete(child);
    children = children.filter((element) => element !== child);
    context.get(child)!.withdraw();
  };

  const hold = (child: C, link: ChildLink<V, A>): void => {
    link.holder.hold(() => {
      release(child);
    });
    link.give(shared);
    link.onChange = () => change?.(child);
  };

  const read = (): void => {
    queued = false;

    // Only an element of class `C` registers in `context`.
    const next = slot
      .assignedElements({ flatten: true })
      .filter((element): element is C => context.has(element));
    const kept = new Set(next);

    for (const child of children) {
      if (!kept.has(child)) {
        const link = context.get(child)!;
        link.holder.free();
        link.withdraw();
      }
    }

    for (const child of next) {
      if (!held.has(child)) {
        hold(child, context.get(child)!);
      }
    }

    children = next;
    held = kept;
    update?.(children);
  };

  // Joins the element that announced its connection or its new slot, which an
  // element nested in a slotted one can also be.
  const join = (event: Event): void => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const child = event.target as C;
    const link = context.get(child);

    if (!link || held.has(child)) {
      return;
    }

    // Only slots are between `slot` and an element that reaches it. The path
    // has them also when a wrapper's shadow root is closed, where the element's
    // `assignedSlot` is `null`.
    const path = event.composedPath();

    if (
      !path
        .slice(1, path.indexOf(slot))
        .every((node) => node instanceof HTMLSlotElement)
    ) {
      return;
    }

    const last = children.at(-1);

    // Document order is the slots' order only for two elements with one parent
    // and one `slot` attribute. The two also reach `slot` alike, which the path
    // alone doesn't tell: it has a forwarded slot whose fallback content isn't
    // shown.
    if (
      !last ||
      last.parentNode !== child.parentNode ||
      last.slot !== child.slot ||
      last.compareDocumentPosition(child) !== Node.DOCUMENT_POSITION_FOLLOWING
    ) {
      read();
      return;
    }

    hold(child, link);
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
  };

  // The event doesn't bubble, so only the capture phase reaches the slot.
  slot.addEventListener(CHILD_CONNECTED, join, { capture: true });

  slot.addEventListener('slotchange', read);
  useConnected(host, read);

  const giveTo = (child: C, values: Partial<V>): void => {
    if (held.has(child)) {
      context.get(child)!.give(values);
    }
  };

  return {
    get: () => children,
    give(values) {
      Object.assign(shared, values);

      for (const child of children) {
        giveTo(child, values);
      }
    },
    giveTo,
    actionsOf: (child) => context.get(child)!.actions,
  };
}
