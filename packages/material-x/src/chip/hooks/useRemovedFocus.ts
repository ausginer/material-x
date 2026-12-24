import type { ControlledElement } from '@ydinjs/core/element.js';

function canTakeFocus(chip: ControlledElement): boolean {
  return !chip.hidden && !chip.hasAttribute('disabled');
}

/**
 * Moves the focus of a chip that the page removes at its `remove` event to
 * the chip that took its place, or to the one before it.
 *
 * @param getChips - The set's chips as it read them last.
 * @returns The function that the set calls with its chips after each read of
 *   its slot, and that moves focus once they no longer hold the removed chip.
 */
export function useRemovedFocus(
  host: ControlledElement,
  getChips: () => readonly ControlledElement[],
): (current: readonly ControlledElement[]) => void {
  // The chip that had focus when it asked to be removed, and its place, unless
  // focus left the chip since.
  let removed: Readonly<{ chip: ControlledElement; index: number }> | undefined;

  // A listener of the chip itself may remove it, so the set reads the chip
  // in the capture phase, before the event reaches it. The listener is on
  // the set's own host, so it needs no removal at a disconnection.
  host.addEventListener(
    'remove',
    ({ target }) => {
      const chip = getChips().find((child) => child === target);

      if (chip?.matches(':focus-within')) {
        removed = { chip, index: getChips().indexOf(chip) };
      }
    },
    { capture: true },
  );

  // Focus that leaves the chip ends the record, after the task: Chromium
  // fires `focusout` during the removal of a focused element, and the
  // removal's slot change reads the record first.
  host.addEventListener('focusout', ({ target, relatedTarget }) => {
    // The record that the focus leaves. By the end of the task, another
    // `remove` may have written its own.
    const record = removed;

    if (
      record?.chip === target &&
      !record.chip.contains(relatedTarget as Node | null)
    ) {
      setTimeout(() => {
        if (removed === record) {
          removed = undefined;
        }
      });
    }
  });

  return (current) => {
    if (removed && !current.includes(removed.chip)) {
      // The chip in the removed one's place, or the one before it, among
      // the chips that can take focus, as the arrows skip the others.
      const next =
        current.slice(removed.index).find(canTakeFocus) ??
        current.slice(0, removed.index).findLast(canTakeFocus);
      // Before the focus, whose events read the record.
      removed = undefined;
      next?.focus();
    }
  };
}
