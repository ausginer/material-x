const TEXT_OBSERVER_OPTIONS: MutationObserverInit = {
  characterData: true,
  childList: true,
  subtree: true,
};

/**
 * Calls `onChange` after each change of the text that reaches `slot`, a slot of
 * the component's own shadow tree: a change of the slot's content, also through
 * the slots that a page's own elements forward to it, a text node whose data
 * changes in place, and a change at any depth inside a slotted element
 * (`repo:RD-126` property 9).
 *
 * The insertion of a component that was built earlier with a forwarded slot can
 * change the text without a call. A component that keeps what it read reads it
 * again on each connection.
 */
export function followSlottedText(
  slot: HTMLSlotElement,
  onChange: () => void,
): void {
  // oxlint-disable-next-line ydin/no-mutation-observer -- a text that changes in place dispatches no `slotchange`
  const observer = new MutationObserver(onChange);

  slot.addEventListener('slotchange', () => {
    observer.disconnect();

    for (const node of slot.assignedNodes({ flatten: true })) {
      observer.observe(node, TEXT_OBSERVER_OPTIONS);
    }

    onChange();
  });
}
