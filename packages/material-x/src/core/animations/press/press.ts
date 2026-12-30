import { use, type ControlledElement } from '@ydinjs/core/element.js';
import { Spring, startTogether } from '@ydinjs/core/utils/spring.js';
import { TOUCH_DELAY_MS } from '../ripple/ripple.ts';
import './press.runtime.ts';

/**
 * What holds a press: a pointer, or `Space` held, on the focused `<button>` or
 * as the caller reports it.
 */
type Source = 'pointer' | 'key';

/** A control's press, which {@link usePress} returns. */
export type Press = Readonly<{
  /** Ends the press from every source, as a release does. */
  end: () => void;
  /**
   * Holds the press while `held` is `true`, for a control whose `Space` isn't
   * on `target`, as `Space` held on a `<button>` target holds it. No hold
   * starts while `isDisabled` returns `true`.
   */
  key: (held: boolean) => void;
}>;

/**
 * Tracks the press of a button, an interactive list item or a switch and moves
 * `boxOwner`'s `--_press`, 0 at rest and 1 pressed, with a spring
 * (`repo:RD-156` properties 2 and 3, `repo:RD-164` properties 2 and 3,
 * `repo:RD-165` properties 2 and 3, `repo:RD-166`).
 *
 * `boxOwner` has a box, because Firefox doesn't update, at each frame, an
 * animation of an element without one, and the descendants that draw the
 * press would see it in a few steps (`repo:RD-168` property 1). A
 * `display: contents` host gives its native element, and a host with a box
 * gives itself.
 *
 * A press is held while any of its sources holds it:
 * - a primary pointer, with the primary button of a mouse or a pen, from its
 *   `pointerdown` on `target` to its `pointerup` or `pointercancel`, wherever
 *   the pointer is then. Until that press ends, the press listens for that
 *   pointer's release on the host's document, in the capture phase, because a
 *   release off `target` reaches neither the host nor its shadow tree
 *   (`repo:RD-164` property 9). The pointer's press also ends, as at its
 *   `pointercancel`, when the browser starts a drag from `target`: a
 *   `dragstart` that no listener cancels. WebKit dispatches no
 *   `pointercancel` then;
 * - a touch, from the ripple's touch delay after its `pointerdown`, or from
 *   its release if that comes first, to its release. A touch that the browser
 *   cancels during the delay presses nothing;
 * - `Space` held on `target`, when it's a `<button>`, from a `keydown` that
 *   isn't a repeat to its `keyup`, or until `target` loses focus; or as the
 *   caller reports it through `key`. The press of a `keydown` that a listener
 *   cancels ends in a task after its dispatch, because the browser doesn't
 *   press the button then.
 *
 * No press starts while `isDisabled` returns `true`. The caller ends the press
 * when the control is disabled. A press ends at once when the host disconnects,
 * so that it is at rest when it connects again.
 *
 * `onChange` runs when the press starts and when it ends, in the same task as
 * the spring. The springs that it moves, such as those of a button's neighbours
 * in a group, start together with the press's own.
 *
 * @param host - The host whose connection the press follows.
 * @param boxOwner - The element whose `--_press` moves: the host, or an
 *   element of its shadow tree that has a box.
 * @param target - The control's native element.
 * @param isDisabled - Whether the control is disabled.
 * @param onChange - Takes `true` when the press starts and `false` when it
 *   ends.
 */
export function usePress(
  host: ControlledElement,
  boxOwner: Element,
  target: HTMLElement,
  isDisabled: () => boolean,
  onChange?: (pressed: boolean) => void,
): Press {
  const spring = new Spring(
    boxOwner,
    '--_press',
    '--_press-stiffness',
    '--_press-damping',
  );
  const sources = new Set<Source>();
  // The pointer's press in progress. Its signal releases the press's listeners
  // from the document that they were added to, wherever the host is when the
  // press ends (#751).
  let pointerPress: AbortController | undefined;
  let touchTimer: ReturnType<typeof setTimeout> | undefined;

  const start = (source: Source) => {
    if (sources.size === 0) {
      startTogether(() => {
        spring.to(1);
        onChange?.(true);
      });
    }

    sources.add(source);
  };

  const stop = (source: Source) => {
    if (sources.delete(source) && sources.size === 0) {
      startTogether(() => {
        spring.to(0);
        onChange?.(false);
      });
    }
  };

  // Every end of the pointer's press: its release or cancel, the start of a
  // drag, `end` and the disconnection.
  const resetPointer = () => {
    pointerPress?.abort();
    pointerPress = undefined;
    clearTimeout(touchTimer);
    touchTimer = undefined;
  };

  const end = () => {
    resetPointer();
    stop('pointer');
    stop('key');
  };

  const key = (held: boolean) => {
    if (!held) {
      stop('key');
    } else if (!isDisabled()) {
      start('key');
    }
  };

  target.addEventListener(
    'pointerdown',
    ({ button, isPrimary, pointerId, pointerType }) => {
      if (
        !isPrimary ||
        (pointerType !== 'touch' && button !== 0) ||
        pointerPress ||
        isDisabled()
      ) {
        return;
      }

      pointerPress = new AbortController();

      const onPointerEnd = ({ pointerId: endedId, type }: PointerEvent) => {
        if (endedId !== pointerId) {
          return;
        }

        const isTouchDelayed = touchTimer !== undefined;
        resetPointer();

        if (isTouchDelayed) {
          // A tap shorter than the delay starts its press and ends it at once.
          if (type === 'pointercancel') {
            return;
          }

          start('pointer');
        }

        stop('pointer');
      };

      const options = { capture: true, signal: pointerPress.signal };
      host.ownerDocument.addEventListener('pointerup', onPointerEnd, options);
      host.ownerDocument.addEventListener(
        'pointercancel',
        onPointerEnd,
        options,
      );

      if (pointerType === 'touch') {
        touchTimer = setTimeout(() => {
          touchTimer = undefined;
          start('pointer');
        }, TOUCH_DELAY_MS);
      } else {
        start('pointer');
      }
    },
  );

  // A listener that cancels the drag may run after this one, so the press reads
  // `defaultPrevented` in a task after the dispatch.
  target.addEventListener('dragstart', (event) => {
    // The press in which the drag started, the only one that the drag ends. By
    // that task, another one may be in progress.
    const press = pointerPress;

    if (!press) {
      return;
    }

    setTimeout(() => {
      if (!event.defaultPrevented && pointerPress === press) {
        resetPointer();
        stop('pointer');
      }
    });
  });

  if (target instanceof HTMLButtonElement) {
    let cancelTimer: ReturnType<typeof setTimeout> | undefined;

    // A listener that cancels the key may run after this one, so the press
    // starts here and reads `defaultPrevented` in a task after the dispatch.
    target.addEventListener('keydown', (event) => {
      if (event.key === ' ' && !event.repeat) {
        key(true);
        // An earlier key's task, if it hasn't run yet, would end this press.
        clearTimeout(cancelTimer);
        cancelTimer = setTimeout(() => {
          if (event.defaultPrevented) {
            stop('key');
          }
        });
      }
    });
    target.addEventListener('keyup', ({ key: name }) => {
      if (name === ' ') {
        stop('key');
      }
    });
    target.addEventListener('focusout', () => {
      stop('key');
    });
  }

  // A disconnected host has no computed style to start a spring from, so the
  // press comes to rest at once.
  use(host, {
    disconnected() {
      resetPointer();

      if (sources.size > 0) {
        sources.clear();
        startTogether(() => {
          onChange?.(false);
        });
      }

      spring.set(0);
    },
  });

  return { end, key };
}
