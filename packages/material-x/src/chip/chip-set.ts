import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { useRovingTabindex } from '@ydinjs/core/controllers/useRovingTabindex.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import chipSetTemplate from './chip-set.tpl.html' with { type: 'html' };
import { chipActions } from './ChipCore.ts';
import setStyles from './styles/set/main.css.ts' with { type: 'css' };

export type ChipSetProperties = EmptyObject;
export type ChipSetEvents = EmptyObject;
export type ChipSetCSSProperties = EmptyObject;

function isChip(element: Element): element is ControlledElement {
  return chipActions.has(element);
}

const ChipSetConstructor: Composed<ControlledElementConstructor, []> =
  compose(ControlledElement);

/**
 * @tag mx-chip-set
 *
 * @summary Chip sets hold chips, as a toolbar with one tab stop.
 *
 * @description
 * The set is a toolbar: the page names it with `aria-label` or
 * `aria-labelledby`. Tab enters it at the chip that had focus last, or at the
 * first chip, and leaves it. The arrow keys move through the chips' actions,
 * an input chip's two buttons included, mirrored in right-to-left text, and
 * wrap. Home and End move to the first and the last chip. A disabled chip, and
 * a chip with `hidden`, are skipped.
 *
 * The set changes no chip's `selected`. When the page removes an input chip
 * that has focus, the set moves focus to the chip that took its place, or to
 * the previous chip when the removed one was last.
 *
 * It lays its chips out in rows that wrap. A page that wants one row that
 * scrolls sets `flex-wrap: nowrap` and `overflow-x: auto` on the host.
 *
 * @slot - The chips.
 */
export default class ChipSet extends ChipSetConstructor {
  constructor() {
    super();
    const root = useCore(this, [chipSetTemplate], { role: 'toolbar' }, [
      setStyles,
    ]);

    let chips: readonly ControlledElement[] = [];

    // Whether the key that moves focus goes backward, read before the roving
    // controller moves it: moving backward into an input chip lands on its
    // remove button.
    let isBackward = false;

    useEvents(this, {
      keydown: (event) => {
        const { key } = event;
        isBackward =
          (key === 'ArrowLeft' || key === 'ArrowRight') &&
          (key === 'ArrowLeft') ===
            (getComputedStyle(this).direction !== 'rtl');
      },
    });

    const updateTabStop = useRovingTabindex(this, {
      isItem: isChip,
      getAxis: () => 'horizontal',
      onKeyFocus(chip) {
        if (isBackward) {
          chipActions.get(chip)!.focusLast();
        }
      },
      // The controller reads the slot apart from the set, so an item may not
      // be a chip of this set yet, or be held by another set since.
      applyTabStop(chip, isTabStop) {
        if (chips.includes(chip)) {
          chipActions.get(chip)!.setTabStop(isTabStop);
        }
      },
    });

    // The chip that had focus when it asked to be removed, and its place.
    // The set moves focus at its next read of the slot that no longer holds
    // the chip, unless focus left the chip before.
    let removed:
      | Readonly<{ chip: ControlledElement; index: number }>
      | undefined;

    // A listener of the chip itself may remove it, so the set reads the chip
    // in the capture phase, before the event reaches it. The listener is on
    // the set's own host, so it needs no removal at a disconnection.
    this.addEventListener(
      'remove',
      (event) => {
        const chip = event.target as ControlledElement;

        if (chips.includes(chip) && chip.matches(':focus-within')) {
          removed = { chip, index: chips.indexOf(chip) };
        }
      },
      { capture: true },
    );

    useEvents(this, {
      // Focus that leaves the chip ends the record, after the task: Chromium
      // fires `focusout` during the removal of a focused element, and the
      // removal's slot change reads the record first.
      focusout(event) {
        const record = removed;

        if (
          record?.chip === event.target &&
          !record.chip.contains(event.relatedTarget as Node | null)
        ) {
          setTimeout(() => {
            if (removed === record) {
              removed = undefined;
            }
          });
        }
      },
    });

    useChildren(this, root.querySelector('slot')!, chipActions, {
      leave: (_, actions) => {
        actions.leave();
      },
      update(current) {
        chips = current;
        // The tab stop follows the chips at once: a chip that joins after the
        // controller's read of the same change gets its own.
        updateTabStop();

        if (removed && !current.includes(removed.chip)) {
          // The chip in the removed one's place, or the one before it, among
          // the chips that can take focus, as the arrows skip the others.
          const { index } = removed;
          const canTakeFocus = (chip: ControlledElement) =>
            !chip.hidden && !chip.hasAttribute('disabled');
          removed = undefined;
          (
            current.slice(index).find(canTakeFocus) ??
            current.slice(0, index).findLast(canTakeFocus)
          )?.focus();
        }
      },
    });
  }
}

customElements.define('mx-chip-set', ChipSet);

declare global {
  interface HTMLElementTagNameMap {
    'mx-chip-set': ChipSet;
  }
}
