import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Moves the focus of a chip that the page removes at its `remove` event to
 * the chip that took its place, or to the one before it, past each chip that
 * can't take focus. Focus that has moved from a chip to another element stays
 * there.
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
  // Whether focus moved from a chip to another element since the last search
  // for a chip to focus began.
  let hasMoved = false;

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

  host.addEventListener('focusout', ({ target, relatedTarget }) => {
    if (relatedTarget) {
      // Another element took focus, so the record ends at once: the removal may
      // follow in the same task.
      if (!(target as Element).contains(relatedTarget as Node)) {
        hasMoved = true;

        if (removed?.chip === target) {
          removed = undefined;
        }
      }

      return;
    }

    // The record that the focus leaves. By the end of the task, another
    // `remove` may have written its own.
    const record = removed;

    // Focus that no element took ends the record after the task: Chromium fires
    // this event during the removal of a focused element, and the removal's
    // slot change reads the record first.
    if (record?.chip === target) {
      setTimeout(() => {
        if (removed === record) {
          removed = undefined;
        }
      });
    }
  });

  return (current) => {
    if (removed && !current.includes(removed.chip)) {
      // From the chip in the removed one's place on, and then back from the
      // one before it.
      const candidates = [
        ...current.slice(removed.index),
        ...current.slice(0, removed.index).toReversed(),
      ];
      // Before the focus, whose events read the record.
      removed = undefined;
      hasMoved = false;
      // The browser says which chip can take focus: a disabled or a hidden one
      // stays without it. `checkVisibility()` is false for a chip whose host is
      // `display: contents`. A chip whose `focus` listener moves focus on has
      // taken it, and the search ends there too.
      candidates.some((chip) => {
        chip.focus();
        return hasMoved || chip.matches(':focus-within');
      });
    }
  };
}
