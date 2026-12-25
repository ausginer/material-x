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
import { chipContext } from './ChipCore.ts';
import { useBackwardKey } from './hooks/useBackwardKey.ts';
import { useRemovedFocus } from './hooks/useRemovedFocus.ts';
import setStyles from './styles/set/main.css.ts' with { type: 'css' };

export type ChipSetProperties = EmptyObject;
export type ChipSetEvents = EmptyObject;
export type ChipSetCSSProperties = EmptyObject;

function isChip(element: Element): element is ControlledElement {
  return chipContext.has(element);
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

    const isBackward = useBackwardKey(this);

    const updateTabStop = useRovingTabindex(this, {
      isItem: isChip,
      getAxis: () => 'horizontal',
      onKeyFocus(chip) {
        if (isBackward()) {
          chips.actionsOf(chip).focusLast();
        }
      },
      // The controller reads the slot apart from the set, so an item may not
      // be a chip of this set yet, or be held by another set since. `giveTo`
      // then gives nothing.
      applyTabStop(chip, tabStop) {
        chips.giveTo(chip, { tabStop });
      },
    });

    const restoreFocus = useRemovedFocus(this, () => chips.get());

    const chips = useChildren(this, root.querySelector('slot')!, chipContext, {
      update(current) {
        // The tab stop follows the chips at once: a chip that joins after the
        // controller's read of the same change gets its own.
        updateTabStop();
        restoreFocus(current);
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
