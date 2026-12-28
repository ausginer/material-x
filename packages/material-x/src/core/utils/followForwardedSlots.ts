/**
 * Calls `onChange` after each change of the `hidden` attribute on a forwarded
 * slot, a `<slot>` of a page's own element through which elements reach `slot`. A
 * hidden one hides what it passes on, so a parent with a tab stop chooses it
 * again (`repo:RD-126` property 2). Without a wrapper, nothing is observed.
 */
export function followForwardedSlots(
  slot: HTMLSlotElement,
  onChange: () => void,
): void {
  // oxlint-disable-next-line ydin/no-mutation-observer -- a forwarded slot is no child, and nothing else reports its `hidden`
  const observer = new MutationObserver(onChange);

  const follow = (elements: Iterable<Element>): void => {
    for (const element of elements) {
      if (element instanceof HTMLSlotElement) {
        observer.observe(element, { attributeFilter: ['hidden'] });
        follow(element.assignedElements());
        // The fallback content, which can have a slot too.
        follow(element.children);
      }
    }
  };

  // The `slotchange` of a forwarded slot bubbles to here too.
  slot.addEventListener('slotchange', () => {
    observer.disconnect();
    follow(slot.assignedElements());
  });
}
