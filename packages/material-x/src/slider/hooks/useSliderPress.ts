import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';

/**
 * What the browser has decided about a press that isn't a mouse's:
 * - `idle`: there is none to decide on, and an `input` is the user's;
 * - `pressed`: it hasn't moved, so its first `input` is held back;
 * - `held`: its `input` is held back;
 * - `cancelled`: it wasn't the slider's, and what the engine fires after it
 *   isn't the user's.
 */
type PressPhase = 'idle' | 'pressed' | 'held' | 'cancelled';

/**
 * Follows the presses on `input`, the slider's native range, and tells the
 * user's `input` and `change` from those of a press that the browser turns into
 * a scroll. The host has the `pressed` state during a press, which also ends
 * when the slider is disabled or leaves the document.
 *
 * @param getShown - The number that the slider shows, as the input's string.
 * @param write - Writes the requested number to the input again, in place of
 *   the one that a press gave it.
 * @param takeInput - Takes the input's number as the one that the user asked
 *   for.
 */
export function useSliderPress(
  host: ControlledElement,
  input: HTMLInputElement,
  getShown: () => string,
  write: () => void,
  takeInput: () => void,
): void {
  const innards = internals(host);
  // An input by touch may be a press that the browser turns into a scroll, so
  // it is held back until the browser has decided.
  let press: PressPhase = 'idle';
  // The pointer of the press in progress.
  let pointer: number | null = null;
  let pressedValue = '';
  let isUncommitted = false;

  const reportHeld = () => {
    if (press === 'held') {
      press = 'idle';

      if (input.value !== getShown()) {
        input.dispatchEvent(
          new Event('input', { bubbles: true, composed: true }),
        );
      }
    }
  };

  const setPressed = (pressed: boolean) => {
    toggleState(innards, 'pressed', pressed);
  };

  const endPress = () => {
    if (press === 'held') {
      press = 'idle';
      write();
    }

    setPressed(false);
  };

  const commit = () => {
    isUncommitted = false;
    host.dispatchEvent(new Event('change', { bubbles: true }));
  };

  use(host, { disconnected: endPress });
  useFormDisabled(host, (disabled) => {
    if (disabled) {
      endPress();
    }
  });

  input.addEventListener('input', (event) => {
    if (press === 'pressed') {
      press = 'held';
      event.stopImmediatePropagation();
    } else if (
      press === 'cancelled' &&
      // Firefox puts back the number that it had at the press, which the
      // bounds may have changed since.
      (input.value === pressedValue || input.value === getShown())
    ) {
      event.stopImmediatePropagation();
      write();
    } else {
      press = 'idle';
      isUncommitted = true;
      takeInput();
    }
  });
  input.addEventListener('change', () => {
    // Chromium fires it at the lift after the cancel if a script wrote.
    if (press !== 'cancelled') {
      reportHeld();
      commit();
    }
  });
  // A key after a cancelled press is the user's.
  input.addEventListener('keydown', () => {
    if (press === 'cancelled') {
      press = 'idle';
    }
  });
  input.addEventListener(
    'pointerdown',
    ({ button, isPrimary, pointerId, pointerType }) => {
      // The tracking and the look ignore another pointer, and the range
      // doesn't. A primary pointer's press begins anew, in case a release
      // was missed.
      if (pointer === null || isPrimary) {
        press = pointerType === 'mouse' ? 'idle' : 'pressed';
        pointer = pointerId;
        pressedValue = input.value;
        isUncommitted = false;
        setPressed(button === 0);
      }
    },
  );
  input.addEventListener('pointermove', ({ pointerId }) => {
    if (press === 'pressed' && pointerId === pointer) {
      press = 'idle';
    }
  });
  input.addEventListener('pointerup', ({ pointerId }) => {
    if (pointerId === pointer) {
      reportHeld();
      press = 'idle';
      pointer = null;
      setPressed(false);
    }
  });
  // The browser took the press for a scroll, or the system took a slide.
  input.addEventListener('pointercancel', ({ pointerId }) => {
    if (pointerId === pointer) {
      endPress();
      press = 'cancelled';
      pointer = null;

      if (isUncommitted) {
        commit();
      }
    }
  });
}
