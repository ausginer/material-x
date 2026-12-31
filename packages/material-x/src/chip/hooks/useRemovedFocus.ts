import type { ControlledElement } from '@ydinjs/core/element.js';

/** The chips from `start` on, up to the first one that `others` holds too. */
function takeUnshared(
  chips: readonly ControlledElement[],
  start: number,
  others: readonly ControlledElement[],
): readonly ControlledElement[] {
  const rest = chips.slice(start);
  const end = rest.findIndex((chip) => others.includes(chip));

  return end < 0 ? rest : rest.slice(0, end);
}

/**
 * Finds the place that a removed chip had: after the last chip before it that
 * stays, and after the new chips that replaced the ones between the two.
 *
 * The page removed as many chips there as left, less the new ones. A `remove`
 * alone doesn't show a removal, because the page may have kept the chip and
 * replaced it now.
 */
function findPlace(
  current: readonly ControlledElement[],
  previous: readonly ControlledElement[],
  removed: ControlledElement,
  asked: WeakSet<ControlledElement>,
): number {
  const before = new Set(previous.slice(0, previous.indexOf(removed)));
  const start = current.findLastIndex((chip) => before.has(chip)) + 1;
  const left = takeUnshared(
    previous,
    previous.indexOf(current[start - 1]!) + 1,
    current,
  );
  const added = takeUnshared(current, start, previous).length;
  const earlier = left.slice(0, left.indexOf(removed));
  // The removals besides this one. The page may also add chips in the same
  // script, which would make the number negative.
  const others = Math.max(left.length - added - 1, 0);
  const replaced =
    earlier.length -
    Math.min(earlier.filter((chip) => asked.has(chip)).length, others);

  // A chip that left without a `remove` may have no new chip in its place.
  return start + Math.min(replaced, added);
}

/**
 * Moves the focus of a chip that the page removes, at its `remove` event or
 * later, to the chip that took its place, or to the one before it, past each
 * chip that can't take focus. What counts is the chip's focus at its removal:
 * focus that left the chip and came back moves on too.
 *
 * It decides when the page's script that removed the chip has run, so the page
 * can draw its chips again or focus an element of its own in the same script.
 * It moves focus only while no element of the document has it.
 *
 * @param hasFocus - Whether a chip has the focus of its document, also while
 *   another window has focus.
 * @returns The function that the set calls with its chips after each read of
 *   its slot.
 */
export function useRemovedFocus(
  host: ControlledElement,
  hasFocus: (chip: ControlledElement) => boolean,
): (current: readonly ControlledElement[]) => void {
  // The set's chips as it read them last. The set adds a chip that joins after
  // the last one to the same array, so they are up to date between the reads,
  // until another set takes a chip: the next read then gives a new array.
  let chips: readonly ControlledElement[] = [];
  // The chips from before the first change of the page's script.
  let previous: readonly ControlledElement[] = [];
  // The chips that have asked to be removed. The page may answer several of
  // them later, in any order.
  const asked = new WeakSet<ControlledElement>();
  // The chip that has focus, or that lost it in this task.
  let focused: ControlledElement | undefined;
  let isQueued = false;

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
        // that the set could hear.
        if (hasFocus(chip)) {
          focused = chip;
        }
      }
    },
    { capture: true },
  );

  host.addEventListener('focusin', ({ target }) => {
    focused = chips.find((child) => child === target);
  });

  // The removal may follow in the same task, and Chromium fires this event
  // during the removal of a focused element too. Chromium and Firefox also fire
  // it when the window loses focus, while the chip keeps the document's.
  host.addEventListener('focusout', () => {
    setTimeout(() => {
      if (focused && !hasFocus(focused)) {
        focused = undefined;
      }
    });
  });

  const settle = (): void => {
    // oxlint-disable-next-line ydin/no-alias -- the variable is written before another chip takes focus
    const chip = focused;
    // oxlint-disable-next-line ydin/no-alias -- the variable is written before its old value is read
    const old = previous;
    isQueued = false;
    previous = [...chips];

    if (!chip || chips.includes(chip)) {
      return;
    }

    focused = undefined;

    if (!asked.has(chip)) {
      return;
    }

    const place = findPlace(previous, old, chip, asked);

    // From the chip in the removed one's place on, and then back from the one
    // before it. The browser says which chip can take focus: a disabled or a
    // hidden one takes none. `checkVisibility()` is false for a chip whose host
    // is `display: contents`.
    for (const child of [
      ...previous.slice(place),
      ...previous.slice(0, place).toReversed(),
    ]) {
      // Read again for each chip, because its `focus` listener may move focus
      // on. It is the seventh exception of `repo:RD-125` property 2.
      const { activeElement, body } = host.ownerDocument;

      if (activeElement && activeElement !== body) {
        return;
      }

      child.focus();

      // Chromium and Firefox fire no `focusin` while another window has focus.
      if (hasFocus(child)) {
        focused = child;
      }
    }
  };

  return (current) => {
    chips = current;

    if (!focused) {
      previous = [...current];
    } else if (!isQueued) {
      // The microtask runs after the page's script, and after the reads that
      // the script's changes have queued before it.
      isQueued = true;
      queueMicrotask(settle);
    }
  };
}
