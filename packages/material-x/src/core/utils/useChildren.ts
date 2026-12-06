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
 * Finds a parent's children among the elements assigned to `slot`: those that
 * have a receiver in `receivers`, which a child of the same copy of the package
 * registers at construction. Every other assigned element is slotted content,
 * and the parent gives it nothing.
 *
 * It reads the slot on each `slotchange` and each connection, and again once an
 * assigned element that isn't defined yet is defined, because an upgrade fires
 * no `slotchange`. Each read compares the children with the last read's, so an
 * element that leaves by removal, by a move or by a change of its `slot`
 * attribute is released, without a disconnection of its own.
 *
 * @internal
 * @returns The children of the last read.
 */
export function useChildren<T, C extends ControlledElement = ControlledElement>(
  host: ControlledElement,
  slot: HTMLSlotElement,
  receivers: WeakMap<Element, T>,
  { join, leave, update }: ChildrenCallbacks<T, C>,
): () => readonly C[] {
  let children: readonly C[] = [];
  // The names waited for in this connection.
  const waiting = new Set<string>();

  const read = (): void => {
    const assigned = slot.assignedElements();
    // Only an element of class `C` registers in `receivers`.
    const next = assigned.filter((element): element is C =>
      receivers.has(element),
    );

    for (const child of children) {
      if (!next.includes(child)) {
        leave?.(child, receivers.get(child)!);
      }
    }

    for (const child of next) {
      if (!children.includes(child)) {
        join?.(child, receivers.get(child)!);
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
