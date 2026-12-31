import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * Remembers the element that had focus before focus entered `host`, a
 * snackbar. Focus that moves inside the snackbar keeps that element, and so
 * does focus that comes back from no element to the element that it left last
 * (`repo:RD-152` property 14).
 *
 * @param slots - The slots of the host's shadow tree.
 * @returns The function that forgets the element, and focuses it if focus is in
 * the snackbar. The snackbar calls it before it closes, because a manual popover
 * that hides with focus in it leaves focus on `body`.
 */
export function useFocusReturn(
  host: ControlledElement,
  slots: Iterable<HTMLSlotElement>,
): () => void {
  let returnTo: HTMLElement | null = null;
  // The element in the snackbar that focus left last. It tells focus that moves
  // inside the snackbar from focus that enters it. No tree does: an element that
  // a page's own element passes on is no descendant of the host, nor of an
  // element around the slot that passes it on.
  let left: EventTarget | null = null;

  host.addEventListener('focusout', ({ target }) => {
    left = target;
  });
  host.addEventListener('focusin', ({ target, relatedTarget }) => {
    // When the window gets focus back, Chromium and Firefox fire this event at
    // the element that had it, without a `relatedTarget`.
    if ((relatedTarget ?? target) !== left) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      returnTo = relatedTarget as HTMLElement | null;
    }
  });

  return () => {
    // oxlint-disable-next-line ydin/no-alias -- the variable is cleared before the element takes focus
    const element = returnTo;
    returnTo = null;

    // Chromium doesn't match `:focus-within` on the host while a slotted
    // element of the popover has focus, so the slotted elements are read.
    if (
      element?.isConnected &&
      Array.from(slots).some((slot) =>
        slot
          .assignedElements({ flatten: true })
          .some((slotted) => slotted.matches(':focus-within')),
      )
    ) {
      element.focus();
    }
  };
}
