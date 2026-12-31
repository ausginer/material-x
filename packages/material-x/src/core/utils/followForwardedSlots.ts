/**
 * The forwarded slots through which elements reach `slot`: each `<slot>` of a
 * page's own element that is assigned to it, and the ones of further wrappers.
 */
export function getForwardedSlots(
  slot: HTMLSlotElement,
): readonly HTMLSlotElement[] {
  const slots: HTMLSlotElement[] = [];

  const add = (elements: Iterable<Element>): void => {
    for (const element of elements) {
      if (element instanceof HTMLSlotElement) {
        slots.push(element);
        add(element.assignedElements());
        // The fallback content, which can have a slot too.
        add(element.children);
      }
    }
  };

  add(slot.assignedElements());

  return slots;
}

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

  // The `slotchange` of a forwarded slot bubbles to here too.
  slot.addEventListener('slotchange', () => {
    observer.disconnect();

    for (const forwarded of getForwardedSlots(slot)) {
      observer.observe(forwarded, { attributeFilter: ['hidden'] });
    }
  });
}
