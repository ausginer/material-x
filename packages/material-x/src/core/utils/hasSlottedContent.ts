/**
 * Whether a node other than a slot reaches `slot`, also through the slots that
 * the page's own elements forward to it. A forwarded slot is an assigned node
 * itself, so `assignedNodes()` alone isn't empty while nothing fills it. What a
 * forwarded slot shows as its own fallback content counts.
 *
 * A `slotchange` of a forwarded slot bubbles to `slot`, so a listener on `slot`
 * hears each change of the answer.
 *
 * @param slot - A slot of a component's shadow tree without fallback content of
 * its own, which would count too.
 */
export function hasSlottedContent(slot: HTMLSlotElement): boolean {
  return slot.assignedNodes({ flatten: true }).length > 0;
}
