/**
 * Focuses `element`, and tells whether it took focus. It asks the element's
 * tree, because an `<iframe>` that has the focus doesn't match `:focus`.
 */
function focuses(element: HTMLElement): boolean {
  element.focus();

  return (
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (element.getRootNode() as Document | ShadowRoot).activeElement === element
  );
}

/**
 * Opens `dialog`, the native dialog of a shadow tree, as a modal dialog or not,
 * with the elements of `inert` inert during the native opening. `focusDialog`
 * then moves focus into it.
 *
 * Engines differ on what they focus when the content is slotted: Firefox and
 * WebKit the dialog, ignoring a slotted `autofocus`, and Chromium the first
 * control in the flat tree. That control can be in the shadow tree of a slotted
 * element that takes no focus itself, which would then keep it (#1219).
 *
 * - With the dialog's children inert, the browser focuses the dialog itself. The
 *   `blur` of the element that had the focus then names the host. Chromium
 *   scrolls the page to the dialog, so this is for one that is fixed to the
 *   window.
 * - With the dialog inert, the browser focuses nothing in it and scrolls
 *   nothing. This is for a dialog that is a box of the page's layout, and for
 *   one that changes its variant. In Chromium, the `blur` then names no element.
 */
export function openDialog(
  dialog: HTMLDialogElement,
  modal: boolean,
  inert: Iterable<Element>,
): void {
  const setInert = (value: boolean) => {
    for (const element of inert) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      (element as HTMLElement).inert = value;
    }
  };

  setInert(true);

  if (modal) {
    dialog.showModal();
  } else {
    dialog.show();
  }

  setInert(false);
}

/**
 * Moves focus into `dialog`, the native dialog of a shadow tree, once it has
 * opened: to the first element assigned to `slots` that has `autofocus`, else
 * to the first one that takes focus, else to the dialog. The browser scrolls to
 * a slotted element that is out of view, and not to the dialog.
 */
export function focusDialog(
  dialog: HTMLDialogElement,
  slots: readonly HTMLSlotElement[],
): void {
  const elements = slots.flatMap(
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    (slot) => slot.assignedElements({ flatten: true }) as HTMLElement[],
  );
  const marked = elements.find((element) => element.hasAttribute('autofocus'));

  if (!(marked && focuses(marked)) && !elements.some(focuses)) {
    dialog.focus({ preventScroll: true });
  }
}
