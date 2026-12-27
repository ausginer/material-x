import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import type { Checkable } from '@ydinjs/core/traits/checkable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { Indeterminable } from '../indeterminable.ts';

const CHECKED_ICON = 'check_small';
const INDETERMINATE_ICON = 'check_indeterminate_small';
// The states that play the reveals, each named after its keyframes.
const CHECK_REVEAL = 'check-reveal';
const INDETERMINATE_REVEAL = 'indeterminate-reveal';

/**
 * Shows the checkbox's mark in `icon`: the dash while the host is
 * indeterminate, else the check while it is checked, else none.
 *
 * The mark plays its reveal only when it changes on a box that has been drawn.
 * A box draws at rest the mark that it has when it connects, whether the mark
 * comes from the page's markup, a script or a declarative root.
 *
 * @returns The function that shows the mark again.
 */
export function useMark(
  host: ControlledElement & Checkable & Indeterminable,
  icon: HTMLElement,
): () => void {
  const innards = internals(host);
  // The box counts as drawn from the first frame after each connection.
  let isDrawn = false;
  let frame = 0;

  const showMark = () => {
    const mark = host.indeterminate
      ? INDETERMINATE_ICON
      : host.checked
        ? CHECKED_ICON
        : '';

    if (icon.textContent === mark) {
      return;
    }

    icon.textContent = mark;

    if (isDrawn) {
      toggleState(innards, CHECK_REVEAL, mark === CHECKED_ICON);
      toggleState(innards, INDETERMINATE_REVEAL, mark === INDETERMINATE_ICON);

      if (mark) {
        requestAnimationFrame(dropHiddenReveal);
      }
    }
  };

  const clearReveals = () => {
    toggleState(innards, CHECK_REVEAL, false);
    toggleState(innards, INDETERMINATE_REVEAL, false);
  };

  // A box under `display: none`, its own or an ancestor's, starts no
  // animation, and would start the reveal whose state it still has when its
  // box returns. The frame after a change drops the state from such a box,
  // so that it draws the new mark at rest when it shows again. The check
  // waits for the frame because a read in the change's task would style the
  // box there, once for each box that a script changes in one task.
  const dropHiddenReveal = () => {
    if (!host.checkVisibility()) {
      clearReveals();
    }
  };

  // A reveal's state leaves when its animation ends or is cancelled. An
  // element whose box returns after `display: none` starts its CSS
  // animations again, so a state that stayed would play the reveal again.
  const endReveal = ({ animationName }: AnimationEvent) => {
    toggleState(innards, animationName, false);
  };
  icon.addEventListener('animationend', endReveal);
  icon.addEventListener('animationcancel', endReveal);

  use(host, {
    connected() {
      frame = requestAnimationFrame(() => {
        isDrawn = true;
      });
    },
    // A box taken out during a reveal doesn't play it again when it
    // connects again.
    disconnected() {
      cancelAnimationFrame(frame);
      isDrawn = false;
      clearReveals();
    },
  });

  return showMark;
}
