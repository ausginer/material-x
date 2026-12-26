/**
 * Whether a node other than a forwarded slot reaches `slot`, also through the
 * slots that the page's own elements forward to it. A forwarded slot is an
 * assigned node itself, so `assignedNodes()` alone isn't empty while nothing
 * fills it. What a forwarded slot shows as its own fallback content counts.
 *
 * A `slotchange` of a forwarded slot bubbles to `slot`, so a listener on `slot`
 * hears a forwarded slot get content or lose it. The insertion of a forwarded
 * slot into a shadow tree changes the answer without a `slotchange`: outside
 * one, the slot is an ordinary element and counts as content. When the
 * component is inserted with its forwarded slots, it connects, so a component
 * that keeps the answer reads it again on each connection.
 *
 * @param slot - A slot of a component's shadow tree without fallback content of
 * its own, which would count too.
 */
export function hasSlottedContent(slot: HTMLSlotElement): boolean {
  return slot.assignedNodes({ flatten: true }).length > 0;
}
