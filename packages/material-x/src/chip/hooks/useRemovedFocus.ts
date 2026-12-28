import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Moves the focus of a chip that the page removes, at its `remove` event or
 * later, to the chip that took its place, or to the one before it, past each
 * chip that can't take focus. What counts is the chip's focus at its removal:
 * focus that has moved from the chip to another element stays there, and focus
 * that came back to the chip moves on.
 *
 * @returns The function that the set calls with its chips after each read of
 *   its slot, and that moves focus once they no longer hold the focused chip.
 */
export function useRemovedFocus(
  host: ControlledElement,
): (current: readonly ControlledElement[]) => void {
  // The set's chips as it read them last. The set adds a chip that joins after
  // the last one to the same array, so they are up to date between the reads.
  let chips: readonly ControlledElement[] = [];
  // The chips that have asked to be removed. The page may answer several of
  // them later, in any order.
  const asked = new WeakSet<ControlledElement>();
  // The chip that has focus, or that lost it to no element in this task.
  let focused: ControlledElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Whether a chip took focus since the last search for one began.
  let hasTaken = false;

  // A listener of the chip itself may remove it, so the set reads the chip
  // in the capture phase, before the event reaches it. The listener is on
  // the set's own host, so it needs no removal at a disconnection.
  host.addEventListener(
    'remove',
    ({ target }) => {
      const chip = chips.find((child) => child === target);

      if (chip) {
        asked.add(chip);

        // A chip that had focus before the set was created fired no `focusin`
        // that the set could hear. Chromium stops matching `:focus-within` on
        // it when its slot changes, but not `:focus`.
        if (chip.matches(':focus')) {
          focused = chip;
        }
      }
    },
    { capture: true },
  );

  // Before a listener of the chip itself, which may move focus on. The browser
  // then fires no `focusin` at the chip.
  host.addEventListener(
    'focus',
    () => {
      hasTaken = true;
    },
    { capture: true },
  );

  host.addEventListener('focusin', ({ target }) => {
    clearTimeout(timer);
    focused = chips.find((child) => child === target);
  });

  host.addEventListener('focusout', ({ relatedTarget }) => {
    // Another element took focus. The removal may follow in the same task.
    if (relatedTarget) {
      focused = undefined;
      return;
    }

    // Chromium fires this event during the removal of a focused element too,
    // and the removal's slot change reads the chip before the timer runs.
    timer = setTimeout(() => {
      focused = undefined;
    });
  });

  return (current) => {
    // oxlint-disable-next-line ydin/no-alias -- the variable is written before another chip takes focus
    const chip = focused;
    // oxlint-disable-next-line ydin/no-alias -- the variable is written before another chip takes focus
    const previous = chips;
    chips = current;

    if (chip && current.includes(chip)) {
      // Firefox and WebKit fire no `focusout` at a chip that loses focus by a
      // move to another place in the set.
      if (!chip.matches(':focus')) {
        focused = undefined;
      }
    } else if (chip) {
      focused = undefined;

      if (asked.has(chip)) {
        // The place after the last chip before the removed one that is left,
        // because one read can find several chips removed.
        const before = new Set(previous.slice(0, previous.indexOf(chip)));
        const place = current.findLastIndex((child) => before.has(child)) + 1;

        hasTaken = false;
        // From the chip in the removed one's place on, and then back from the
        // one before it. The browser says which chip can take focus: a disabled
        // or a hidden one fires no `focus`. `checkVisibility()` is false for a
        // chip whose host is `display: contents`.
        [...current.slice(place), ...current.slice(0, place).toReversed()].some(
          (child) => {
            child.focus();
            return hasTaken;
          },
        );
      }
    }
  };
}
