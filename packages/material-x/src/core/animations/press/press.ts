import { use, type ControlledElement } from '@ydinjs/core/element.js';
import { Spring } from '@ydinjs/core/utils/spring.js';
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
 * `element`'s `--_press`, 0 at rest and 1 pressed, with a spring
 * (`repo:RD-156` properties 2 and 3, `repo:RD-164` properties 2 and 3,
 * `repo:RD-165` properties 2 and 3, `repo:RD-166`).
 *
 * `element` has a box, because Firefox doesn't update, at each frame, an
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
 *   caller reports it through `key`.
 *
 * No press starts while `isDisabled` returns `true`. The caller ends the press
 * when the control is disabled. A press ends at once when the host disconnects,
 * so that it is at rest when it connects again.
 *
 * `onChange` runs when the press starts and when it ends, in the same task as
 * the spring.
 *
 * @param host - The host whose connection the press follows.
 * @param element - The element whose `--_press` moves: the host, or an
 *   element of its shadow tree that has a box.
 * @param target - The control's native element.
 * @param isDisabled - Whether the control is disabled.
 * @param onChange - Takes `true` when the press starts and `false` when it
 *   ends.
 */
export function usePress(
  host: ControlledElement,
  element: Element,
  target: HTMLElement,
  isDisabled: () => boolean,
  onChange?: (pressed: boolean) => void,
): Press {
  const spring = new Spring(
    element,
    '--_press',
    '--_press-stiffness',
    '--_press-damping',
  );
  const sources = new Set<Source>();
  let pointerId: number | undefined;
  let touchTimer: ReturnType<typeof setTimeout> | undefined;

  const start = (source: Source) => {
    if (sources.size === 0) {
      spring.to(1);
      onChange?.(true);
    }

    sources.add(source);
  };

  const stop = (source: Source) => {
    if (sources.delete(source) && sources.size === 0) {
      spring.to(0);
      onChange?.(false);
    }
  };

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) {
      return;
    }

    releasePointer();

    if (touchTimer !== undefined) {
      clearTimeout(touchTimer);
      touchTimer = undefined;

      // A tap shorter than the delay starts its press and ends it at once.
      if (event.type === 'pointercancel') {
        return;
      }

      start('pointer');
    }

    stop('pointer');
  };

  const releasePointer = () => {
    const { ownerDocument } = host;
    ownerDocument.removeEventListener('pointerup', onPointerEnd, true);
    ownerDocument.removeEventListener('pointercancel', onPointerEnd, true);
    pointerId = undefined;
  };

  const forget = () => {
    if (pointerId !== undefined) {
      releasePointer();
    }

    clearTimeout(touchTimer);
    touchTimer = undefined;
  };

  const end = () => {
    forget();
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

  target.addEventListener('pointerdown', (event) => {
    if (
      !event.isPrimary ||
      (event.pointerType !== 'touch' && event.button !== 0) ||
      pointerId !== undefined ||
      isDisabled()
    ) {
      return;
    }

    ({ pointerId } = event);
    const { ownerDocument } = host;
    ownerDocument.addEventListener('pointerup', onPointerEnd, true);
    ownerDocument.addEventListener('pointercancel', onPointerEnd, true);

    if (event.pointerType === 'touch') {
      touchTimer = setTimeout(() => {
        touchTimer = undefined;
        start('pointer');
      }, TOUCH_DELAY_MS);
    } else {
      start('pointer');
    }
  });

  // A listener that cancels the drag may run after this one, so the press reads
  // `defaultPrevented` in a task after the dispatch.
  target.addEventListener('dragstart', (event) => {
    const id = pointerId;

    if (id === undefined) {
      return;
    }

    setTimeout(() => {
      if (!event.defaultPrevented && pointerId === id) {
        forget();
        stop('pointer');
      }
    });
  });

  if (target instanceof HTMLButtonElement) {
    target.addEventListener('keydown', (event) => {
      if (event.key === ' ' && !event.repeat) {
        key(true);
      }
    });
    target.addEventListener('keyup', (event) => {
      if (event.key === ' ') {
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
      forget();

      if (sources.size > 0) {
        sources.clear();
        onChange?.(false);
      }

      spring.set(0);
    },
  });

  return { end, key };
}
